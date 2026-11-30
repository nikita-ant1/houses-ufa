import { FetchError } from 'ofetch';
import type { AgencyItem, AgentProfile } from '@/repositories/lk/b2t/profile';
import { useNotifyStore } from '@/stores/notify';

export function useAgencyChange(
  currentAgencyId: Ref<number>,
  updateProfile: (profile: AgentProfile) => void,
  close: () => void,
) {
  const api = useNuxtApp().$api.b2t.profile;
  const notify = useNotifyStore();
  const {
    data: agencies,
    status: agenciesStatus,
    refresh: loadAgencies,
  } = useAsyncData('b2t-agent-agencies', unpackData(api.agencies), { immediate: false });

  const selectedAgency = ref<AgencyItem | null>(null);
  const fieldError = ref('');
  const submitError = ref('');
  const busy = ref(false);
  const pendingCheck = ref<{ agencyId: number, conflict: boolean } | null>(null);
  const options = computed(() => agencies.value?.filter(agency => agency.id !== currentAgencyId.value) ?? []);
  const canSubmit = computed(() => (
    !busy.value && !pendingCheck.value && agenciesStatus.value === 'success'
    && options.value.some(agency => agency.id === selectedAgency.value?.id)
  ));

  function select(agency: AgencyItem | null) {
    selectedAgency.value = agency;
    fieldError.value = '';
  }

  function open() {
    select(null);
    submitError.value = '';
    loadAgencies();
    if(pendingCheck.value) retryProfile();
  }

  function apply(profile: AgentProfile) {
    updateProfile(profile);
    notify.create({ type: 'success', message: 'Агентство изменено' });
    close();
  }

  async function checkProfile() {
    const check = pendingCheck.value;
    if(!check) return;

    try {
      const { data } = await api.show();
      pendingCheck.value = null;

      if(!check.conflict && data.agency.id === check.agencyId) {
        apply(data);
      } else {
        updateProfile(data);
        submitError.value = check.conflict
          ? 'Агентство уже изменилось. Выберите агентство заново.'
          : 'Не удалось сменить агентство. Попробуйте ещё раз.';
      }
    } catch (error) {
      if(!(error instanceof FetchError && error.status === 401)) {
        submitError.value = 'Не удалось обновить профиль. Повторите загрузку перед сохранением.';
      }
    }
  }

  async function retryProfile() {
    if(busy.value) return;
    busy.value = true;
    try {
      await checkProfile();
    } finally {
      busy.value = false;
    }
  }

  async function submit() {
    const agencyId = selectedAgency.value?.id;
    if(!canSubmit.value || agencyId === undefined) return;

    busy.value = true;
    fieldError.value = '';
    submitError.value = '';
    try {
      const { data } = await api.changeAgency({
        agency_id: agencyId,
        expected_agency_id: currentAgencyId.value,
      });
      apply(data);
    } catch (error) {
      if(error instanceof FetchError) {
        const status = error.status;
        if(status === 401) return;
        if(status === 422) {
          fieldError.value = error.data?.errors?.agency_id?.[0] ?? '';
          submitError.value = error.data?.errors?.expected_agency_id?.[0]
            ?? (fieldError.value ? '' : error.data?.message || 'Проверьте выбранное агентство.');
          return;
        }
        if(status === 409 || status === 408 || !status || status >= 500) {
          pendingCheck.value = { agencyId, conflict: status === 409 };
          if(status === 409) select(null);
          await checkProfile();
          return;
        }
      }
      submitError.value = 'Не удалось сменить агентство. Попробуйте ещё раз.';
    } finally {
      busy.value = false;
    }
  }

  return {
    options, agenciesStatus, loadAgencies, selectedAgency, fieldError, submitError,
    busy, pendingCheck, canSubmit, select, open, retryProfile, submit,
  };
}
