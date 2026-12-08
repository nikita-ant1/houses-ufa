<template>
  <ReadmoreList :articles="store.articles ?? null" :loading="store.loading" />
</template>

<script setup lang="ts">
  import ReadmoreList from './components/ReadmoreList.vue';
  import { useArticlesReadMore } from './store';

  const props = defineProps<{ articleId: string }>();

  const store = useArticlesReadMore();

  useAsyncData(async () => {
    store.setArticle(props.articleId);
    await store.show();
    return true;
  });
</script>
