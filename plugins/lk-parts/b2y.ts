import createShoppers from '@/repositories/lk/shoppers';

export default function(appFetch: typeof $fetch) {
  return {
    shoppers: createShoppers(appFetch, 'b2y'),
  };
}
