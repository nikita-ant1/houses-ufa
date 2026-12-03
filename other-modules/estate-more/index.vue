<template>
  <div class="estate-more">
    <Item v-for="item in list" :key="item.id" :item="item" />
  </div>
</template>
<script lang="ts" setup>
import type { PosterItem } from '@/other-modules/estate-list-grid/types';
import type { EstateIdentity } from '@/types/estate/estate-identity';
import { resolveEstateIdentifier } from '@/seo/legacy-estate-ids';
import { getEstatePathIdentifier } from '@/utils/estate-paths';
import Item from '@/other-modules/estate-list-grid/components/Item.vue';

const props = defineProps<{
  town: EstateIdentity,
}>();
const origin = useRequestURL().origin;

const res = await useAppFetch<{ data: PosterItem[] }>('lobby/marketing/posters', {
  params: {
    type: 'cottages_and_townhouses',
  }
});

const posters = useDataOrFail(res);

const list = computed(() => posters.value.data.filter(poster => !isCurrentTown(poster.url)));

function isCurrentTown(url: string) {
  try {
    const slug = getEstatePathIdentifier('towns', new URL(url, origin).pathname);
    if (!slug) return false;

    return slug === props.town.slug
      || String(resolveEstateIdentifier('towns', slug)) === String(props.town.id);
  } catch {
    return false;
  }
}
</script>
<style scoped lang="scss">
.estate-more {
  @apply tw-grid tw-gap-4;
  @apply lg:tw-grid-cols-3;
}
</style>
