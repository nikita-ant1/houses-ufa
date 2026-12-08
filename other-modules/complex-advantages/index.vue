<template>
  <EstateAdvantages :items="items" action-label="Выбрать квартиру" @action="toMainFilter" />
</template>

<script setup lang="ts">
  const props = defineProps<{
    complexId: number,
  }>();

  const router = useRouter();
  const { $api } = useNuxtApp();
  const res = await useAsyncData(
    `complex-advantages-${props.complexId}`,
    unpackData(() => $api.complexes.advantages(props.complexId)),
  );
  const items = useDataOrFail(res);

  function toMainFilter() {
    router.push({
      path: '/complexes',
      query: { complex_id: props.complexId }
    });
  }
</script>
