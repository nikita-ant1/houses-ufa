import type { ResponseSimple } from '@/types/response';

/**
 * Профиль агента и смена агентства.
 * headers передаём всегда: $appFetch подставляет Authorization только в существующий объект headers.
 */
export default function(appFetch: typeof $fetch) {
  return {
    show() {
      return appFetch<ResponseSimple<AgentProfile>>('b2t/profile', {
        headers: { Accept: 'application/json' },
      });
    },

    agencies() {
      return appFetch<ResponseSimple<AgencyItem[]>>('b2t/agencies', {
        headers: { Accept: 'application/json' },
      });
    },

    changeAgency(body: ChangeAgencyBody) {
      return appFetch<ResponseSimple<AgentProfile>>('b2t/profile/agency', {
        method: 'PUT',
        headers: { Accept: 'application/json' },
        body,
      });
    },

    agencyHistory() {
      return appFetch<ResponseSimple<AgencyHistoryItem[]>>('b2t/profile/agency-history', {
        headers: { Accept: 'application/json' },
      });
    },
  };
}

export interface AgencyItem {
  id: number,
  legal_name: string,
}

export interface AgentProfile {
  birthday: string | null,
  cellphone: string,
  email: string,
  full_name: string,
  agency: AgencyItem,
}

export interface ChangeAgencyBody {
  agency_id: number,
  /** id текущего агентства из последнего загруженного профиля, защита от гонок (409) */
  expected_agency_id: number,
}

export type AgencyHistorySource = 'agent' | 'admin' | 'registration' | 'migration_baseline';

export interface AgencyHistoryItem {
  id: number,
  agency: AgencyItem,
  started_at: string,
  ended_at: string | null,
  is_current: boolean,
  source: AgencyHistorySource,
}
