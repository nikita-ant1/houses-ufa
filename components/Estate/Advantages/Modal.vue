<template>
  <BaseModal
    :model-value="selectedId !== null"
    @update:model-value="$emit('close')"
  >
    <div
      class="advantages-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Преимущества"
      @keydown.esc.stop="$emit('close')"
    >
      <div class="advantages-modal__header">
        <BaseButton
          theme="gray"
          padding-classes=""
          class="advantages-modal__close"
          aria-label="Закрыть"
          @click="$emit('close')"
        >
          <BaseIcon name="close" class="advantages-modal__close-icon" />
        </BaseButton>
      </div>
      <div
        ref="viewport"
        class="advantages-modal__list"
        tabindex="-1"
        @scroll.passive="syncCurrentItem"
      >
        <EstateAdvantagesModalItem
          v-for="(item, index) in items"
          :key="item.id"
          :item="item"
          :index="index"
          :total="items.length"
          :action-label="actionLabel"
          @action="$emit('action')"
        />
      </div>
      <EstateAdvantagesModalNavigation
        :index="currentIndex"
        :total="items.length"
        @go="goToItem"
      />
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import type { AdvantageOne } from '@/types/estate/advantages'

const props = defineProps<{
  items: AdvantageOne[]
  selectedId: number | null
  actionLabel?: string
}>()
defineEmits<{ (event: 'close'): void; (event: 'action'): void }>()

const selectedIndex = computed(() =>
  props.items.findIndex((item) => item.id === props.selectedId)
)
const { viewport, currentIndex, syncCurrentItem, goToItem } =
  useAdvantagesScroll(selectedIndex)
</script>

<style scoped lang="scss">
.advantages-modal {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: calc(100vh - 64px);
  max-height: 800px;
  max-width: 1400px;
  margin: 0 auto;
  overflow: hidden;
  border-radius: 16px;
  background: white;

  @include md {
    max-height: 700px;
  }

  &__header {
    display: flex;
    justify-content: flex-end;
    padding: 10px 32px;
    border-bottom: 1px solid theme('colors.border00');

    @include md {
      padding: 8px 16px;
    }
  }

  &__close {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
  }

  &__close-icon {
    width: 16px;
    height: 16px;
  }

  &__list {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
  }
}
</style>
