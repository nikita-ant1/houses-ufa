import { defu } from 'defu';
import * as Tokens from '@/helpers/tokens';

export const useDataFetch = createUseFetch((options) => {
  const token = Tokens.get();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = 'Bearer ' + token.token;
  return defu(options, {
    baseURL: useRuntimeConfig().public.baseURL,
    headers,
  });
});
