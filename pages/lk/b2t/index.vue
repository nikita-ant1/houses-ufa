<template>
  <div>
    <div class="tw-mb-5">
      <Profile @agency-change="statistics?.refresh()" />
    </div>
    <StatMonth ref="statistics" type="b2t" />
  </div>
</template>

<script setup lang="ts">
  import Profile from '@/lk-modules/b2t/profile/index.vue';
  import StatMonth from '@/lk-modules/stat-month/index.vue';

  const statistics = ref<InstanceType<typeof StatMonth> | null>(null);

  definePageMeta({
    layout: 'lk-b2t',
    middleware: ['auth'],
  });

  useSeoMeta({
    title: 'ЖК ЛК агента | Профиль',
  });
</script>
