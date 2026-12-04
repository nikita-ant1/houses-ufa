<template>
  <p class="legal-documents-notice">
    <slot>Нажимая кнопку, вы соглашаетесь</slot> с&nbsp;<a
      :href="userAgreementUrl"
      target="_blank"
      rel="noopener noreferrer"
      @click.stop
    >пользовательским соглашением</a>
    и&nbsp;<a
      :href="privacyPolicyUrl"
      target="_blank"
      rel="noopener noreferrer"
      @click.stop
    >политикой конфиденциальности обработки персональных данных</a>.
  </p>
</template>

<script setup lang="ts">
  const { rootApi } = useRuntimeConfig().public;
  const userAgreementUrl = new URL('lobby/legal-documents/user-agreement/file', rootApi).href;
  const privacyPolicyUrl = new URL('lobby/legal-documents/privacy-policy/file', rootApi).href;
</script>

<style lang="scss">
  :where(.legal-documents-notice) {
    @apply tw-text-sm tw-text-text02;
  }

  .legal-documents-notice a {
    @apply tw-text-primary tw-underline hover:tw-text-primary-hover;
  }
</style>
