import type { MaybeRefOrGetter } from 'vue';
import { useBreadcrumbsStore, type BreadcrumbItem } from '@/stores/breadcrumbs';
import type { PageSeo, SchemaNode } from '@/seo/types';
import type { SchemaBuilders } from '@/seo/schema';
import { resolveSiteOrigin, seoText } from '@/seo/utils';

interface PageSeoOptions {
  preserveParams?: string[];
  breadcrumbs?: MaybeRefOrGetter<BreadcrumbItem[]>;
  schema?: (schema: SchemaBuilders) => SchemaNode | SchemaNode[] | null | undefined;
}

export function usePageSeo(input: MaybeRefOrGetter<PageSeo> = {}, options: PageSeoOptions = {}) {
  const route = useRoute();
  const router = useRouter();
  const origin = resolveSiteOrigin(useRuntimeConfig().public.siteUrl, useRequestURL().origin);
  const canonical = computed(() => {
    const url = new URL(route.path, origin);

    for (const param of options.preserveParams ?? []) {
      const value = route.query[param];
      const first = Array.isArray(value) ? value[0] : value;
      if (first) url.searchParams.set(param, first);
    }

    return url.href;
  });
  const { breadcrumbs, schema } = options;
  const crumbs = computed(() => toValue(breadcrumbs) ?? []);

  if (breadcrumbs) {
    const store = useBreadcrumbsStore();
    watchEffect(() => store.set(crumbs.value));
  }

  useHead(() => {
    const { title, ...fields } = toValue(input);
    const meta = Object.entries(fields).flatMap(([name, value]) => {
      const content = seoText(value);
      return content ? [{ name, content }] : [];
    });

    return {
      title: seoText(title) ?? (process.client ? '' : undefined),
      meta,
      link: [{ rel: 'canonical', href: canonical.value }],
    };
  });

  useJsonLd('page', (builders) => {
    const nodes = schema?.(builders);
    const graph = Array.isArray(nodes) ? [...nodes] : nodes ? [nodes] : [];

    if (crumbs.value.length > 1) {
      graph.push(builders.breadcrumbs(crumbs.value.map(({ label, to }) => ({
        label,
        path: to ? router.resolve(to).href : undefined,
      }))));
    }

    return graph;
  }, () => canonical.value);
}
