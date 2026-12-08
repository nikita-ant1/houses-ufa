import { useAuthStore } from '@/stores/auth';

export default defineNuxtRouteMiddleware((to) => {
  const authStore = useAuthStore();
  if (authStore.userType === null) {
    authStore.failedRoutePath = to.fullPath;
    const nuxtApp = useNuxtApp();
    if (nuxtApp.isHydrating) {
      // The public layout hosts the sign-in modal. Open it after the initial redirect.
      nuxtApp.hooks.hookOnce('app:mounted', () => { authStore.openPopup = true; });
      return navigateTo('/', { replace: true });
    }
    authStore.openPopup = true;
    return abortNavigation();
  }
  if (to.meta.userType && to.meta.userType !== authStore.userType) {
    return navigateTo(`/lk/${authStore.userType}`);
  }
});
