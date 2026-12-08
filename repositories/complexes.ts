import type { AdvantageOne } from '@/types/estate/advantages';
import type { EstateIdentity } from '@/types/estate/estate-identity';
import type { ResponseSimple } from '@/types/response';
import type { Image } from '@/types/share';
import type { ApiSeo } from '@/seo/types';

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
    advantages(id: number) {
      return appFetch<ResponseSimple<AdvantageOne[]>>(`lobby/estate/complexes/${id}/advantages`);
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
  seo?:            ApiSeo | null;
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
