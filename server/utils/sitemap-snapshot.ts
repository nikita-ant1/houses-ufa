import { $fetch } from 'ofetch';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import useRouteRules from '../../config-parts/useRouteRules';
import createSitemapRepository, { type SitemapFetch } from '../../repositories/sitemap';
import { getEstatePath } from '../../utils/estate-paths';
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

function posterPath(link: string | null, base: URL) {
  return link ? new URL(link, base).pathname.replace(/\/+$/, '') : '';
}

function canonicalPath(path: string) {
  return ROUTE_RULES[path]?.redirect?.to ?? path;
}

async function collectSitemap(rootApi: string): Promise<SitemapSnapshot> {
  const queue = createSitemapRequestQueue();
  const fetch: SitemapFetch = (path, query) => queue.request(() => $fetch(path, {
    baseURL: rootApi,
    query,
    retry: false,
    signal: AbortSignal.timeout(10_000),
  }));

  const api = createSitemapRepository(fetch);
  const [flats, articles, projects, promotions, complexes, towns, posters] = await Promise.all([
    api.flats(),
    api.articles(),
    api.projects(),
    api.promotions(),
    api.complexes(),
    api.towns(),
    api.posters(),
  ]).catch((error: unknown) => {
    queue.stop(error);
    throw error;
  });

  const listedEstates = [
    ...complexes.map(complex => getEstatePath('complexes', complex)),
    ...towns.map(town => getEstatePath('towns', town)),
  ];
  const progressSlugs = new Set([
    ...complexes.filter(({ slug }) => slug).map(({ slug }) => `/progress/complexes/${encodeURIComponent(slug!)}`),
    ...towns.filter(({ slug }) => slug).map(({ slug }) => `/progress/towns/${encodeURIComponent(slug!)}`),
  ]);
  const posterBase = new URL('/', rootApi);
  const progressPaths = posters
    .map(({ build_feed_url }) => posterPath(build_feed_url, posterBase))
    .filter(path => /^\/progress\/(complexes|towns)\/\d+$/.test(path) || progressSlugs.has(path));
  const paths = [
    ...STATIC_PATHS,
    ...flats.filter(({ status }) => status === 'for_sale').map(({ id }) => `/apartments/${id}`),
    ...articles.map(({ slug }) => `/articles/${encodeURIComponent(slug)}`),
    ...projects.map(({ id }) => `/projects/${id}`),
    ...promotions.map(({ slug }) => `/promotions/${encodeURIComponent(slug)}`),
    ...listedEstates,
    ...progressPaths,
  ];

  return {
    paths: [...new Set(paths.map(canonicalPath))].sort(),
    modifiedAt: new Date().toISOString(),
  };
}

async function writeSnapshot(file: string, rootApi: string) {
  const sitemap = await collectSitemap(rootApi);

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

export async function getSitemapSnapshot(file: string, rootApi: string) {
  if (!currentSnapshot) {
    const savedSnapshot = await readSnapshot(file);
    currentSnapshot ??= savedSnapshot;
  }

  const expiresAt = currentSnapshot ? Date.parse(currentSnapshot.modifiedAt) + REFRESH_INTERVAL_MS : 0;

  if (!refreshing && Date.now() >= Math.max(retryAfter, expiresAt)) {
    refreshing = true;
    void writeSnapshot(file, rootApi).then((updated) => {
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
