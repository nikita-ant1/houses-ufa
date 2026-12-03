<template>
  <Header :date="date" :title="title" :likes="likes" :loading="loading" />
  <Content :loading="loading" :body="body" :img="img" :sourceUrl="sourceUrl" />
</template>

<script setup lang="ts">
  import Header from './components/Header.vue';
  import Content from './components/Content.vue';
  import { useArticleCard } from './store';
  import { getApiSeo } from '@/seo/utils';

  const props = defineProps<{
    articleId: string
  }>();

  const articleCard = useArticleCard();
  const article = computed(() => {
    const response = articleCard.article;
    const data = response?.data;
    if (data?.slug === props.articleId || String(data?.id) === props.articleId) return response;
    return null;
  });
  const loading = computed(() => articleCard.loading);
  const title = computed(() => article.value?.data.title ?? null);
  const date = computed(() => article.value?.data.published_at ?? null);
  const img = computed(() => article.value?.data.image ?? null);
  const body = computed(() => article.value?.data.body ?? null);
  const sourceUrl = computed(() => article.value?.data.source_url ?? null);
  const likes = computed(() => article.value?.data.likes_count ?? null);

  await useLazyAsyncData(`article-card:${props.articleId}`, () => {
    articleCard.setArticleId(props.articleId);
    return articleCard.show();
  });

  usePageSeo(() => getApiSeo(article.value?.data.seo), {
    breadcrumbs: [{ label: 'Главная', to: '/' }, { label: 'Пресс-центр', to: '/articles' }],
    schema: (schema) => article.value ? schema.article(article.value.data) : null,
  });
</script>
