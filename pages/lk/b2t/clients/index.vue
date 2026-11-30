<template>
  <div>
    <ClientList role="b2t" />
  </div>
</template>

<script setup lang="ts">
  import ClientList from '@/lk-modules/client-list/index.vue';

  definePageMeta({
    layout: 'lk-b2t',
    middleware: ['auth'],
    userType: 'b2t',
  });

  useSeoMeta({
    title: 'ЖК ЛК агента | Клиенты',
  });
</script>
