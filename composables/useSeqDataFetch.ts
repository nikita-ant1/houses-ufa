import type { Response } from '@/types/response';
import type { UseFetchOptions } from 'nuxt/app';
import { useDataFetch } from './useDataFetch';
import { useSeqPagination } from './useSeqPagination';

export function useSeqDataFetch<T>(url: string | Ref<string>, options: UseFetchOptions<Response<T[]>>, initialPage = 1) {
  const { $appFetch } = useNuxtApp();
  const baseURL = useRuntimeConfig().public.baseURL;
  const page = ref(initialPage);
  const loadingNext = ref(false);
  const query = computed(() => ({ ...toValue(options.query), page: page.value }));
  let loadedQuery: Record<string, unknown> | undefined;

  const response = useDataFetch<Response<T[]>>(url, {
    immediate: false,
    watch: false,
    ...options,
    query,
    onResponse({ options }) {
      loadedQuery = { ...options.query };
    },
  });
  const meta = computed(() => response.data.value?.meta ?? null);
  const pagination = useSeqPagination(page, meta);

  async function next(): Promise<void> {
    if (loadingNext.value || response.pending.value) return;
    const current = response.data.value;
    if (!current) return response.execute();
    const nextPage = pagination.nextPage.value;
    if (!nextPage) return;

    loadingNext.value = true;
    try {
      const chunk = await $appFetch<Response<T[]>>(unref(url), {
        baseURL,
        query: { ...(loadedQuery ?? query.value), page: nextPage },
      });
      if (response.data.value !== current || response.pending.value) return;
      response.data.value = { ...chunk, data: [...current.data, ...chunk.data] };
      page.value = nextPage;
    } finally {
      loadingNext.value = false;
    }
  }

  return { response, page, pagination, loadingNext, query, next };
}
