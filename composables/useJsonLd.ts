import { createSchema, type SchemaBuilders } from '@/seo/schema';
import type { SchemaNode } from '@/seo/types';
import { resolveSiteOrigin } from '@/seo/utils';

export function useJsonLd(
  scope: 'site' | 'page',
  build: (schema: SchemaBuilders) => SchemaNode | SchemaNode[] | null | undefined,
  pageUrl?: () => string,
) {
  const origin = resolveSiteOrigin(useRuntimeConfig().public.siteUrl, useRequestURL().origin);
  const schema = createSchema(origin, pageUrl ?? (() => new URL('/', origin).href));

  useHead(() => {
    const nodes = build(schema);
    const graph = Array.isArray(nodes) ? nodes : nodes ? [nodes] : [];
    if (!graph.length) return {};

    const innerHTML = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

    return {
      script: [{
        key: `json-ld-${scope}`,
        type: 'application/ld+json',
        tagPosition: 'bodyOpen',
        innerHTML,
      }],
    };
  });
}
