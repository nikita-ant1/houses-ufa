export interface PageSeo {
  title?: string;
  description?: string;
  keywords?: string;
  robots?: string;
}

export interface ApiSeo {
  meta_title?: string | null;
  meta_description?: string | null;
  meta_keywords?: string | null;
  title?: string | null;
  description?: string | null;
  key_words?: string | null;
}

export type SchemaNode = {
  '@type': string;
  '@id'?: string;
  [key: string]: unknown;
};
