<template>
  <div class="tw-hidden lg:tw-block">
    <div class="map tw-relative">
      <MapContactsMap
        :singleIdx="singleOfficeIdx"
        :marks="marks"
        :taxiLink="taxiLink"
        @updateTaxiLink="updateTaxiLink"
        @updateSingleIdx="updateSingleIdx"
      />
      <div
        class="tw-bg-white tw-rounded-2xl tw-overflow-hidden tw-p-4 tw-absolute tw-z-10 tw-top-10 tw-left-10 tw-w-[375px] tw-shadow-shadow01"
      >
        <template v-for="(item, index) in marks">
          <div
            class="tw-flex tw-gap-4 tw-py-3 tw-items-center tw-cursor-pointer"
            v-show="singleOfficeIdx === null"
            @click="singleOfficeIdx = index"
          >
            <div
              v-if="item.sight_picture"
              :key="item.id"
              class="tw-w-10 tw-h-10 tw-rounded-lg tw-relative tw-overflow-hidden"
            >
              <img
                :src="item.sight_picture.url"
                alt=""
                class="tw-absolute tw-w-full tw-h-full tw-object-cover"
              />
            </div>
            <div class="tw-grow">
              <h4 class="tw-text-body_m tw-mb-1">{{ item.name }}</h4>
              <p class="tw-text-text01 tw-text-body_s2 -tw-tracking-875">
                {{ item.address }}
              </p>
            </div>
            <BaseIcon name="forward" class="tw-w-6 tw-h-6 tw-text-icon" />
          </div>
          <div v-if="index !== marks.length -1 && marks.length > 1" class=" tw-border-b tw-border-border00"></div>
        </template>
        <div
          v-show="selectedOffice"
          class="tw-p-4 tw-grid tw-gap-4"
        >
          <BaseButton
            class=""
            padding-classes="tw-p-0"
            theme="transparent"
            @click="singleOfficeIdx = null"
          >
            <div class="tw-text-primary tw-flex tw-gap-1 tw-items-center">
              <BaseIcon name="back" class="tw-w-6 tw-h-6" />
              <span class="tw-text-body_s tw-leading-normal"> Назад </span>
            </div>
          </BaseButton>
          <div v-if="selectedOffice" class="tw-flex tw-gap-4">
            <div
              v-if="selectedOffice.sight_picture"
              class="tw-w-10 tw-h-10 tw-rounded-lg tw-relative tw-overflow-hidden"
            >
              <img
                :src="selectedOffice.sight_picture.url"
                alt=""
                class="tw-absolute tw-w-full tw-h-full tw-object-cover"
              />
            </div>
            <div>
              <h4 v-if="selectedOffice" class="tw-text-body_m tw-mb-1">
                {{ selectedOffice.name }}
              </h4>
              <p
                v-if="selectedOffice"
                class="tw-text-text01 tw-text-body_s2 -tw-tracking-875"
              >
                {{ selectedOffice.address }}
              </p>
            </div>
          </div>
          <p>
            Выберите точку на карте или введите адрес для построения маршрута
          </p>
          <div class=" tw-relative">

            <BaseInput
              name="nameStreet"
              label=""
              placeholder="Введите название улицы"
              v-model="nameStreet"
              id="suggest"
              input-class="!tw-pr-12"

            />
            <BaseIcon name="paper" class=" tw-w-6 tw-h-6 tw-text-icon tw-absolute tw-right-4 tw-top-1/2 -tw-translate-y-1/2 tw-mt-1"/>
          </div>
          <div v-if="selectedOffice" class="tw-grid tw-gap-2">
            <p class="tw-text-h6" v-html="selectedOffice.phone_number"></p>
            <p class="tw-text-body_s" v-html="selectedOffice.business_hours"></p>
          </div>
          <div class="tw-flex tw-gap-3">
            <BaseButton class="tw-flex-grow" @click="showForm"> Обратный звонок </BaseButton>
            <NuxtLink :to="taxiLink" target="_blank">
              <BaseButton theme="gray" padding-classes="tw-p-3">
                <BaseIcon name="yandex_taxi" class="tw-w-8 tw-h-8" />
              </BaseButton>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="lg:tw-hidden">
    <div class="tw-grid tw-gap-2 tw-bg-white tw-rounded-2xl tw-p-4">
      <template v-for="(item, index) in marks">

        <div
          class="tw-flex tw-gap-4 tw-py-3 tw-items-center tw-cursor-pointer"

          @click="() => ((openMap = true), (singleOfficeIdx = index))"
        >
          <div
            v-if="item.sight_picture"
            :key="item.id"
            class="tw-w-10 tw-h-10 tw-rounded-lg tw-relative tw-overflow-hidden"
          >
            <img
              :src="item.sight_picture.url"
              alt=""
              class="tw-absolute tw-w-full tw-h-full tw-object-cover"
            />
          </div>
          <div class="tw-grow">
            <h4 class="tw-text-body_m tw-mb-1">{{ item.name }}</h4>
            <p class="tw-text-text01 tw-text-body_s2 -tw-tracking-875">
              {{ item.address }}
            </p>
          </div>
          <BaseIcon name="forward" class="tw-w-6 tw-h-6 tw-text-icon" />
        </div>

        <div v-if="index !== marks.length -1" class=" tw-border-b tw-border-border00">
        </div>
      </template>
    </div>
  </div>
  <BaseModal v-model="openMap" :isFullMob="true" :forMob="true">
    <div class="tw-h-screen tw-w-full tw-relative !tw-overflow-hidden">
      <BaseButton
        type="button"
        @click="openMap = false"
        theme="gray"
        padding-classes=" tw-p-3"
        class="tw-absolute tw-top-4 tw-right-4 tw-z-10"
      >
        <BaseIcon name="close" class="tw-w-6 tw-h-6" />
      </BaseButton>
      <MapContactsMap
        :singleIdx="singleOfficeIdx"
        :marks="marks"
        :taxiLink="taxiLink"
        @updateTaxiLink="updateTaxiLink"
        @updateSingleIdx="updateSingleIdx"
      />

      <div
        v-show="selectedOffice"
        class="widget tw-absolute tw-z-10 tw-bottom-0 tw-left-0 tw-bg-base00 tw-px-4 tw-rounded-t-2xl tw-transition-transform tw-duration-300 tw-ease-in"
        :style="[
          hideWidget
            ? {
                transform: `translateY(calc(100% - ${widgetToggle.offsetHeight}px ))`,
              }
            : '',
        ]"
      >
        <div
          class="tw-flex tw-justify-center tw-py-2 tw-mb-2 tw-cursor-pointer"
          ref="widgetToggle"
          @click="hideWidget = !hideWidget"
        >
          <div class="tw-w-12 tw-h-1 tw-rounded-[50px] tw-bg-secondary"></div>
        </div>
        <div v-if="selectedOffice" class="tw-p-4 tw-grid tw-gap-4 tw-bg-white tw-rounded-2xl">
          <div class="tw-flex tw-gap-4">
            <div
              v-if="selectedOffice.sight_picture"
              class="tw-w-10 tw-h-10 tw-rounded-lg tw-relative tw-overflow-hidden"
            >
              <img
                :src="selectedOffice.sight_picture.url"
                alt=""
                class="tw-absolute tw-w-full tw-h-full tw-object-cover"
              />
            </div>
            <div>
              <h4 v-if="selectedOffice" class="tw-text-body_l tw-mb-1">
                {{ selectedOffice.name }}
              </h4>
              <p
                v-if="selectedOffice"
                class="tw-text-text01 tw-text-body_xs -tw-tracking-875"
              >
                {{ selectedOffice.address }}
              </p>
            </div>
          </div>
          <p class="tw-text-body_s2 -tw-tracking-875">
            Выберите точку на карте или введите адрес для построения маршрута
          </p>
          <BaseInput
            name="nameStreet"
            label=""
            placeholder="Введите название улицы"
            v-model="nameStreet"
            id="suggest"
          />
          <div class="tw-grid tw-gap-2">
            <p class="tw-text-h6" v-html="selectedOffice.phone_number"></p>
            <p class="tw-text-body_s2 -tw-tracking-875" v-html="selectedOffice.business_hours"></p>
          </div>
          <div class="tw-flex tw-gap-3">
            <BaseButton class="tw-flex-grow" @click="showForm"> Обратный звонок </BaseButton>
            <NuxtLink :to="taxiLink" target="_blank">
              <BaseButton theme="gray" padding-classes="tw-p-3">
                <BaseIcon name="yandex_taxi" class="tw-w-8 tw-h-8" />
              </BaseButton>
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </BaseModal>
</template>
<script setup lang="ts">
import type { Image } from '@/types/share';
import { usePublicHeader } from '@/other-modules/public-header/store/index';

interface ShopItem {
  id: number,
  address: string,
  business_hours: string,
  latitude: string,
  longitude: string,
  name: string,
  phone_number: string,
  priority: number,
  sight_picture: Image | null,
}

const { data: shopsList } = await useDataFetch<{ data: ShopItem[] }>('about/shops');

const marks = computed(() => shopsList.value?.data ?? []);

const nameStreet = ref('')
const suggest = ref()
const singleOfficeIdx = ref<number | null>(null)
const selectedOffice = computed(() => {
  const index = singleOfficeIdx.value
  return index === null ? undefined : marks.value[index]
})
const openMap = ref(false)
const updateSingleIdx = (idx: number) => {
  singleOfficeIdx.value = idx
}
const taxiLink = ref('')
const updateTaxiLink = (link: string) => {
  taxiLink.value = link
}
const hideWidget = ref(false)
const widgetToggle = ref()

const header = usePublicHeader();

function showForm() {
  openMap.value = false;
  header.toggleForm();
}
</script>
<style>
/* Квадратный макет метки */

.contact-layout {
  display: flex;
  border-radius: 12px;
  border: 2px solid white;
  position: absolute;
  width: max-content;
  /* width: 32px;
  height: 32px; */
  background-color: white;
  align-items: center;
  @apply tw-shadow-shadow01;
}
.contact-layout__img {
  gap: 6px;
  border-radius: 12px;

  overflow: hidden;
}
.contact-layout__img > img {
  width: 40px;
  height: 40px;
  object-fit: cover;
}

.contact-layout__content {
  padding: 0 16px;
}
.contact-layout.active {
  background: theme('colors.primary');
  color: white;
}

.contact-layout__title {
  @apply tw-text-body_m;
}
</style>
<style lang="scss" scoped>
.map {
  @apply tw-w-full tw-h-[560px] lg:tw-h-[600px] tw-rounded-2xl tw-overflow-hidden  tw-relative;
  &.fullscreen {
    @apply tw-fixed tw-top-0 tw-left-0 tw-w-screen tw-h-screen;
  }

  .btn-to-fullscreen {
    @apply tw-absolute tw-left-1/2 tw-transform -tw-translate-x-1/2 tw-bottom-4 tw-max-w-[311px] tw-w-full  tw-bg-white tw-rounded-lg tw-px-6 tw-py-4;
    @apply tw-flex tw-justify-center tw-items-center tw-gap-4 tw-text-body_m;
    @apply lg:tw-hidden;
  }
}
.close {
  @apply tw-rounded-lg tw-grid tw-place-content-center tw-bg-white tw-w-12 tw-h-12;
  @apply tw-fixed tw-right-4 tw-top-4;
  z-index: 1000;
}
.yandex-container {
  height: 608px;
}

.card {
  $this: &;

  @apply tw-rounded-2xl tw-p-6 tw-bg-white tw-shadow-shadow01 tw-absolute tw-top-1/2 lg:tw-top-auto tw-grid tw-gap-6 tw-max-w-[360px] tw-w-full  tw-z-10 tw-content-start tw-opacity-100;
  @apply tw-left-1/2 tw-transform -tw-translate-x-1/2 -tw-translate-y-1/2 lg:tw-left-auto lg:tw-translate-x-0;
  &__content {
    @apply tw-grid tw-gap-6;
    #{$this}__image {
      @apply tw-rounded-lg tw-overflow-hidden tw-h-[220px] tw-w-full tw-relative;
      & > img {
        @apply tw-absolute tw-w-full tw-h-full tw-object-cover;
      }
    }
    .status {
      @apply tw-rounded-lg tw-w-fit tw-bg-base01 tw-text-body_s tw-px-3 tw-py-[5px] tw-grid tw-place-content-center;
    }
    .title {
      @apply tw-text-h6 tw-mb-1;
    }
    .text {
      @apply tw-text-text02 tw-text-body_s2 -tw-tracking-875;
    }
  }
  &__btns {
    @apply tw-flex tw-gap-4;
  }
}

.fade-enter-active {
  @apply tw-animate-fadeIn;
}
.fade-leave-active {
  @apply tw-animate-fadeOut;
}
</style>
