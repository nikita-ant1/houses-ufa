import { defineStore } from 'pinia';
import type { EstateCard } from '@/types/estate/estate-card';
import type { ResponseSimple } from '@/types/response';

export const useTownOne = defineStore('townOne', () => {
  const town = ref<ResponseSimple<EstateCard> | null>(null);
  const townId = computed(() => town.value?.data.id ?? null);

  return { town, townId };
});
