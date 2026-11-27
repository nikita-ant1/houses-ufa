import { defineStore } from 'pinia';
import { useFlats } from './composables/use-flats';
import { useParams } from './composables/use-params';
import { useFilterParams } from '../filter-params';

const useFlatsFilter = defineStore('b2tBindObjectFlatsFilter', () => {
  const globalParams = useFilterParams();
  const { params, clearParams, queryParams, init } = useParams(globalParams.params);
  const { flats, loading, loadingNext, pagination, show, next } = useFlats(queryParams);

  return {
    params,
    data: flats,
    pagination,
    loading,
    loadingNext,
    show,
    next,
    init,
    clearParams,
  }
});

export { useFlatsFilter };
