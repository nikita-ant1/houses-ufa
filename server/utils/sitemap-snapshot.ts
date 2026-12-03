import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import useRouteRules from '../../config-parts/useRouteRules';
import createSitemapRepository, { type SitemapFetch } from '../../repositories/sitemap';
import { createSitemapRequestQueue } from './sitemap-requests';

const REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000;
const RETRY_DELAY_MS = 60 * 60 * 1000;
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
let currentSnapshot: SitemapSnapshot | null = null;
let refreshing = false;
let retryAfter = 0;

interface SitemapSnapshot {
  paths: string[];
  modifiedAt: string;
}

interface EstateSlugs {
  complexes: Record<number, string>;
  towns: Record<number, string>;
}

function posterPath(link: string | null, base: URL) {
  return link ? new URL(link, base).pathname.replace(/\/+$/, '') : '';
}

function canonicalPath(path: string) {
  return ROUTE_RULES[path]?.redirect?.to ?? path;
}

async function collectSitemap(rootApi: string, seoBase: string): Promise<SitemapSnapshot> {
  const queue = createSitemapRequestQueue();
  function fetchFrom(baseURL: string): SitemapFetch {
    return (path, query) => queue.request(() => $fetch(path, {
      baseURL,
      query,
      retry: false,
      signal: AbortSignal.timeout(10_000),
    }));
  }

  const api = createSitemapRepository(fetchFrom(rootApi));
  const [flats, articles, projects, promotions, complexes, towns, posters, slugs] = await Promise.all([
    api.flats(),
    api.articles(),
    api.projects(),
    api.promotions(),
    api.complexes(),
    api.towns(),
    api.posters(),
    fetchFrom(seoBase)<EstateSlugs>('slugs.json'),
  ]).catch((error: unknown) => {
    queue.stop(error);
    throw error;
  });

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
    modifiedAt: new Date().toISOString(),
  };
}

async function writeSnapshot(file: string, rootApi: string, seoBase: string) {
  const sitemap = await collectSitemap(rootApi, seoBase);

  // Rename within the same directory so readers see a complete version.
  await mkdir(dirname(file), { recursive: true });
  const temporaryFile = `${file}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryFile, JSON.stringify(sitemap), { flag: 'wx' });
    await rename(temporaryFile, file);
  } catch (error) {
    await unlink(temporaryFile).catch(() => undefined);
    throw error;
  }

  return sitemap;
}

async function readSnapshot(file: string): Promise<SitemapSnapshot | null> {
  try {
    const snapshot: SitemapSnapshot = JSON.parse(await readFile(file, 'utf8'));
    return Array.isArray(snapshot?.paths) && Number.isFinite(Date.parse(snapshot.modifiedAt)) ? snapshot : null;
  } catch {
    return null;
  }
}

export async function getSitemapSnapshot(file: string, rootApi: string, seoBase: string) {
  if (!currentSnapshot) {
    const savedSnapshot = await readSnapshot(file);
    currentSnapshot ??= savedSnapshot;
  }

  const expiresAt = currentSnapshot ? Date.parse(currentSnapshot.modifiedAt) + REFRESH_INTERVAL_MS : 0;

  if (!refreshing && Date.now() >= Math.max(retryAfter, expiresAt)) {
    refreshing = true;
    void writeSnapshot(file, rootApi, seoBase).then((updated) => {
      currentSnapshot = updated;
    }).catch((error: unknown) => {
      retryAfter = Date.now() + RETRY_DELAY_MS;
      console.error('[sitemap] Failed to refresh:', error);
    }).finally(() => {
      refreshing = false;
    });
  }

  return currentSnapshot;
}
