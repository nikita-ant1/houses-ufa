<template>
  <BaseModal v-model="open" :style="{ zIndex: 9901 }">
    <BaseModalCard role="dialog" aria-modal="true" aria-labelledby="agency-history-title" @keydown.esc.stop.prevent="open = false">
      <div class="modal-header tw-mb-4">
        <h2 id="agency-history-title" class="modal-header__title">История смены агентства</h2>
        <BtnsActionsBase
          ref="closeButton"
          class="modal-header__hide"
          icon="close"
          aria-label="Закрыть историю"
          @click="open = false"
        />
      </div>
      <BaseSkeleton v-if="status === 'pending' || status === 'idle'" class="tw-h-24 tw-w-full tw-rounded-lg" />
      <div v-else-if="status === 'error'" class="tw-grid tw-justify-items-start tw-gap-3">
        <p role="alert">Не удалось загрузить историю.</p>
        <BaseButton theme="gray" @click="loadHistory()">Повторить</BaseButton>
      </div>
      <ul v-else-if="history?.length" class="tw-grid tw-gap-3">
        <li v-for="entry in history" :key="entry.id" class="tw-grid tw-gap-1 tw-rounded-lg tw-bg-base00 tw-p-4">
          <p class="tw-text-text00">{{ entry.agency.legal_name }}</p>
          <p class="tw-text-sm tw-text-text02">{{ period(entry) }}</p>
          <p v-if="entry.is_current" class="tw-text-sm tw-text-primary">Текущее агентство</p>
        </li>
      </ul>
      <p v-else>История смены агентства пока пуста.</p>
    </BaseModalCard>
  </BaseModal>
</template>

<script setup lang="ts">
  import type { AgencyHistoryItem } from '@/repositories/lk/b2t/profile';

  const open = defineModel<boolean>({ default: false });
  const closeButton = ref<{ $el: HTMLButtonElement } | null>(null);
  const api = useNuxtApp().$api.b2t.profile;
  const { data: history, status, refresh: loadHistory } = useAsyncData(
    'b2t-agent-agency-history', unpackData(api.agencyHistory), { immediate: false },
  );
  const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short' });

  watch(open, async (visible) => {
    if(visible) {
      loadHistory();
      await nextTick();
      closeButton.value?.$el.focus();
    }
  });

  function period(entry: AgencyHistoryItem) {
    const start = entry.source === 'migration_baseline'
      ? 'На момент внедрения'
      : dateFormat.format(new Date(entry.started_at));
    const end = entry.ended_at ? dateFormat.format(new Date(entry.ended_at)) : 'по настоящее время';
    return `${start} — ${end}`;
  }
</script>
