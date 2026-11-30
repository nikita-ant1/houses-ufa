<template>
  <PersonalData
    v-if="profile.profileData || profile.loadingProfile"
    :data="profile.profileData?.data"
    :loading="profile.loadingProfile"
    @edit-agency="agencyChangeOpen = true"
  >
    <template #rank>
      <RankMonth type="b2t" />
    </template>
  </PersonalData>
  <div v-else-if="profile.profileError" class="page-card tw-grid tw-justify-items-start tw-gap-4">
    <p role="alert">Не удалось загрузить профиль.</p>
    <BaseButton theme="gray" @click="profile.showProfile()">Повторить</BaseButton>
  </div>
  <AgencyChangeModal
    v-if="profile.profileData"
    v-model="agencyChangeOpen"
    :current-agency-id="profile.profileData.data.agency.id"
    @profile-updated="updateProfile"
  />
</template>

<script setup lang="ts">
  import AgencyChangeModal from './components/AgencyChangeModal.vue';
  import PersonalData from './components/PersonalData.vue';
  import RankMonth from '@/lk-modules/rank-month/index.vue';
  import type { AgentProfile } from '@/repositories/lk/b2t/profile';
  import { useClientProfile } from './store';

  const emit = defineEmits<{
    (event: 'agency-change'): void,
  }>();

  const profile = useClientProfile();
  const agencyChangeOpen = ref(false);

  profile.showProfile();

  function updateProfile(data: AgentProfile) {
    const previousAgencyId = profile.profileData?.data.agency.id;
    profile.setProfile(data);
    if(data.agency.id !== previousAgencyId) emit('agency-change');
  }
</script>
