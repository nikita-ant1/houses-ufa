<template>
  <button type="button" class="advantage-tile" @click="$emit('select')">
    <img
      v-if="item.images.length"
      class="advantage-tile__image"
      :src="item.images[0].url"
      alt=""
    />
    <span class="advantage-tile__label">{{ item.label }}</span>
  </button>
</template>

<script setup lang="ts">
import type { AdvantageOne } from '@/types/estate/advantages'

defineProps<{ item: AdvantageOne }>()
defineEmits<{ (event: 'select'): void }>()
</script>

<style scoped lang="scss">
.advantage-tile {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-radius: 16px;
  background: theme('colors.text02');
  color: white;
  text-align: left;

  &__image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 200ms;
  }

  &:hover &__image {
    transform: scale(1.1);
  }

  &__label {
    position: absolute;
    inset: auto 24px 24px;
    font-size: 20px;
    line-height: 1.4;
    overflow-wrap: anywhere;

    @include md {
      inset: auto 16px 16px;
      font-size: 14px;
    }
  }
}
</style>
