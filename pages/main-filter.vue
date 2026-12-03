<template>
  <MainFilter class="section" />
  <section class="section">
    <div class="wrapper">
      <div class="section__top">
        <h2 class="section__title">Как купить</h2>
      </div>
      <EstatePurchaseMethods />
    </div>
  </section>
  <section class="section">
    <div class="wrapper">
      <QuestionForm />
    </div>
  </section>
</template>

<script setup lang="ts">
  import MainFilter from '@/other-modules/main-filter/index.vue';
  import QuestionForm from '@/other-modules/question-form/index.vue';
  import { data } from '@/seo/pages/main-filter';

  const route = useRoute();

  usePageSeo(() => {
    const type = route.query.filterType;
    const seo = type === 'towns' || type === 'out-city-flats' ? data[type] : data.flats;
    return { ...seo, robots: 'noindex' };
  }, {
    preserveParams: ['page'],
    breadcrumbs: [
      { label: 'Главная', to: '/' }, { label: 'Подборщик', to: '/main-filter' },
    ],
  });
</script>
