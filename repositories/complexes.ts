import type { EstateIdentity } from '@/types/estate/estate-identity';
import type { ResponseSimple } from '@/types/response';
import type { Image } from '@/types/share';

export default function(appFetch: typeof $fetch) {
  return {
    show(identifier: string | number) {
      return appFetch<ResponseSimple<ComplexOne>>(`lobby/estate/complexes/${encodeURIComponent(identifier)}`);
    },
    houses(id: number) {
      return appFetch<ResponseSimple<House[]>>(`lobby/estate/complexes/${id}/houses`, {
        query: {
          with_entrances: 1,
          with_parkings: 1,
          with_storehouses: 1,
        },
      });
    },
  };
}

export interface House {
  id:          number;
  letter:      string;
  name:        string;
  entrances:   Entrance[];
  parkings:    Parking[];
  storehouses: Storehouse[];
}

export interface Entrance {
  id:   number;
  name: string;
}

export interface Parking {
  id:   number;
  name: string;
}

export interface Storehouse {
  id:   number;
  name: string;
}

export interface ComplexOne extends EstateIdentity {
  has_filled_facade: boolean;
  has_parkings:    boolean;
  has_storehouses: boolean;
  location:        string;
  marketing_tag:   null;
  name:            string;
  about:           About;
  seo:             SEO;
  images:          Image[];
  latitude:        string,
  longitude:       string,
  sight_picture:   Image | null,
}

export interface About {
  id:              number;
  description:     string;
  feature_1_title: string;
  feature_1_value: string;
  feature_2_title: string;
  feature_2_value: string;
  feature_3_title: string;
  feature_3_value: string;
}

export interface SEO {
  id:               number;
  meta_description: null;
  meta_keywords:    null;
  meta_title:       null;
  text_description: string;
  text_title:       string;
}
