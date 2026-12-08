<template>
  <div class="project-list-block">
    <Filter v-if="!disabledTabs" class="project-list-block__filter" />
    <List />
    <PagBtn />
  </div>
</template>

<script setup lang="ts">
  import Filter from './components/Filter.vue';
  import List from './components/List.vue';
  import PagBtn from './components/PagBtn.vue';
  import { useProjectList } from './store';

  interface Props {
    excludeId?: number,
    townId?: number,
    disabledTabs?: boolean,
  }

  const props = withDefaults(defineProps<Props>(), {
    disabledTabs: false,
  });

  const store = useProjectList();

  store.type = 'all';
  store.executeId = undefined;
  store.townId = undefined;

  await useAsyncData(async () => {
    store.executeId = props.excludeId;
    store.townId = props.townId;
    await store.show();
    return true;
  }, { lazy: true });
</script>

<style scoped lang="scss">
  .project-list-block {
    &__filter {
      margin-bottom: 32px;

      @include lg {
        margin-bottom: 24px;
      }
    }
  }
</style>
