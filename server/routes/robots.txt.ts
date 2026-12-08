import { createError, defineEventHandler, setHeader } from 'h3';
import { useStorage } from 'nitropack/runtime';
import { getSiteOrigin } from '../utils/site';

export default defineEventHandler(async (event) => {
  const rules = await useStorage('assets:server').getItem<string>('robots.txt');
  if (!rules) throw createError({ statusCode: 500, statusMessage: 'Robots rules unavailable' });

  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  return `${rules.trimEnd()}\n\nSitemap: ${getSiteOrigin(event)}/sitemap.xml\n`;
});
