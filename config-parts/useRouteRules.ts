import articles from '../seo/301/articles';
import promotions from '../seo/301/promotions';

export default function() {
  return {
    '/favorites': { ssr: false },
    '/lk/**': { ssr: false },
    '/debug/**': { ssr: false },
    ...articles,
    ...promotions,
  };
}
