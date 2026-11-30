import createMotivationStrategies from '@/repositories/lk/b2t/motivation-stratagems';
import createProfile from '@/repositories/lk/b2t/profile';


export default function(appFetch: typeof $fetch) {
  const motivationStrategies = createMotivationStrategies(appFetch);
  const profile = createProfile(appFetch);

  return {
    motivationStrategies,
    profile,
  }
}
