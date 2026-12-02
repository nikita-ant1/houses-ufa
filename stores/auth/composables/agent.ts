export function useAgent() {
  const form = reactive({
    agency_id: undefined as number | undefined,
    full_name: '',
  });

  return {
    form,
  }
};
