import { resolveEstateIdentifier } from '@/seo/legacy-estate-ids';
import type { EstateIdentity } from '@/types/estate/estate-identity';
import type { ResponseSimple } from '@/types/response';
import { getEstatePath, type EstateType } from '@/utils/estate-paths';

export function useEstateDetails<T extends EstateIdentity>(
  type: EstateType,
  show: (identifier: string | number) => Promise<ResponseSimple<T>>,
) {
  const route = useRoute<'complexes-id' | 'cottage-settlements-id' | 'progress-towns-id' | 'progress-complexes-id'>();
  const router = useRouter();
  const path = route.path;
  const identifier = resolveEstateIdentifier(type, route.params.id as string);

  const request = useAsyncData(`${type}:details:${identifier}`, async () => {
    const { data } = await show(identifier).catch(error => {
      throw createError(error);
    });
    if (!data) throw createError({ statusCode: 404 });
    return data;
  });

  function isCurrent() {
    return router.currentRoute.value.path === path;
  }

  async function redirect(estate: T) {
    const canonicalPath = getEstatePath(type, estate);
    if (path === canonicalPath) return false;

    const { query, hash } = router.currentRoute.value;
    await navigateTo({ path: canonicalPath, query, hash }, { redirectCode: 301, replace: true });
    return true;
  }

  return { request, isCurrent, redirect };
}
