<template>
  <div class="flat-card">
    <Header class="flat-card__header" />
    <div class="flat-card__grid">
      <div class="flat-card__left">
        <Image />
      </div>
      <div class="flat-card__right">
        <ParamsInfo />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import Header from './componenets/Header.vue';
  import ParamsInfo from './componenets/ParamsInfo.vue';
  import Image from './componenets/Image.vue';
  import { useFlatCard } from './store';
  import { getRoomsCount } from '@/plugins/rooms-count';
  import { getApiSeo } from '@/seo/utils';

  const route = useRoute<'apartments-id'>();
  const flatCard = useFlatCard();

  const id = route.params.id as string;
  flatCard.setFlatId(id);

  onUnmounted(() => {
    if (flatCard.flatId !== id) return;
    flatCard.data = undefined;
    flatCard.flatId = null;
  });

  await useLazyAsyncData(`flat-card:${id}`, () => flatCard.show());

  const flat = computed(() => {
    const data = flatCard.data?.data;
    return data?.id === Number(id) ? data : undefined;
  });

  usePageSeo(() => {
    const data = flat.value;
    const seo = getApiSeo(data?.seo);
    if (!data) return seo;
    const count = getRoomsCount(data.room_factor);
    return {
      ...seo,
      title: seo.title ?? `${data.complex.name} ${count}-комнатная ${data.area_total}м2`,
    };
  }, {
    schema: (schema) => flat.value ? schema.apartment(flat.value) : null,
  });
</script>

<style scoped lang="scss">
  .flat-card {
    border-radius: 16px;
    padding: 40px;
    @apply tw-bg-white;

    @include lg {
      padding: 24px;
    }

    @include sm {
      padding: 24px 16px;
    }

    &__header {
      margin-bottom: 24px;
    }

    &__grid {
      display: flex;
      flex-wrap: wrap;
      margin: -10px;
    }

    &__left {
      width: calc(100% / 12 * 7 - 20px);
      margin: 10px;

      @include md {
        width: calc(100% / 12 * 6 - 20px);
      }

      @include sm {
        width: calc(100% - 20px);
      }
    }

    &__right {
      width: calc(100% / 12 * 5 - 20px);
      margin: 10px;
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;

      @include md {
        width: calc(100% / 12 * 6 - 20px);
      }

      @include sm {
        width: calc(100% - 20px);
      }
    }
  }
</style>
