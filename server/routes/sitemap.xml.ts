import { createHash } from 'node:crypto';
import useRouteRules from '@/config-parts/useRouteRules';
import createSitemapRepository from '@/repositories/sitemap';
import { getSiteOrigin } from '../utils/site';

const MAX_AGE = 60 * 60;
const STATIC_PATHS = [
  '/',
  '/about',
  '/articles',
  '/complexes',
  '/contacts',
  '/documents',
  '/faq',
  '/ipoteka',
  '/progress',
  '/promotions',
  '/purchase',
  '/purchase/discont',
  '/purchase/mat-capital',
  '/purchase/trade-in',
  '/towns',
];
const ROUTE_RULES: Record<string, { redirect?: { to: string }; ssr?: boolean }> = useRouteRules();

interface EstateSlugs {
  complexes: Record<number, string>;
  towns: Record<number, string>;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function posterPath(link: string | null, base: URL) {
  return link ? new URL(link, base).pathname.replace(/\/+$/, '') : '';
}

function canonicalPath(path: string) {
  return ROUTE_RULES[path]?.redirect?.to ?? path;
}

const getSitemap = defineCachedFunction(async () => {
  const { rootApi } = useRuntimeConfig().public;
  const api = createSitemapRepository($fetch.create({
    baseURL: rootApi,
    retry: false,
    onRequest({ options }) {
      options.signal = AbortSignal.timeout(10_000);
    },
  }));

  try {
    const [flats, articles, projects, promotions, complexes, towns, posters, slugs] = await Promise.all([
      api.flats(),
      api.articles(),
      api.projects(),
      api.promotions(),
      api.complexes(),
      api.towns(),
      api.posters(),
      $fetch<EstateSlugs>('slugs.json', {
        baseURL: useAppConfig().seoBase,
        retry: false,
        signal: AbortSignal.timeout(10_000),
      }),
    ]);

    const listedEstates = [
      ...complexes.map(({ id }) => `/complexes/${encodeURIComponent(slugs.complexes[id] ?? id)}`),
      ...towns.map(({ id }) => `/cottage-settlements/${encodeURIComponent(slugs.towns[id] ?? id)}`),
    ];
    const knownEstatePaths = new Set([
      ...listedEstates,
      ...Object.values(slugs.complexes).map(slug => `/complexes/${encodeURIComponent(slug)}`),
      ...Object.values(slugs.towns).map(slug => `/cottage-settlements/${encodeURIComponent(slug)}`),
    ].map(canonicalPath));
    const posterBase = new URL('/', rootApi);
    const posterPaths = posters.flatMap(({ url, build_feed_url }) => {
      const estate = canonicalPath(posterPath(url, posterBase));
      const progress = posterPath(build_feed_url, posterBase);
      return [
        ...(knownEstatePaths.has(estate) ? [estate] : []),
        ...(/^\/progress\/(complexes|towns)\/\d+$/.test(progress) ? [progress] : []),
      ];
    });
    const paths = [
      ...STATIC_PATHS,
      ...flats.filter(({ status }) => status === 'for_sale').map(({ id }) => `/apartments/${id}`),
      ...articles.map(({ slug }) => `/articles/${encodeURIComponent(slug)}`),
      ...projects.map(({ id }) => `/projects/${id}`),
      ...promotions.map(({ slug }) => `/promotions/${encodeURIComponent(slug)}`),
      ...listedEstates,
      ...posterPaths,
    ];
    return {
      paths: [...new Set(paths.map(canonicalPath))].sort(),
      modifiedAt: new Date().toUTCString(),
    };
  } catch (error) {
    console.error('[sitemap] Failed to refresh:', error);
    throw error;
  }
}, {
  name: 'sitemap',
  maxAge: MAX_AGE,
  swr: true,
});

export default defineEventHandler(async (event) => {
  const origin = getSiteOrigin(event);
  const sitemap = await getSitemap().catch(() => null);
  if (!sitemap) {
    setResponseStatus(event, 503);
    setHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
    return 'Sitemap temporarily unavailable\n';
  }

  const { paths, modifiedAt } = sitemap;
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map(path => `  <url><loc>${escapeXml(`${origin}${path}`)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');

  const etag = `W/"${createHash('sha256').update(xml).digest('hex')}"`;
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  setHeader(event, 'Last-Modified', modifiedAt);
  setHeader(event, 'Vary', 'X-Forwarded-Proto');
  if (handleCacheHeaders(event, {
    etag,
    modifiedTime: getRequestHeader(event, 'if-none-match') ? undefined : new Date(modifiedAt),
    cacheControls: [`s-maxage=${MAX_AGE}`, 'stale-while-revalidate'],
  })) return;

  return xml;
});
