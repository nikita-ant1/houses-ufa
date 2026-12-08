<template>
  <button type="button" class="tw-flex tw-items-center tw-gap-[10px]" @click="router.back">
    <BaseIcon class="tw-w-6 tw-h-6 tw-rotate-180" name="forward-line" />
    <span class="tw-text-text00 tw-text-base">Вернуться назад</span>
  </button>
</template>

<script setup lang="ts">
  const router = useRouter();
</script>
