<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';

const { page, frontmatter, theme } = useData();

const text = computed(() => {
  if (frontmatter.value.layout === 'home') return '';
  const ts = page.value.lastUpdated;
  if (!ts) return '';
  const d = new Date(ts);
  const formatted = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d);
  const label = theme.value.lastUpdated?.text || 'Terakhir diperbarui';
  return `${label}: ${formatted}`;
});
</script>

<template>
  <p v-if="text" class="rans-doc-meta">{{ text }}</p>
</template>
