import createMotivationStrategies from '@/repositories/lk/b2t/motivation-stratagems';
import createProfile from '@/repositories/lk/b2t/profile';
import createShoppers from '@/repositories/lk/shoppers';


export default function(appFetch: typeof $fetch) {
  const motivationStrategies = createMotivationStrategies(appFetch);
  const profile = createProfile(appFetch);
  const shoppers = createShoppers(appFetch, 'b2t');

  return {
    motivationStrategies,
    profile,
    shoppers,
  }
}
