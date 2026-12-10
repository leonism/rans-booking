<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useData, useRoute, withBase } from 'vitepress';

const { page, theme, frontmatter } = useData();
const route = useRoute();

function syncMobileBreadcrumb() {
  if (typeof window === 'undefined') return;
  const nav = document.querySelector('.VPLocalNav .container');
  if (!nav) return;
  let slot = nav.querySelector('.rans-mobile-breadcrumb');
  if (!slot) {
    slot = document.createElement('div');
    slot.className = 'rans-mobile-breadcrumb';
    const menu = nav.querySelector('.menu');
    if (menu && menu.parentNode) menu.parentNode.insertBefore(slot, menu.nextSibling);
    else nav.appendChild(slot);
  }
  const source = document.querySelector('.rans-doc-top .rans-breadcrumb__list');
  slot.innerHTML = source ? `<nav aria-label="Breadcrumb"><ol class="rans-breadcrumb__list">${source.innerHTML}</ol></nav>` : '';
}

onMounted(() => {
  syncMobileBreadcrumb();
  watch(() => route.path, () => setTimeout(syncMobileBreadcrumb, 50));
});

const show = computed(() => frontmatter.value.layout !== 'home' && !!page.value.relativePath && page.value.relativePath !== 'index.md');
const title = computed(() => (frontmatter.value.title as string) || page.value.title || 'Dokumentasi');

const crumbs = computed(() => {
  if (!show.value) return [];
  const rel = page.value.relativePath?.replace(/\.md$/, '') || '';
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
  const out = [{ text: 'Home', link: withBase('/'), icon: 'home' }];
  if (section) out.push({ text: section, link: '', icon: '' });
  out.push({ text: pageTitle, link: '', icon: '' });
  return out;
});

const updated = computed(() => {
  const ts = page.value.lastUpdated;
  if (!ts) return '';
  const d = new Date(ts);
  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(d);
  const label = theme.value.lastUpdated?.text || 'Terakhir diperbarui';
  return `${label}: ${formatted}`;
});
</script>

<template>
  <div v-if="show" class="rans-doc-top">
    <h1 class="rans-doc-title">{{ title }}</h1>
    <div class="rans-doc-top__row">
      <nav v-if="crumbs.length" class="rans-breadcrumb" aria-label="Breadcrumb">
        <ol class="rans-breadcrumb__list">
          <li v-for="(item, i) in crumbs" :key="i" class="rans-breadcrumb__item">
            <a v-if="item.link && i < crumbs.length - 1" :href="item.link" class="rans-breadcrumb__link" :aria-label="item.icon === 'home' ? 'Beranda' : undefined">
              <svg v-if="item.icon === 'home'" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              <span v-else>{{ item.text }}</span>
            </a>
            <span v-else class="rans-breadcrumb__current" :aria-current="i === crumbs.length - 1 ? 'page' : undefined">{{ item.text }}</span>
            <span v-if="i < crumbs.length - 1" class="rans-breadcrumb__sep" aria-hidden="true">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </span>
          </li>
        </ol>
      </nav>
    </div>
  </div>
</template>
