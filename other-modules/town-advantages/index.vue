<template>
  <EstateAdvantages
    :items="items"
    action-label="Выбрать объект"
    @action="toMainFilter"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  townId: number
}>()

const router = useRouter()
const { $api } = useNuxtApp()
const res = await useAsyncData(
  `town-advantages-${props.townId}`,
  unpackData(() => $api.towns.advantages(props.townId))
)
const items = useDataOrFail(res)

function toMainFilter() {
  router.push({
    path: '/main-filter',
    query: { filterType: 'towns', object_id: props.townId },
  })
}
</script>
