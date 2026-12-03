import type { ApiSeo, PageSeo } from './types';

export function seoText(value?: string | null) {
  return value?.trim() || undefined;
}

export function getApiSeo(value?: ApiSeo | null): PageSeo {
  return {
    title: seoText(value?.meta_title) ?? seoText(value?.title),
    description: seoText(value?.meta_description) ?? seoText(value?.description),
    keywords: seoText(value?.meta_keywords) ?? seoText(value?.key_words),
  };
}

export function resolveSiteOrigin(siteUrl: string, requestOrigin: string) {
  return new URL(siteUrl || requestOrigin).origin;
}
