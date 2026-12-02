import type { PosterItem } from '@/other-modules/estate-list-grid/types';
import type { ArticleListItem } from '@/types/articles';
import type { Flat } from '@/types/estate/flat';
import type { Project } from '@/types/estate/project';
import type { PromotionListItem } from '@/types/promotions';
import type { Response, ResponseSimple } from '@/types/response';

const PAGE_BATCH_SIZE = 4;

export default function(appFetch: typeof $fetch) {
  async function fetchAll<T extends { id: number }>(path: string, query: Record<string, string> = {}) {
    function fetchPage(page: number) {
      return appFetch<Response<T[]>>(path, { query: { ...query, page, per_page: 50 } });
    }

    const first = await fetchPage(1);
    const items = [...first.data];

    for (let page = 2; page <= first.meta.last_page; page += PAGE_BATCH_SIZE) {
      const count = Math.min(PAGE_BATCH_SIZE, first.meta.last_page - page + 1);
      const pages = await Promise.all(Array.from({ length: count }, (_, index) => fetchPage(page + index)));
      for (const result of pages) items.push(...result.data);
    }

    if (items.length !== first.meta.total || new Set(items.map(({ id }) => id)).size !== items.length) {
      throw new Error(`Incomplete sitemap source: ${path}`);
    }

    return items;
  }

  async function fetchList<T>(path: string) {
    const { data } = await appFetch<ResponseSimple<T[]>>(path);
    return data;
  }

  return {
    flats: () => fetchAll<Pick<Flat, 'id' | 'status'>>('lobby/estate/filter/flats', { status: 'for_sale' }),
    articles: () => fetchAll<Pick<ArticleListItem, 'id' | 'slug'>>('lobby/press-center/articles'),
    projects: () => fetchAll<Pick<Project, 'id'>>('lobby/estate/estate-layouts'),
    promotions: () => fetchList<Pick<PromotionListItem, 'slug'>>('lobby/marketing/promotions'),
    complexes: () => fetchList<{ id: number }>('lobby/estate/complexes'),
    towns: () => fetchList<{ id: number }>('lobby/estate/towns'),
    posters: () => fetchList<Pick<PosterItem, 'url' | 'build_feed_url'>>('lobby/marketing/posters'),
  };
}
