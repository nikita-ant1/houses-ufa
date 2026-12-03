<template>
  <template v-if="showDetails">
    <div class="section">
      <div class="wrapper">
        <TownHeader />
      </div>
    </div>
    <section class="section">
      <div class="wrapper">
        <Banner :townId="town.id" />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <TownFilter :town-id="town.id" />
      </div>
    </section>

    <EstateSaleList class="section" />

    <section class="section">
      <div class="wrapper">
        <TownAbout />
      </div>
    </section>
    <TransportAccessibility :town="town" />
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">
            Генплан коттеджного посёлка {{ town.name }}
          </h2>
        </div>
        <TownGenplan :townId="town.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Разнообразие преимуществ</h2>
        </div>
        <TownAdvantages :townId="town.id" />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Инфраструктура</h2>
        </div>
        <TownLocations :townId="town.id" />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Проекты домов</h2>
        </div>
        <ProjectList :townId="town.id" />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Материалы</h2>
        </div>
        <TownMaterials :townId="town.id" />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Технологии строительства</h2>
        </div>
        <HouseParts />
      </div>
    </section>
    <div class="section">
      <div class="wrapper">
        <Contacts :townCard="town" />
      </div>
    </div>
    <section class="section" v-if="town.documents.length > 0">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Документы</h2>
        </div>
        <Docs :documents="town.documents" />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Как купить</h2>
        </div>
        <EstatePurchaseMethods />
      </div>
    </section>

    <TownBooklets :townId="town.id" />

    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">Ход строительства</h2>
        </div>
        <TownProgress :complex-id="town.id" />
      </div>
    </section>

    <section class="section">
      <div class="wrapper">
        <QuestionForm />
      </div>
    </section>
    <section class="section">
      <div class="wrapper">
        <div class="section__top">
          <h2 class="section__title">
            Откройте для себя еще больше коттеджей и таунхаусов
          </h2>
        </div>
        <EstateMore :town="town" />
      </div>
    </section>
  </template>
</template>
<script lang="ts" setup>
import QuestionForm from '@/other-modules/question-form/index.vue'
import ProjectList from '@/other-modules/project-list/index.vue'
import TownAdvantages from '@/other-modules/town-advantages/index.vue'
import TownAbout from '@/other-modules/town-about/index.vue'
import TownHeader from '@/other-modules/town-header/index.vue'
import TownFilter from '@/other-modules/town-filter/index.vue'
import TownGenplan from '@/other-modules/town-genplan/index.vue'
import HouseParts from '@/other-modules/house-parts/index.vue'
import TownMaterials from '@/other-modules/town-materials/index.vue'
import TownLocations from '@/other-modules/town-locations/index.vue'
import EstateSaleList from '@/other-modules/estate-sale-list/index.vue'
import TransportAccessibility from '@/other-modules/transport-accessibility/index.vue'
import Docs from '@/other-modules/docs-download/index.vue'
import EstateMore from '@/other-modules/estate-more/index.vue'
import Contacts from '@/other-modules/contacts-map/index.vue'
import Banner from '@/other-modules/action-banner/index.vue'
import TownBooklets from '@/other-modules/booklets-list/TownBooklets.vue';
import TownProgress from '@/other-modules/town-progress/index.vue';
import { addTownsWidget, addTownsScript, removeWidgets } from '@/scripts/marquiz';
import { useTownOne } from '@/stores/pages/town-one'
import { useBreadcrumbsStore } from '@/stores/breadcrumbs'
import { useEstateSaleList } from '@/other-modules/estate-sale-list/store';

const api = useNuxtApp().$api
const townOne = useTownOne()
const bread = useBreadcrumbsStore()
const saleList = useEstateSaleList()
const details = useEstateDetails('towns', api.towns.show)
const town = useDataOrFail(await details.request)
const showDetails = details.isCurrent() && !(await details.redirect(town.value))

if (showDetails) {
  const { id, name } = town.value
  townOne.town = { data: town.value }
  bread.set([
    { label: 'Главная', to: '/' },
    { label: name },
  ])

  useCanonical()
  usePageMicro(`towns/slugs/${id}/local_business.json`)
  usePageMicro(`towns/slugs/${id}/breadcrumbs.json`)

  addTownsScript()
  onMounted(() => {
    saleList.filterType = 'towns'
    addTownsWidget()
  })
  onUnmounted(removeWidgets)

  await usePageSeo(`towns/slugs/${id}.json`)
}
</script>
