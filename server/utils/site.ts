import type { H3Event } from 'h3';
import { resolveSiteOrigin } from '../../seo/utils';

export function getSiteOrigin(event: H3Event) {
  const { siteUrl } = useRuntimeConfig(event).public;
  return resolveSiteOrigin(siteUrl, getRequestURL(event).origin);
}
