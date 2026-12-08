<template>
  <EstateCardsBase
    :name="name"
    :params="params"
    :images="images"
    :to="`/projects/${project.id}`"
  >
    <template #actions>
      <BtnsActionsMenu />
    </template>
    <ProjectInfo :typeTitle="project.type.title" :square="project.area_calc" />
  </EstateCardsBase>
</template>

<script setup lang="ts">
  import type { Project } from '@/types/estate/project';
  import ProjectInfo from '@/components/Estate/Cards/Blocks/ProjectInfo.vue';

  const props = defineProps<{
    project: Project,
  }>();

  const name = computed(() => {
    return props.project.name_alias;
  });

  const params:[] = [];

  const renderImages = computed(() => {
    return props.project.feed_images.filter(img => !img.is_plan);
  });

  const planImages = computed(() => {
    return props.project.feed_images.filter(img => img.is_plan);
  });

  const images = computed(() => {
    const urls: string[] = [];
    const [render] = renderImages.value;
    const [plan] = planImages.value;
    if(render) urls.push(render.url);
    if(plan) urls.push(plan.url);
    return urls;
  });
</script>
