<template>
  <div>
    <ClientList role="b2y" />
  </div>
</template>

<script setup lang="ts">
  import ClientList from '@/lk-modules/client-list/index.vue';

  definePageMeta({
    layout: 'lk-b2y',
    middleware: ['auth'],
    userType: 'b2y',
  });

  useSeoMeta({
    title: 'ЖК ЛК агентства | Клиенты',
  });
</script>
