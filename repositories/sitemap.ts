import type { PosterItem } from '@/other-modules/estate-list-grid/types';
import type { ArticleListItem } from '@/types/articles';
import type { Flat } from '@/types/estate/flat';
import type { EstateIdentity } from '@/types/estate/estate-identity';
import type { Project } from '@/types/estate/project';
import type { PromotionListItem } from '@/types/promotions';
import type { Response, ResponseSimple } from '@/types/response';

export type SitemapFetch = <T>(path: string, query?: Record<string, string | number>) => Promise<T>;

export default function(appFetch: SitemapFetch) {
  async function fetchAll<T extends { id: number }>(path: string, query: Record<string, string> = {}) {
    function fetchPage(page: number) {
      return appFetch<Response<T[]>>(path, { ...query, page, per_page: 50 });
    }

    const first = await fetchPage(1);
    const remaining = await Promise.all(Array.from({ length: first.meta.last_page - 1 }, (_, index) => fetchPage(index + 2)));
    const items = [first, ...remaining].flatMap(({ data }) => data);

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
    complexes: () => fetchList<EstateIdentity>('lobby/estate/complexes'),
    towns: () => fetchList<EstateIdentity>('lobby/estate/towns'),
    posters: () => fetchList<Pick<PosterItem, 'build_feed_url'>>('lobby/marketing/posters'),
  };
}
