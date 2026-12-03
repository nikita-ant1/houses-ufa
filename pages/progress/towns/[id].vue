<template>
  <section class="section">
    <div class="wrapper">
      <TownHeader />
    </div>
  </section>
  <section class="section">
    <div class="wrapper">
      <div class="section__top">
        <h2 class="section__title">Ход строительства</h2>
      </div>
      <TownProgress :complex-id="town.id" />
    </div>
  </section>
</template>

<script setup lang="ts">
  import TownHeader from '@/other-modules/town-header/index.vue'
  import TownProgress from '@/other-modules/town-progress/index.vue';
  import { useTownOne } from '@/stores/pages/town-one'
  import { useBreadcrumbsStore } from '@/stores/breadcrumbs';

  useCanonical();

  const api = useNuxtApp().$api;
  const bread = useBreadcrumbsStore();
  const townOneStore = useTownOne();
  const details = useEstateDetails('towns', api.towns.show);
  const town = useDataOrFail(await details.request);

  if (details.isCurrent()) {
    townOneStore.town = { data: town.value };
    bread.set([
      { label: 'Главная', to: '/' },
      { label: 'Ход строительства', to: { name: 'progress' } },
      { label: town.value.name },
    ]);
  }

  useSeoMeta({
    title: () => 'Ход строительства | ' + town.value.name,
    description: () => 'Ход строительства ' + town.value.name,
    keywords: 'Онлайн камеры, ход строительства, коттеджи и таунхаусы',
  });
</script>
