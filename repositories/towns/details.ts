import type { AdvantageOne } from '@/types/estate/advantages';
import type { EstateCard } from '@/types/estate/estate-card';
import type { ResponseSimple } from '@/types/response';

export default function(appFetch: typeof $fetch) {
  return {
    show(identifier: string | number) {
      return appFetch<ResponseSimple<EstateCard>>(`lobby/estate/towns/${encodeURIComponent(identifier)}`);
    },
    advantages(id: number) {
      return appFetch<ResponseSimple<AdvantageOne[]>>(`lobby/estate/towns/${id}/advantages`);
    },
  };
}
