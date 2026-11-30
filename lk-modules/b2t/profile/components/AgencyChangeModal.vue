<template>
  <BaseModal :model-value="modelValue" @update:model-value="requestClose">
    <BaseModalCard
      ref="changeCard"
      role="dialog"
      :aria-modal="!historyOpen"
      aria-labelledby="agency-change-title"
      :inert="historyOpen"
      @keydown.esc.stop.prevent="requestClose"
    >
      <div class="modal-header tw-mb-4">
        <h2 id="agency-change-title" class="modal-header__title">Сменить агентство</h2>
        <BtnsActionsBase
          class="modal-header__hide"
          icon="close"
          aria-label="Закрыть окно смены агентства"
          :disabled="busy"
          @click="requestClose"
        />
      </div>
      <p class="tw-mb-5 tw-text-text01">
        Смена применяется к новым заявкам. Ранее созданные заявки и их результаты останутся за прежним агентством.
      </p>
      <form class="tw-grid tw-gap-4" @submit.prevent="submit">
        <BaseSkeleton v-if="agenciesStatus === 'pending' || agenciesStatus === 'idle'" class="tw-h-14 tw-w-full tw-rounded-lg" />
        <div v-else-if="agenciesStatus === 'error'" class="tw-grid tw-justify-items-start tw-gap-3">
          <p role="alert">Не удалось загрузить список агентств.</p>
          <BaseButton theme="gray" @click="loadAgencies()">Повторить</BaseButton>
        </div>
        <BaseSelect
          v-else-if="options.length"
          class="agency-select"
          label="Новое агентство"
          name="agency_id"
          :model-value="selectedAgency"
          :disabled="busy"
          :drop-down-props="dropDownProps"
          :display-props="displayProps"
          @update:model-value="select"
        />
        <p v-else>Других агентств пока нет.</p>

        <p v-if="submitError" class="tw-text-sm tw-text-error" role="alert">{{ submitError }}</p>
        <BaseButton
          v-if="pendingCheck && !busy"
          class="tw-justify-self-start"
          theme="gray"
          @click="retryProfile"
        >
          Обновить профиль
        </BaseButton>
        <div class="tw-flex tw-flex-wrap tw-gap-3">
          <BaseButton ref="historyButton" theme="gray" :disabled="busy" @click="historyOpen = true">
            Показать историю
          </BaseButton>
          <BaseButton type="submit" :disabled="!canSubmit">
            {{ busy ? 'Подождите…' : 'Применить' }}
          </BaseButton>
        </div>
      </form>
    </BaseModalCard>
  </BaseModal>
  <AgencyHistoryModal v-model="historyOpen" />
</template>

<script setup lang="ts">
  import { useForm } from 'vee-validate';
  import type { AgencyItem, AgentProfile } from '@/repositories/lk/b2t/profile';
  import { useAgencyChange } from '../composables/useAgencyChange';
  import AgencyHistoryModal from './AgencyHistoryModal.vue';

  const props = defineProps<{
    modelValue: boolean,
    currentAgencyId: number,
  }>();

  const emit = defineEmits<{
    (event: 'update:modelValue', open: boolean): void,
    (event: 'profile-updated', profile: AgentProfile): void,
  }>();

  const historyOpen = ref(false);
  const changeCard = ref<{ $el: HTMLElement } | null>(null);
  const historyButton = ref<{ $el: HTMLButtonElement } | null>(null);
  let trigger: HTMLElement | null = null;

  const {
    options, agenciesStatus, loadAgencies, selectedAgency, fieldError, submitError,
    busy, pendingCheck, canSubmit, select, open, retryProfile, submit,
  } = useAgencyChange(
    toRef(props, 'currentAgencyId'),
    profile => emit('profile-updated', profile),
    () => emit('update:modelValue', false),
  );

  const { setFieldError } = useForm();
  watch(fieldError, message => setFieldError('agency_id', message || undefined));

  const dropDownProps = computed(() => ({
    options: options.value,
    getLabel: (agency: AgencyItem) => agency.legal_name,
    isActive: (agency: AgencyItem, selected: AgencyItem | null) => agency.id === selected?.id,
  }));
  const displayProps = {
    getLabel: (agency: AgencyItem | null) => agency?.legal_name ?? 'Выберите агентство',
  };

  watch(() => props.modelValue, async (visible) => {
    if(visible) {
      trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      open();
      await nextTick();
      changeCard.value?.$el.querySelector('button')?.focus();
    } else {
      historyOpen.value = false;
      trigger?.focus();
    }
  });

  watch(historyOpen, async (visible) => {
    if(!visible && props.modelValue) {
      await nextTick();
      historyButton.value?.$el.focus();
    }
  });

  function requestClose() {
    if(!busy.value && !historyOpen.value) emit('update:modelValue', false);
  }
</script>

<style scoped lang="scss">
  .agency-select :deep(.base-dropdown-block) {
    position: static;
    margin-top: 8px;
    max-height: min(350px, 30vh);
  }
</style>
