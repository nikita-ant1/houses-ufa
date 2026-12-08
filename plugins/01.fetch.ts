import * as Tokens from '@/helpers/tokens';
import { useAuthStore } from '@/stores/auth';

export default defineNuxtPlugin({
  name: 'fetch',
  setup(nuxtApp) {
    const token = useCookie('token');

    const appFetch: typeof $fetch = $fetch.create({
      baseURL: useRuntimeConfig().public.rootApi,
      retry: false,
      onRequest({ options }) {
        if(token.value) {
          options.headers.set('Authorization', 'Bearer ' + token.value);
        }
      },
      onResponseError({ response }) {
        if(response.status === 401) {
          return nuxtApp.runWithContext(() => {
            const router = useRouter();
            const route = router.currentRoute.value;
            if(process.client && route.path === '/lk/b2t') {
              const auth = useAuthStore();
              if(auth.userType === null) return;

              Tokens.clear();
              auth.isAuth = false;
              auth.userType = null;
              return router.replace('/').then(() => {
                auth.failedRoutePath = route.fullPath;
                auth.selectRole = 'b2t';
                auth.type = 'signIn';
                auth.openPopup = true;
              });
            }

            Tokens.clear();
            navigateTo('/');
          });
        }
      },
    });

    return {
      provide: {
        appFetch,
      }
    };
  },
});
