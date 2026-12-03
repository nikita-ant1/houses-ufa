import { defineStore } from 'pinia';
import { useDataFetch } from '@/composables/useDataFetch';
import type { Badge } from '@/types/estate/badges';
import type { ApiSeo } from '@/seo/types';

export const useTownCard = defineStore('townCard', () => {
  const townId = ref<number | null>(null);

  const url = computed(() => {
    return `estate/estates/${townId.value}`;
  });

  const { data, pending: loading, execute: show } = useDataFetch<Response>(url, {
    immediate: false,
    watch: false,
  });

  function setTownId(id: number) {
    townId.value = id;
  }

  const images =  computed(() => {
    return data.value?.data.layout.images ?? [];
  });

  const planImages = computed(() => {
    return images.value.filter(img => img.is_plan) ?? [];
  });

  const renderImages = computed(() => {
    return images.value.filter(img => !img.is_plan) ?? [];
  });

  const isEmptyPlace = computed(() => {
    if(!data.value) return false;
    const name = data.value.data.layout.name.toLowerCase();
    return name.indexOf('участок') !== -1;
  });

  return {
    data,
    loading,
    townId,
    planImages,
    renderImages,
    isEmptyPlace,
    images,
    show,
    setTownId,
  }
});

export interface Response {
  data: Data;
}

export interface Data {
  id:        number;
  area_land: string;
  number:    string;
  status:    string;
  layout:    Layout;
  town:      Town;
  is_in_favorite: boolean;
  badges:    Badge[];
  video_url: string | null;
  seo?:      ApiSeo | null;
}

export interface Layout {
  area_cottage:     string;
  name:             string;
  name_alias:       string;
  number_of_floors: number;
  number_of_owners: number;
  type:             Type;
  images:           any[];
  video_url:        string | null;
}

export interface Type {
  title: string;
  value: string;
}

export interface Town {
  location: string;
  name:     string;
  finishing_type: {
    title: string,
    value: string,
  },
}
