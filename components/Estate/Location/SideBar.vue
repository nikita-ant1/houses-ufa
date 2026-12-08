<template>
  <div class="location-sidebar">
    <button
      v-for="item in types"
      :key="item.value"
      class="loc-item"
      :class="{ 'loc-item--active': item.value === currentType }"
      @click="setCurrentType(item.value)"
    >
      <div class="loc-item__wrap">
        <div
          v-if="item.value === 'all'"
          class="loc-item__icon-cover loc-item__icon-cover--all"
          :style="{ '--color': '#4FBA78' }"
        ></div>
        <div
          v-if="item.presentation"
          class="loc-item__icon-cover"
          :style="{ '--color': item.presentation.color }"
        >
          <BaseIcon class="loc-item__icon" :name="item.presentation.icon" />
        </div>
        <span class="loc-item__name">{{ item.title }}</span>
      </div>
      <span class="loc-item__count">{{ item.count }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { data } from './data';
  import type { Location } from '@/types/estate/locations';

  const props = defineProps<{
    locations: Location[],
    currentType: string,
  }>();

  const emit = defineEmits<{
    (event: 'setCurrentType', value: string): void
  }>();

  const locations = computed(() => props.locations);

  const types = computed(() => {
    const list: Record<string, { title: string, value: string, count: number }> = {};

    list['all'] = {
      title: 'Все категории', value: 'all', count: locations.value.length,
    };

    locations.value.forEach(location => {
      const entry = list[location.type.value];
      if(entry) {
        entry.count++;
      } else {
        list[location.type.value] = { ...location.type, count: 1 };
      }
    });
    return Object.values(list).map(item => ({ ...item, presentation: data[item.value] }));
  });

  function setCurrentType(value: string): void {
    emit('setCurrentType', value);
  }
</script>


<style scoped lang="scss">
  .location-sidebar {
    border-radius: 16px;
    box-shadow: 0px 5px 16px 0px rgba(0, 0, 0, 0.07);
    padding: 16px;
    @apply tw-bg-white;
  }

  .loc-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 8px;
    padding: 8px 16px 8px 8px;
    width: 100%;
    @apply tw-bg-base00;

    &:hover {
      @apply tw-bg-secondary-hover;
    }

    &--active {
      @apply tw-bg-secondary-press;
    }

    & + & {
      margin-top: 8px;
    }

    &__count {
      @apply tw-text-text02 tw-text-sm;
    }

    &__name {
      @apply tw-text-text00 tw-text-base;
    }

    &__wrap {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    &__icon-cover {
      border-radius: 8px;
      padding: 4px;
      background: var(--color);
      width: 32px;
      height: 32px;
      @apply tw-text-white;

      &--all {
        padding: 6px;
        &::before {
          content: '';
          display: block;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          @apply tw-bg-white;
        }
      }
    }

    &__icon {
      width: 24px;
      height: 24px;
    }
  }
</style>
