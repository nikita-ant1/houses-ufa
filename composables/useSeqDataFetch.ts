import type { Response } from '@/types/response';
import type { UseFetchOptions } from 'nuxt/app';
import { useDataFetch } from './useDataFetch';
import { useSeqPagination } from './useSeqPagination';

export function useSeqDataFetch<T>(url: string | Ref<string>, options: UseFetchOptions<Response<T[]>>, initialPage = 1) {
  const { $appFetch } = useNuxtApp();
  const baseURL = useRuntimeConfig().public.baseURL;
  const requestOrigin = useRequestURL().origin;
  const page = ref(initialPage);
  const loadingNext = ref(false);
  const query = computed(() => ({ ...toValue(options.query), page: page.value }));
  const requestByResponse = new WeakMap<Response<T[]>, string>();

  const response = useDataFetch<Response<T[]>>(url, {
    immediate: false,
    watch: false,
    ...options,
    query,
    onResponse({ request, response }) {
      if (response.ok && typeof request === 'string' && Array.isArray(response._data?.data)) {
        requestByResponse.set(response._data, request);
      }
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
      const request = requestByResponse.get(toRaw(current));
      const nextUrl = request ? new URL(request, requestOrigin) : undefined;
      nextUrl?.searchParams.set('page', String(nextPage));
      const chunk = nextUrl
        ? await $appFetch<Response<T[]>>(nextUrl.href)
        : await $appFetch<Response<T[]>>(unref(url), {
          baseURL,
          query: { ...query.value, page: nextPage },
        });
      if (response.data.value !== current || response.pending.value) return;
      const merged = { ...chunk, data: [...current.data, ...chunk.data] };
      if (request) requestByResponse.set(merged, request);
      response.data.value = merged;
      page.value = nextPage;
    } finally {
      loadingNext.value = false;
    }
  }

  return { response, page, pagination, loadingNext, query, next };
}
