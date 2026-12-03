<template>
  <Map
    v-if="locations.length > 0"
    :locations="locations"
  />
</template>

<script setup lang="ts">
  import Map from './components/Map.vue';
  import { useTownsStore, type TownItem } from '@/stores/towns';
  import { useComplexesStore, type ComplexItem } from '@/stores/complexes';
  import { type Location } from './types';
  import { getEstatePath, type EstateType } from '@/utils/estate-paths';

  const complexes = useComplexesStore();
  const towns = useTownsStore();

  const locations = computed(() => {
    const _complexes = complexes.complexes?.data ?? [];
    const _towns = towns.towns?.data ?? [];
    const list: Location[] = [];

    _complexes.forEach(complex => {
      list.push(getLocation(complex, 'complexes'));
    });

    _towns.forEach(town => {
      list.push(getLocation(town, 'towns'));
    });

    return list;
  });

  function getLocation(item: ComplexItem | TownItem, type: EstateType): Location {
    return {
      path: getEstatePath(type, item),
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      location: item.location,
      sight_picture: item.sight_picture,
    }
  }
</script>
