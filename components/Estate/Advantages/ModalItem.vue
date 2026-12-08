<template>
  <article
    class="advantage-detail"
    :class="{
      'advantage-detail--reversed': index % 2 === 1,
      'advantage-detail--portrait': portrait,
      'advantage-detail--text-only': !item.images.length,
    }"
  >
    <div v-if="item.images.length" class="advantage-detail__media">
      <img
        v-if="item.images.length === 1"
        class="advantage-detail__image"
        :src="item.images[0].url"
        :width="item.images[0].width"
        :height="item.images[0].height"
        alt=""
      />
      <Swiper
        v-else
        :modules="[SwiperPagination]"
        :pagination="{ clickable: true }"
        class="advantage-detail__gallery"
      >
        <SwiperSlide v-for="image in item.images" :key="image.id">
          <img
            class="advantage-detail__image"
            :src="image.url"
            :width="image.width"
            :height="image.height"
            alt=""
          />
        </SwiperSlide>
      </Swiper>
    </div>
    <div class="advantage-detail__content">
      <p class="advantage-detail__label">
        {{ index + 1 }} / {{ total }} · {{ item.label }}
      </p>
      <h3 class="advantage-detail__title">{{ item.title }}</h3>
      <p class="advantage-detail__description">{{ item.description }}</p>
      <BaseButton
        v-if="actionLabel"
        theme="gray"
        class="advantage-detail__action"
        @click="$emit('action')"
      >
        {{ actionLabel }}
      </BaseButton>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { AdvantageOne } from '@/types/estate/advantages'

const props = defineProps<{
  item: AdvantageOne
  index: number
  total: number
  actionLabel?: string
}>()
defineEmits<{ (event: 'action'): void }>()

const portrait = computed(() => {
  const image = props.item.images[0]
  return image && image.height > image.width
})
</script>

<style scoped lang="scss">
.advantage-detail {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  align-items: center;
  gap: 32px;
  min-height: 100%;
  margin-inline: 32px;
  padding-block: 32px;

  & + & {
    border-top: 1px solid theme('colors.border00');
  }

  &--reversed {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr);
  }

  &--reversed &__media {
    order: 1;
  }

  &--portrait {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  &--text-only {
    grid-template-columns: 1fr;
  }

  &__media,
  &__gallery {
    min-width: 0;
    width: 100%;
  }

  &__image {
    display: block;
    width: 100%;
    height: auto;
    max-height: 58vh;
    max-height: 58dvh;
    object-fit: contain;
    border-radius: 16px;
  }

  &--portrait &__image {
    width: auto;
    max-width: 100%;
    margin-inline: auto;
  }

  &__content {
    overflow-wrap: anywhere;
  }

  &__label {
    color: theme('colors.primary');
    font-size: 14px;
  }

  &__title {
    margin: 12px 0;
    font-size: clamp(24px, 2.2vw, 36px);
    line-height: 1.2;
  }

  &__description {
    color: theme('colors.text01');
    white-space: pre-wrap;
  }

  &__action {
    width: 100%;
    margin-top: 24px;
  }

  @include screen(850px) {
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 16px;
    margin-inline: 16px;
    padding-block: 20px;

    &--reversed &__media {
      order: 0;
    }

    &__image {
      max-height: 40vh;
      max-height: 40dvh;
    }
  }
}
</style>
