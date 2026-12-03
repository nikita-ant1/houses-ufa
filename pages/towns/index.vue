<template>
  <div class="section">
    <div class="wrapper">
      <ProjectMainFilter />
    </div>
  </div>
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
  import { data as seo } from '@/seo/pages/towns';
  import ProjectMainFilter from '@/other-modules/project-main-filter/index.vue';
  import QuestionForm from '@/other-modules/question-form/index.vue';

  usePageSeo(seo, {
    breadcrumbs: [
      { label: 'Главная', to: '/' },
      { label: 'Коттеджи и таунхаусы', to: '/towns' },
    ],
  });
</script>
