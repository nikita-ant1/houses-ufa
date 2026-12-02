import type { H3Event } from 'h3';

export function getSiteOrigin(event: H3Event) {
  const { siteUrl } = useRuntimeConfig(event).public;
  return siteUrl ? new URL(siteUrl).origin : getRequestURL(event).origin;
}
