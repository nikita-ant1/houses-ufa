import articles from '../seo/301/articles.ts';
import promotions from '../seo/301/promotions.ts';

export default function() {
  return {
    '/favorites': { ssr: false },
    '/lk/**': { ssr: false },
    '/debug/**': { ssr: false },
    ...articles,
    ...promotions,
  };
}
