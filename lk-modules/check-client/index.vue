<template>
  <BaseModal v-model="showed" v-slot="{ hide }">
    <BaseModalCard>
      <div class="check-client-header">
        <div class="check-client-header__text">
          <p class="check-client-header__title">Проверить клиента</p>
          <p class="check-client-header__subtitle">
            Введите номер телефона потенциального<br>клиента для проверки его в базе
          </p>
        </div>
        <BtnsActionsBase class="check-client-header__hide" icon="close" @click="hide" />
      </div>
      <div>
        <template v-if="type === 'estate'">
          <BaseSkeleton v-if="loadingTown" class="tw-h-[100px] tw-rounded-2xl tw-w-full" />
          <TownItem
            v-else-if="townItem"
            :town="townItem"
          />
        </template>
        <template v-else-if="type === 'flat'">
          <BaseSkeleton v-if="loadingFlat" class="tw-h-[100px] tw-rounded-2xl tw-w-full" />
          <FlatItem
            v-else-if="flatItem"
            :flat="flatItem"
          />
        </template>
        <Form class="check-client-form" v-slot="{ isSubmitting }" @submit="onSubmit">
          <div class="check-client-form__client-data">
            <div class="check-client-form__client-one">
              <p class="check-client-form__title">Клиент 1</p>
              <div class="check-client-form__inputs">
                <BaseInput
                  class="check-client-form__input"
                  rules="required"
                  label="Телефон"
                  name="consumer_phone"
                  maska="+7 (###) ### ## ##"
                  placeholder="+7 (999) 999 99-99"
                  v-model="form.consumer_phone"
                />
                <BaseInput
                  class="check-client-form__input"
                  rules="required"
                  label="ФИО"
                  name="consumer_full_name"
                  placeholder="Иванов Иван Иванович"
                  v-model="form.consumer_full_name"
                />
              </div>
            </div>
            <div class="check-client-form__client-one">
              <p class="check-client-form__title">Клиент 2</p>
              <div class="check-client-form__inputs">
                <BaseInput
                  class="check-client-form__input"
                  label="Телефон"
                  name="backup_phone"
                  maska="+7 (###) ### ## ##"
                  placeholder="+7 (999) 999 99-99"
                  v-model="form.backup_phone"
                />
                <BaseInput
                  class="check-client-form__input"
                  label="ФИО"
                  name="backup_full_name"
                  placeholder="Иванов Иван Иванович"
                  v-model="form.backup_full_name"
                />
              </div>
            </div>
          </div>
          <BaseSelect
            class="check-client-form__rel"
            rules="required"
            label="Связь между телефоном 1 и 2"
            name="relationship_type"
            v-bind="selectProps(relOptions)"
            :model-value="currentRel"
            @update:model-value="updateRel"
          />
          <BaseSelect
            class="check-client-form__rel"
            rules="required"
            label="Тип предпочтений клиента"
            name="favor_type"
            v-bind="selectProps(favorTypeOptions)"
            :model-value="currentFavorType"
            @update:model-value="updateFavorType"
          />
          <BaseSelect
            class="check-client-form__rel"
            label="Встреча в офисе продаж"
            name="chosen_meeting_date_option"
            v-bind="selectPropsSimple(officeVisitTimeOptions)"
            v-model="form.chosen_meeting_date_option"
          />
          <BaseInput
            class="check-client-form__comment-input"
            label="Комментарий"
            name="comment"
            placeholder="Текст комментария"
            v-model="form.comment"
          />
          <BaseCheckbox
            class="check-client-form__rel"
            v-model="form.manager_communication_consent"
            name="manager_communication_consent"
            :unchecked-value="false"
            :checked-value="true"
            label="Клиент даёт согласие на общение с менеджером отдела продаж?"
          />
          <p
            v-if="clientMsg.text"
            class="check-client-form__msg"
            :class="{
              'check-client-form__msg--error': clientMsg.type === 'error',
              'check-client-form__msg--success': clientMsg.type === 'success',
            }"
          >
            {{ clientMsg.text }}
          </p>
          <template v-if="clientMsg.type === 'success'">
            <BaseButton v-if="finishAction === 'to-clients'" class="check-client-form__btn" :to="`/lk/${role}/clients`">
              Перейти в клиенты
            </BaseButton>
            <BaseButton v-else-if="finishAction === 'close'" class="check-client-form__btn" @click="hide">
              Завершить
            </BaseButton>
          </template>
          <BaseButton v-else class="check-client-form__btn" type="submit" :disabled="isSubmitting">
            Проверить клиента
          </BaseButton>
        </Form>
      </div>
    </BaseModalCard>
  </BaseModal>
</template>

<script setup lang="ts">
  import { Form, type SubmissionHandler } from 'vee-validate';
  import { useCheckClient } from './composables/useCheckClient';
  import type { CheckClientBody, ShopperRole } from '@/repositories/lk/shoppers';
  import type { Flat } from '@/types/estate/flat';
  import type { Town } from '@/types/estate/town';
  import FlatItem from './components/FlatItem.vue';
  import TownItem from './components/TownItem.vue';

  const props = defineProps<{
    role: ShopperRole,
    id?: number,
    type?: NonNullable<CheckClientBody['object_type']>,
    finishAction?: 'to-clients' | 'close',
  }>();

  const showed = defineModel<boolean>('showed', { required: true });
  const { form, clientMsg, check, reset } = useCheckClient(props.role);

  const emit = defineEmits<{
    (event: 'success'): void,
  }>();

  const relOptions = [
    { value: 'sibling', label: 'брат/сестра - брат/сестра' } as const,
    { value: 'child', label: 'отец/мать - сын/дочь' } as const,
    { value: 'daughter-in-law', label: 'свёрк/свекровь - сноха' } as const,
    { value: 'spouse', label: 'супруг/супруга - супруг/супруга' } as const,
    { value: 'nephew', label: 'дядя/тётя - племянник/племянница' } as const,
    { value: 'son-in-law', label: 'тесть/тёща - зять' } as const,
    { value: 'grandchild', label: 'дедушка/бабушка - внук/внучка' } as const,
  ];

  const favorTypeOptions = [
    { value: '1', label: 'МКД в городе' } as const,
    { value: '2', label: 'МКД в пригороде' } as const,
    { value: '3', label: 'Коттедж/таунхаус' } as const,
  ];

  const officeVisitTimeOptions = [
    'сегодня',
    'в течение недели',
    'не определился',
  ];

  const currentRel = computed(() => {
    return relOptions.find(rel => form.relationship_type === rel.value) ?? null;
  });

  function updateRel(value: typeof relOptions[number]) {
    form.relationship_type = value.value;
  }

  const currentFavorType = computed(() => {
    return favorTypeOptions.find(type => form.favor_type === type.value) ?? null;
  });

  function updateFavorType(value: typeof favorTypeOptions[number]) {
    form.favor_type = value.value;
  }

  function selectProps<T extends { label: string, value: string }>(options: T[]) {
    return {
      'drop-down-props': {
        getLabel: (opt: T) => opt.label,
        isActive: (opt: T, v: T | null) => opt.value === v?.value,
        options,
      },
      'display-props': {
        getLabel: (v: T | null) => v?.label || 'не выбрано',
      }
    };
  }

  function selectPropsSimple<T extends string>(options: T[]) {
    return {
      'drop-down-props': {
        getLabel: (opt: T) => opt,
        isActive: (opt: T, v: T | null) => opt === v,
        options,
      },
      'display-props': {
        getLabel: (v: T | null) => v || 'не выбрано',
      }
    };
  }

  const body = computed(() => {
    return { ids: [ props.id ] };
  })

  const { data: flatResponse, pending: loadingFlat, execute: showFlats } = useDataFetch<{ data: Flat[] }>(
    'favorites/flats/resolve-ids',
    { method: 'POST', body, immediate: false, watch: false }
  );

  const { data: townResponse, pending: loadingTown, execute: showTowns } = useDataFetch<{ data: Town[] }>(
    'favorites/estates/resolve-ids',
    { method: 'POST', body, immediate: false, watch: false }
  );

  const townItem = computed(() => townResponse.value?.data[0]);
  const flatItem = computed(() => flatResponse.value?.data[0]);

  const onSubmit: SubmissionHandler = async (_, { setErrors }) => {
    const success = await check({ object_id: props.id ?? null, object_type: props.type ?? null }, setErrors);
    if(success) emit('success');
  };

  watch([
    () => props.id,
    () => props.type,
  ], () => {
    if(props.type && props.id) {
      if(props.type === 'estate') showTowns();
      else showFlats();
    }
  }, { immediate: true });

  watch(showed, (val) => {
    if(!val) {
      reset();
    }
  });

  onUnmounted(reset);
</script>

<style scoped lang="scss">
  .check-client-header {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 32px;

    @include sm {
      margin-bottom: 24px;
    }

    &__title {
      font-size: 32px;
      line-height: 1.25;
      margin-bottom: 8px;

      @include sm {
        @apply tw-text-2xl;
      }
    }

    &__hide {
      flex-shrink: 0;
    }

    &__subtitle {
      @apply tw-text-text02 tw-text-base;
    }
  }

  .check-client-form {
    margin-top: 32px;

    @include sm {
      margin-top: 16px;
    }

    &__title {
      margin-bottom: 16px;
      @apply tw-text-text00 tw-text-lg;
    }

    &__client-data {
      border-radius: 8px;
      @apply tw-border tw-border-solid tw-border-base01;
    }

    &__client-one {
      padding: 16px;

      @include sm {
        padding: 0px;
      }

      & + & {
        @apply tw-border-t tw-border-solid tw-border-base01;
      }
    }

    &__btn {
      margin-top: 32px;
      width: 100%;
    }

    &__rel {
      margin-top: 20px;
    }

    &__inputs {
      display: flex;
      flex-wrap: wrap;
      margin: -10px;
    }

    &__input {
      margin: 10px;
      width: calc(50% - 20px);

      @include sm {
        width: calc(100% - 20px);
      }
    }

    &__comment-input {
      width: 100%;
      margin-top: 20px;
    }

    &__msg {
      margin-top: 12px;
      @apply tw-text-xs;

      &--error {
        @apply tw-text-error;
      }

      &--success {
        @apply tw-text-primary;
      }
    }
  }
</style>
