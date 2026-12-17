<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

const { page, frontmatter, theme, lang } = useData();
const text = computed(() => {
  if (frontmatter.value.layout === 'home') return '';
  const ts = page.value.lastUpdated;
  if (!ts) return '';
  const d = new Date(ts);
  const isId = (lang.value || '').startsWith('id');
  const formatted = new Intl.DateTimeFormat(isId ? 'id-ID' : 'en-US', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(d);
  const label = theme.value.lastUpdated?.text || (isId ? 'Terakhir diperbarui' : 'Last updated');
  return `${label}: ${formatted}`;
});
</script>

<template>
  <p v-if="text" class="rans-doc-meta rans-doc-meta--bottom">
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
    <span>{{ text }}</span>
  </p>
</template>
