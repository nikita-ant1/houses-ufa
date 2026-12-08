import { defineEventHandler, getRequestHeader, handleCacheHeaders, setHeader, setResponseStatus } from 'h3';
import { useRuntimeConfig } from 'nuxt/server';
import { createHash } from 'node:crypto';
import { getSiteOrigin } from '../utils/site';
import { getSitemapSnapshot } from '../utils/sitemap-snapshot';

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export default defineEventHandler(async (event) => {
  const origin = getSiteOrigin(event);
  const { sitemapFile, public: { rootApi } } = useRuntimeConfig();
  const sitemap = await getSitemapSnapshot(sitemapFile, rootApi);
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
  const modifiedTime = new Date(modifiedAt);
  modifiedTime.setUTCMilliseconds(0);
  setHeader(event, 'Last-Modified', modifiedTime.toUTCString());
  setHeader(event, 'Vary', 'X-Forwarded-Proto');
  if (handleCacheHeaders(event, {
    etag,
    modifiedTime: getRequestHeader(event, 'if-none-match') ? undefined : modifiedTime,
    cacheControls: ['no-cache'],
  })) return;

  return xml;
});
