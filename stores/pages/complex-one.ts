import { defineStore } from 'pinia';
import type { ComplexOne, House } from '@/repositories/complexes';
import type { ResponseSimple } from '@/types/response';

export const useComplexOne = defineStore('complexOne', () => {
  const complex = ref<ResponseSimple<ComplexOne> | null>(null);
  const complexId = computed(() => complex.value?.data.id ?? null);
  const houses = ref<ResponseSimple<House[]> | null>(null);

  return { complex, complexId, houses };
});
