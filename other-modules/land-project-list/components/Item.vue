<template>
  <EstateCardsBase
    tag="article"
    :name="name"
    :params="params"
    :images="images"
  >
    <template #actions>
      <BtnsActionsMenu />
    </template>
    <div class="tw-pt-4">
      <BaseButton class="tw-w-full" :to="`/projects/${project.id}`" theme="gray">
        Подробнее
      </BaseButton>
    </div>
  </EstateCardsBase>
</template>

<script setup lang="ts">
  import type { Project } from '@/types/estate/project';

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
