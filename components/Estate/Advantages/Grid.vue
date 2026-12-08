<template>
  <div class="advantages-grid" :class="layout">
    <EstateAdvantagesGridItem
      v-for="item in items"
      :key="item.id"
      :item="item"
      class="advantages-grid__item"
      @select="$emit('select', item.id)"
    />
  </div>
</template>

<script setup lang="ts">
import type { AdvantageOne } from '@/types/estate/advantages'

const props = defineProps<{ items: AdvantageOne[] }>()
defineEmits<{ (event: 'select', id: number): void }>()

const layout = computed(() => {
  const count = props.items.length
  if ([6, 7, 8].includes(count)) return `advantages-grid--count-${count}`
})
</script>

<style scoped lang="scss">
@use "sass:list";
.advantages-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 260px;

  @include lg {
    grid-auto-rows: 200px;
  }

  &--count-6 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    grid-template-areas: 'a b c c' 'd d e e' 'd d f f';
  }

  &--count-7 {
    grid-template-areas: 'a b c' 'd d e' 'f g e';
  }

  &--count-8 {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    grid-template-areas:
      'a a a a b b b b c c c c'
      'd d d d d e e e c c c c'
      'f f f g g g g g h h h h';
  }

  &--count-6,
  &--count-7,
  &--count-8 {
    $areas: a b c d e f g h;
    @for $i from 1 through list.length($areas) {
      .advantages-grid__item:nth-child(#{$i}) {
        grid-area: list.nth($areas, $i);
      }
    }
  }

  @include md {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 160px;

    &--count-6 {
      grid-template-areas: 'a b' 'c c' 'd e' 'f f';
      grid-template-rows: 160px 220px 160px 220px;
    }

    &--count-7 {
      grid-template-areas: 'a b' 'c c' 'd d' 'e f' 'g g';
      grid-template-rows: 160px 220px 220px 160px 220px;
    }

    &--count-8 {
      grid-template-areas: 'a b' 'c c' 'd e' 'f g' 'h h';
      grid-template-rows: 160px 220px 160px 160px 220px;
    }
  }
}
</style>
