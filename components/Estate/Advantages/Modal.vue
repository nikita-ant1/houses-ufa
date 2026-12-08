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
  width: min(80vw, 1450px);
  height: 94vh;
  height: 94dvh;
  max-height: 100%;
  margin-inline: auto;
  overflow: hidden;
  border-radius: 16px;
  background: white;

  &__header {
    display: flex;
    justify-content: flex-end;
    padding: 10px 32px;
    border-bottom: 1px solid theme('colors.border00');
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

  @include md {
    width: 100%;
    max-height: calc(100dvh - 64px);

    &__header {
      padding: 8px 16px;
    }
  }
}
</style>
