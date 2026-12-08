import { defineStore } from 'pinia';
import type { ArticlesListResponse } from '@/types/articles';
import { useDataFetch } from '@/composables/useDataFetch';

const useLastNewsListStore = defineStore('lastNewsListStore', () => {
  const { data: lastNews, pending: loading, error } = useDataFetch<ArticlesListResponse>('/press-center/articles', {
    query: { per_page: 3, type: 'tiding' },
  });

  return {
    lastNews,
    loading,
  }
});

export { useLastNewsListStore };
