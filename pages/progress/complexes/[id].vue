<template>
  <section class="section">
    <div class="wrapper">
      <ComplexHeader />
    </div>
  </section>
  <section class="section">
    <div class="wrapper">
      <div class="section__top">
        <h2 class="section__title">Ход строительства</h2>
      </div>
      <ComplexProgress :complex-id="complex.id" />
    </div>
  </section>
</template>

<script setup lang="ts">
  import ComplexHeader from '@/other-modules/complex-header/index.vue';
  import ComplexProgress from '@/other-modules/complex-progress/index.vue';
  import { useComplexOne } from '@/stores/pages/complex-one';
  import { useBreadcrumbsStore } from '@/stores/breadcrumbs';

  useCanonical();

  const api = useNuxtApp().$api;
  const bread = useBreadcrumbsStore();
  const complexOneStore = useComplexOne();
  const details = useEstateDetails('complexes', api.complexes.show);
  const complex = useDataOrFail(await details.request);

  if (details.isCurrent()) {
    complexOneStore.complex = { data: complex.value };
    complexOneStore.houses = null;
    bread.set([
      { label: 'Главная', to: '/' },
      { label: 'Ход строительства', to: { name: 'progress' } },
      { label: complex.value.name },
    ]);
  }

  useSeoMeta({
    title: () => 'Ход строительства | ' + complex.value.name,
    description: () => 'Ход строительства ' + complex.value.name,
    keywords: 'Онлайн камеры, ход строительства, жилой комплекс',
  });
</script>
