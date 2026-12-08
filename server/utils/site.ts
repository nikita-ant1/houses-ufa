import { getRequestURL, type H3Event } from 'h3';
import { useRuntimeConfig } from 'nuxt/server';
import { resolveSiteOrigin } from '../../seo/utils';

export function getSiteOrigin(event: H3Event) {
  const { siteUrl } = useRuntimeConfig().public;
  return resolveSiteOrigin(siteUrl, getRequestURL(event).origin);
}
