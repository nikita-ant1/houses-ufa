import { defineStore } from 'pinia';
import type { AgentProfile, AgencyItem } from '@/repositories/lk/b2t/profile';

export const useClientProfile = defineStore('b2tClientProfile', () => {
  const api = useNuxtApp().$api.b2t.profile;

  const {
    data: profileData,
    pending: loadingProfile,
    error: profileError,
    execute: showProfile,
  } = useAsyncData('b2t-agent-profile', api.show, {
    immediate: false,
  });

  function setProfile(data: AgentProfile) {
    profileData.value = { data };
  }

  return {
    profileData,
    loadingProfile,
    profileError,
    showProfile,
    setProfile,
  }
});

export interface ProfileResponse {
  data: ProfileData;
}

export type ProfileData = AgentProfile;

export type Agency = AgencyItem;
