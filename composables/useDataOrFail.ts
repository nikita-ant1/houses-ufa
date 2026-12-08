import type { NuxtError } from '#app';

export default function<T>(result: { data: Ref<T>, error: Ref<NuxtError | undefined | null> }) {
  function throwIfFailed(error: NuxtError | undefined | null) {
    if (error) {
      throw createError({
        cause: error,
        statusCode: error.statusCode,
        statusMessage: error.statusMessage,
        message: error.message,
        data: error.data,
        fatal: true,
      });
    }
  }

  throwIfFailed(result.error.value);
  watch(result.error, throwIfFailed);
  return result.data as Ref<NonNullable<T>>;
}
