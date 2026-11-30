<template>
  <BaseSkeleton v-if="pending" class="tw-w-full tw-h-[300px] tw-rounded-2xl" />
  <EmptyList v-else-if="clients.length === 0" :objects-route="`/lk/${role}/objects`" @check:client="checkModal = true" />
  <div v-else class="client-section">
    <div class="client-section__grid">
      <h1 class="client-section__title">Клиенты</h1>
      <div class="client-section__space"></div>
      <BaseButton theme="gray" @click="checkModal = true">
        Проверить клиента
      </BaseButton>
    </div>
    <ClientTable :items="clients" />
  </div>
  <CheckClient v-model:showed="checkModal" :role="role" finish-action="close" @success="refresh()" />
</template>

<script setup lang="ts">
  import type { ShopperRole } from '@/repositories/lk/shoppers';
  import ClientTable from './components/ClientTable.vue';
  import EmptyList from './components/EmptyList.vue';
  import CheckClient from '../check-client/index.vue';

  const props = defineProps<{ role: ShopperRole }>();
  const shoppers = useNuxtApp().$api[props.role].shoppers;

  const checkModal = ref(false);
  const response = await useAsyncData(`${props.role}-shoppers`, unpackData(shoppers.list));
  const clients = useDataOrFail(response);
  const { pending, refresh } = response;
</script>

<style scoped lang="scss">
  .client-section {
    padding: 40px;
    border-radius: 16px;
    @apply tw-bg-white;

    @include md {
      padding: 24px;
    }

    @include sm {
      padding: 16px;
    }

    &__title {
      font-size: 32px;
      line-height: 1.25;
      @apply tw-text-text00;

      @include sm {
        font-size: 24px;
        line-height: 1.3;
        width: 100%;
      }
    }

    &__space {
      flex-grow: 1;

      @include sm {
        display: none;
      }
    }

    &__grid {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      margin-bottom: 32px;

      @include sm {
        margin-bottom: 24px;
      }
    }
  }
</style>
