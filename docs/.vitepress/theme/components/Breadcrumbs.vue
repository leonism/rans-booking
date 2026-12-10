<script setup lang="ts">
import { computed } from 'vue';
import { useData, useRoute, withBase } from 'vitepress';

const { page, theme, frontmatter } = useData();
const route = useRoute();

const items = computed(() => {
  if (frontmatter.value.layout === 'home') return [];
  const rel = page.value.relativePath?.replace(/\.md$/, '') || '';
  if (!rel || rel === 'index') return [];

  const sidebars = (theme.value.sidebar || []) as Array<{ text: string; items?: Array<{ text: string; link: string }> }>;
  let section = '';
  let pageTitle = page.value.title || rel;
  for (const group of sidebars) {
    for (const item of group.items || []) {
      const link = item.link?.replace(/^\//, '');
      if (link && rel.toLowerCase() === link.toLowerCase()) {
        section = group.text;
        pageTitle = item.text || pageTitle;
      }
    }
  }

  const crumbs = [{ text: 'Home', link: withBase('/'), icon: 'home' }];
  if (section) crumbs.push({ text: section, link: undefined as any, icon: '' });
  crumbs.push({ text: pageTitle, link: undefined as any, icon: '' });
  return crumbs;
});
</script>

<template>
  <nav v-if="items.length" class="rans-breadcrumb" aria-label="Breadcrumb">
    <ol class="rans-breadcrumb__list">
      <li v-for="(item, i) in items" :key="i" class="rans-breadcrumb__item">
        <a v-if="item.link && i < items.length - 1" :href="item.link" class="rans-breadcrumb__link" :aria-label="item.icon === 'home' ? 'Beranda' : undefined">
          <svg v-if="item.icon === 'home'" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          <span v-else>{{ item.text }}</span>
        </a>
        <span v-else class="rans-breadcrumb__current" :aria-current="i === items.length - 1 ? 'page' : undefined">{{ item.text }}</span>
        <span v-if="i < items.length - 1" class="rans-breadcrumb__sep" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </span>
      </li>
    </ol>
  </nav>
</template>
