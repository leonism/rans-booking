<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, withBase } from 'vitepress';

const route = useRoute();

const links = computed(() => {
  const base = withBase('/').replace(/\/$/, '');
  const raw = route.path;
  const path = base && (raw === base || raw.startsWith(`${base}/`)) ? raw.slice(base.length) || '/' : raw;
  const clean = path.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const isId = clean === '/id' || clean.startsWith('/id/');
  const en = isId ? (clean.replace(/^\/id/, '') || '/') : clean;
  const id = isId ? clean : (en === '/' ? '/id/' : `/id${en}`);
  const basePath = en.replace(/\/$/, '') || '/';
  const pair = (basePath === '/MANUAL-en' || basePath === '/MANUAL-id')
    ? { en: '/MANUAL-en', id: '/id/MANUAL-id' }
    : { en: en === '/' ? '/' : en, id: id === '/id' ? '/id/' : id };
  return {
    isId,
    en: withBase(pair.en),
    id: withBase(pair.id),
  };
});
</script>

<template>
  <div class="rans-mobile-lang" role="tablist" aria-label="Language">
    <a
      :href="links.en"
      class="rans-mobile-lang__tab"
      :class="{ 'is-active': !links.isId }"
      :aria-current="!links.isId ? 'page' : undefined"
      role="tab"
      :aria-selected="!links.isId"
    >EN</a>
    <a
      :href="links.id"
      class="rans-mobile-lang__tab"
      :class="{ 'is-active': links.isId }"
      :aria-current="links.isId ? 'page' : undefined"
      role="tab"
      :aria-selected="links.isId"
    >ID</a>
  </div>
</template>
