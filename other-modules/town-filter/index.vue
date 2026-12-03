<template>
  <Form :town-id="townId" />
</template>

<script setup lang="ts">
  import Form from './components/Form.vue';

  defineProps<{ townId: number }>();
</script>
