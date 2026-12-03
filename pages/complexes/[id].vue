<template>
  <template v-if="showDetails">
    <section class="section">
      <div class="wrapper">
        <ComplexHeader />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <ApartFilter />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <ComplexAbout />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <ComplexAdvantages :complex-id="complex.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Расположение и инфраструктура</h2>
        </div>
        <ComplexLocations :complex-id="complex.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Генплан жилого комплекса {{ complex.name }}</h2>
        </div>
        <ComplexGenplan :complex-id="complex.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Галерея</h2>
        </div>
        <ComplexGallery :complex-id="complex.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Как купить</h2>
        </div>
        <PurchaseMethods />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Типы планировок в {{ complex.name }}</h2>
        </div>
        <ComplexFlatGroups :complex-id="complex.id" />
      </div>
    </section>

    <ComplexDocs :complex-id="complex.id" />

    <ComplexBooklets :complex-id="complex.id" />

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Ход строительства</h2>
        </div>
        <ComplexProgress :complex-id="complex.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <QuestionForm />
      </div>
    </section>
  </template>
</template>
<script lang="ts" setup>
import ApartFilter from '@/other-modules/apart-filter/index.vue';
import QuestionForm from '@/other-modules/question-form/index.vue';
import ComplexAbout from '@/other-modules/complex-about/index.vue';
import ComplexHeader from '@/other-modules/complex-header/index.vue';
import ComplexAdvantages from '@/other-modules/complex-advantages/index.vue';
import ComplexFlatGroups from '@/other-modules/complex-flat-groups/index.vue';
import ComplexGenplan from '@/other-modules/complex-genplan/index.vue';
import ComplexLocations from '@/other-modules/complex-locations/index.vue';
import ComplexGallery from '@/other-modules/complex-gallery/index.vue';
import ComplexProgress from '@/other-modules/complex-progress/index.vue';
import ComplexDocs from '@/other-modules/complex-docs/index.vue';
import ComplexBooklets from '@/other-modules/booklets-list/ComplexBooklets.vue';
import PurchaseMethods from '@/components/Estate/PurchaseMethods/index.vue';
import { addComplexesWidget, removeWidgets, addComplexesScript } from '@/scripts/marquiz';
import { useComplexOne } from '@/stores/pages/complex-one';
import { useBreadcrumbsStore } from '@/stores/breadcrumbs';

const api = useNuxtApp().$api;
const bread = useBreadcrumbsStore();
const complexOneStore = useComplexOne();
const details = useEstateDetails('complexes', api.complexes.show);
const complex = useDataOrFail(await details.request);
let showDetails = details.isCurrent() && !(await details.redirect(complex.value));

if (showDetails) {
  const { id } = complex.value;
  const housesRequest = useAsyncData(`complexes:${id}:houses`, () => api.complexes.houses(id));

  useCanonical();
  usePageMicro(`complexes/slugs/${id}/local_business.json`);
  usePageMicro(`complexes/slugs/${id}/breadcrumbs.json`);
  await usePageSeo(`complexes/slugs/${id}.json`);

  const { data: houses } = await housesRequest;
  showDetails = details.isCurrent();
  if (showDetails) {
    complexOneStore.complex = { data: complex.value };
    complexOneStore.houses = houses.value;
    bread.set([ { label: 'Главная', to: '/' }, { label: complex.value.name } ]);

    addComplexesScript();
    onMounted(addComplexesWidget);
    onUnmounted(removeWidgets);
  }
}
</script>
