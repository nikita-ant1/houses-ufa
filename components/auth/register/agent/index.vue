<template>
  <SuccessAgent v-if="registered" />
  <template v-else>
    <HeaderAgent />
    <Form @submit="register" v-slot="{ isSubmitting }" class="tw-grid tw-gap-8">
      <div class="tw-grid tw-gap-5">
        <BaseInput
          rules="required"
          name="fio"
          label="ФИО"
          placeholder="Иванов Иван Иванович"
          v-model="form.full_name"
        />
        <BaseInput
          disabled
          name="cellphone"
          label="Телефон"
          placeholder="+7 (999) 999 99-99"
          v-model="authStore.currentPhone"
        />
        <BaseSelect
          rules="required"
          label="Юр. название организации"
          name="Yr_name"
          v-bind="selectProps(agencies)"
          :modelValue="agency"
          @update:modelValue="updateAgency"
        />
      </div>
      <LegalDocumentsNotice />
      <BaseButton :disabled="isSubmitting" type="submit">
        Зарегистрироваться
      </BaseButton>
    </Form>
  </template>
</template>

<script setup lang="ts">
import { Form } from 'vee-validate';
import { FetchError } from 'ofetch';
import { useAuthStore } from '~/stores/auth';
import { useNotifyStore } from '@/stores/notify';
import HeaderAgent from './header.vue';
import SuccessAgent from '../successAgent.vue';

interface OneAgency {
  id: number,
  legal_name: string,
}

interface AgencyRes {
  data: OneAgency[],
}

type ServerError = {
  errors: Record<string, string[]>,
  message: string,
}

const authStore = useAuthStore();
const notify = useNotifyStore();
const config = useRuntimeConfig();
const form = authStore.agentStore.form;
const registered = ref(false);

const agencyData = await useFetch<AgencyRes>('b2v/b2t/agencies', {
  baseURL: config.public.rootApi,
  lazy: true,
  headers: {
    Authorization: 'Bearer ' + authStore.tempToken,
  },
});

const agencies = computed(() => agencyData.data.value?.data ?? []);
const agency = computed(() => agencies.value.find(a => a.id === form.agency_id) ?? null);

function updateAgency(val: OneAgency | null) {
  form.agency_id = val?.id;
}

function selectProps(options: OneAgency[]) {
  return {
    'drop-down-props': {
      getLabel: (opt: OneAgency) => opt.legal_name,
      isActive: (opt: OneAgency, v: OneAgency | null) => opt.id === v?.id,
      options,
    },
    'display-props': {
      getLabel: (v: OneAgency | null) => v?.legal_name || 'не выбрано',
    },
  };
}

async function register() {
  try {
    await $fetch('b2v/b2t/registration-forms', {
      method: 'post',
      body: {
        full_name: form.full_name,
        agency_id: form.agency_id,
      },
      baseURL: config.public.rootApi,
      headers: {
        Authorization: 'Bearer ' + authStore.tempToken,
      },
    });
    registered.value = true;
  } catch(e) {
    if(e instanceof FetchError) {
      if(e.status === 422) {
        const data = e.data as ServerError;
        for(const errors of Object.values(data.errors)) {
          notify.create({ type: 'error', message: errors.join(', ') });
        }
      } else {
        notify.create({ type: 'error', message: 'Не удалось создать заявку' });
      }
    }
    throw e;
  }
}
</script>
