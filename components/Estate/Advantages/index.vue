<template>
  <EstateAdvantagesGrid
    v-if="items.length"
    :items="items"
    @select="selectedId = $event"
  />
  <EstateAdvantagesModal
    :items="items"
    :selected-id="selectedId"
    :action-label="hideAction ? undefined : actionLabel"
    @close="selectedId = null"
    @action="$emit('action')"
  />
</template>

<script setup lang="ts">
import type { AdvantageOne } from '@/types/estate/advantages'

defineProps<{
  items: AdvantageOne[]
  actionLabel?: string
  hideAction?: boolean
}>()
defineEmits<{ (event: 'action'): void }>()

const selectedId = ref<number | null>(null)
</script>
