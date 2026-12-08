<template>
  <div ref="contentRef">
    <ListControl class="tw-mb-8" />
    <EstateList :extraBooking="extraBooking" @bind:success="emit('bind:success')" />
  </div>
</template>

<script setup lang="ts">
  import ListControl from './ListControl.vue';
  import EstateList from './EstateList.vue';
  import { useMainFilter } from '../store';

  defineProps<{
    extraBooking: boolean,
  }>();

  const emit = defineEmits<{
    (event: 'bind:success'): void,
  }>();

  const mainFilter = useMainFilter();

  const contentRef = ref<HTMLElement | null>(null);

  function scrollBy(): void {
    if(contentRef.value === null) return;
    contentRef.value.scrollIntoView({ behavior: 'smooth' })
  }

  await useAsyncData(async () => {
    await mainFilter.show();
    return true;
  }, { lazy: true });

  watch(() => mainFilter.loading, (val) => {
    if(val) {
      scrollBy();
    }
  });
</script>
