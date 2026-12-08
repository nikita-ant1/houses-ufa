<template>
  <nav class="advantages-navigation" aria-label="Навигация по преимуществам">
    <BaseButton
      theme="gray"
      class="advantages-navigation__button"
      padding-classes=""
      :disabled="index === 0"
      @click="$emit('go', index - 1)"
    >
      ← Предыдущее
    </BaseButton>
    <span class="advantages-navigation__counter" aria-live="polite"
      >{{ index + 1 }} / {{ total }}</span
    >
    <BaseButton
      theme="gray"
      class="advantages-navigation__button"
      padding-classes=""
      :disabled="index === total - 1"
      @click="$emit('go', index + 1)"
    >
      Следующее →
    </BaseButton>
  </nav>
</template>

<script setup lang="ts">
defineProps<{ index: number; total: number }>()
defineEmits<{ (event: 'go', index: number): void }>()
</script>

<style scoped lang="scss">
.advantages-navigation {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 32px;
  border-top: 1px solid theme('colors.border00');

  &__button {
    padding: 10px 16px;
  }

  &__counter {
    white-space: nowrap;
    color: theme('colors.text01');
    font-variant-numeric: tabular-nums;
  }

  @include sm {
    padding: 8px;
    font-size: 13px;

    &__button {
      padding: 10px 8px;
    }
  }
}
</style>
