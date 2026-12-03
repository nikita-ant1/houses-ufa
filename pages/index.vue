<template>
  <div class="section">
    <div class="wrapper">
      <HomeSlider class="tw-mb-4" />
      <HomeBanner />
    </div>
  </div>

  <EstateSaleList class="section" />

  <section class="section">
    <div class="wrapper">
      <div class="section__top">
        <h2 class="section__title">География наших комплексов</h2>
      </div>
      <OurObjectMap/>
    </div>
  </section>

  <EstateGridList class="section" />

  <div class="section">
    <div class="wrapper">
      <EstateMiniFilter />
    </div>
  </div>

  <section class="section">
    <div class="wrapper">
      <div class="section-2el">
        <h2 class="section__title">Квартиры в Уфе</h2>
        <div class="section__link section__link--desktop">
          <LinksShowAll to="/ipoteka">
            Все ипотечные предложения
          </LinksShowAll>
        </div>
      </div>
      <CreditListShort />
      <div class="section__link section__link--mobile tw-pt-6">
        <LinksShowAll to="/ipoteka">
          Все ипотечные предложения
        </LinksShowAll>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrapper">
      <div class="section__top">
        <h2 class="section__title">Познакомимся поближе</h2>
      </div>
      <CompanyShortInfo />
    </div>
  </section>

  <SectionNews class="section" />
</template>

<script setup lang="ts">
import { data as seo } from '@/seo/pages/index';
import SectionNews from '@/other-modules/last-news-list/components/SectionNews.vue';
import EstateSaleList from '@/other-modules/estate-sale-list/index.vue';
import EstateGridList from '@/other-modules/estate-list-grid/index.vue';
import EstateMiniFilter from '@/other-modules/estate-mini-filter/index.vue';
import HomeSlider from '@/other-modules/home-slider/index.vue';
import CompanyShortInfo from '@/other-modules/company-short-info/index.vue';
import CreditListShort from '@/other-modules/credit-list-short/index.vue';
import OurObjectMap from '@/other-modules/our-object-map/index.vue';
import HomeBanner from '@/other-modules/home-banner/index.vue';

usePageSeo(seo, {
  schema: (schema) => [schema.organization(), schema.headOffice()],
});
</script>
