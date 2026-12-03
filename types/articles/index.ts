import type { Response } from '../response';
import type { ApiSeo } from '@/seo/types';

export type ArticlesListResponse = Response<ArticleListItem[]>;
export type ArticleOneResponse = Response<ArticleOne>;

export interface ArticleListItem {
  id:           number;
  body:         string;
  published_at: string | null;
  source_url:   string;
  title:        string;
  type:         string;
  likes_count:  number;
  seo?:         ApiSeo | null;
  slug:         string,
}

export type ArticleOne = ArticleListItem & { image: Image | null };

export interface Image {
  id:            number;
  height:        number;
  url:          string;
  size_in_bytes: number;
  width:         number;
}
