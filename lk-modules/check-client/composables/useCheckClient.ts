import type { SubmissionContext } from 'vee-validate';
import { FetchError } from 'ofetch';
import { cleanPhone } from '@/helpers';
import type { CheckClientBody, ShopperRole } from '@/repositories/lk/shoppers';
import { useNotifyStore } from '@/stores/notify';

type ClientObject = Pick<CheckClientBody, 'object_id' | 'object_type'>;

function initialForm(): Omit<CheckClientBody, keyof ClientObject> {
  return {
    backup_full_name: '',
    backup_phone: '',
    consumer_full_name: '',
    consumer_phone: '',
    relationship_type: 'sibling',
    comment: '',
    favor_type: null,
    chosen_meeting_date_option: '',
    manager_communication_consent: false,
  };
}

export function useCheckClient(role: ShopperRole) {
  const shoppers = useNuxtApp().$api[role].shoppers;
  const notify = useNotifyStore();
  const form = reactive(initialForm());
  const clientMsg = ref<{ text: string, type: 'error' | 'success' }>({ text: '', type: 'error' });
  let requestId = 0;

  function reset() {
    requestId++;
    Object.assign(form, initialForm());
    clientMsg.value = { text: '', type: 'error' };
  }

  async function check(object: ClientObject, setErrors: SubmissionContext['setErrors']) {
    const id = ++requestId;
    const phone = form.consumer_phone;
    clientMsg.value = { text: '', type: 'error' };

    try {
      const { status } = await shoppers.check({
        ...form,
        ...object,
        backup_phone: cleanPhone(form.backup_phone),
        consumer_phone: cleanPhone(phone),
      });
      if(status === 200 || status === 201) {
        if(id === requestId) {
          clientMsg.value = {
            text: status === 200 ? `Номер ${phone} к вам уже привязан` : `Номер ${phone} успешно привязан`,
            type: 'success',
          };
        }
        return true;
      }
    } catch (error) {
      if(id !== requestId) return false;
      const response = error instanceof FetchError ? error : undefined;
      switch(response?.status) {
        case 401:
          return false;
        case 422:
          if(response.data?.errors) {
            setErrors(response.data.errors);
            return false;
          }
          break;
        case 409:
          clientMsg.value = { text: `На номер ${phone} зарегистрировано агентство или агент`, type: 'error' };
          return false;
        case 423:
          clientMsg.value = { text: `Клиент с номером ${phone} занят другим агентом`, type: 'error' };
          return false;
      }

      notify.create({ type: 'error', message: response?.data?.reason || response?.data?.message || 'Произошла ошибка на сервере' });
      return false;
    }

    if(id === requestId) notify.create({ type: 'error', message: 'Произошла ошибка на сервере' });
    return false;
  }

  return { form, clientMsg, check, reset };
}
