import { useComplexesStore } from '@/stores/complexes';
import { useTownsStore } from '@/stores/towns';

export default defineNuxtRouteMiddleware(async () => {
  const complexesStore = useComplexesStore();
  const townsStore = useTownsStore();

  await Promise.all([
    complexesStore.complexes ?? complexesStore.show(),
    townsStore.towns ?? townsStore.show(),
  ]);
});
