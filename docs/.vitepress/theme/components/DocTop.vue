<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useData, useRoute, withBase } from 'vitepress';

const { page, theme, frontmatter, lang } = useData();
const isId = computed(() => (lang.value || '').startsWith('id'));
const route = useRoute();
const menuOpen = ref(false);
const copied = ref(false);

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

function closeMenu(e?: MouseEvent) {
  const target = e?.target as HTMLElement | null;
  if (target?.closest('.rans-page-actions')) return;
  menuOpen.value = false;
}

onMounted(() => {
  syncMobileBreadcrumb();
  watch(() => route.path, () => {
    menuOpen.value = false;
    copied.value = false;
    setTimeout(syncMobileBreadcrumb, 50);
  });
  document.addEventListener('click', closeMenu);
});

const show = computed(() => frontmatter.value.layout !== 'home' && !!page.value.relativePath && page.value.relativePath !== 'index.md');
const title = computed(() => (frontmatter.value.title as string) || page.value.title || (isId.value ? 'Dokumentasi' : 'Documentation'));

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
  const out = [{ text: isId.value ? 'Beranda' : 'Home', link: withBase(isId.value ? '/id/' : '/'), icon: 'home' }];
  if (section) out.push({ text: section, link: '', icon: '' });
  out.push({ text: pageTitle, link: '', icon: '' });
  return out;
});

const updated = computed(() => {
  const ts = page.value.lastUpdated;
  if (!ts) return '';
  const d = new Date(ts);
  const formatted = new Intl.DateTimeFormat(isId.value ? 'id-ID' : 'en-US', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(d);
  const label = theme.value.lastUpdated?.text || (isId.value ? 'Terakhir diperbarui' : 'Last updated');
  return `${label}: ${formatted}`;
});

const rawUrl = computed(() => {
  const rel = page.value.relativePath || '';
  return `https://raw.githubusercontent.com/leonism/rans-booking/main/docs/${rel}`;
});

async function copyMarkdown() {
  try {
    const res = await fetch(rawUrl.value);
    if (!res.ok) throw new Error('fetch failed');
    const text = await res.text();
    await navigator.clipboard.writeText(text);
    copied.value = true;
    setTimeout(() => { copied.value = false; menuOpen.value = false; }, 900);
  } catch {
    // fallback: open raw so user can copy manually
    window.open(rawUrl.value, '_blank', 'noopener,noreferrer');
    menuOpen.value = false;
  }
}

function viewMarkdown() {
  window.open(rawUrl.value, '_blank', 'noopener,noreferrer');
  menuOpen.value = false;
}
</script>

<template>
  <div v-if="show" class="rans-doc-top">
    <h1 class="rans-doc-title">{{ title }}</h1>
    <div class="rans-doc-top__row">
      <nav v-if="crumbs.length" class="rans-breadcrumb" aria-label="Breadcrumb">
        <ol class="rans-breadcrumb__list">
          <li v-for="(item, i) in crumbs" :key="i" class="rans-breadcrumb__item">
            <a v-if="item.link && i < crumbs.length - 1" :href="item.link" class="rans-breadcrumb__link" :aria-label="item.icon === 'home' ? (isId ? 'Beranda' : 'Home') : undefined">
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

      <div class="rans-page-actions">
        <button
          type="button"
          class="rans-page-actions__trigger"
          aria-label="Page actions"
          :aria-expanded="menuOpen ? 'true' : 'false'"
          aria-haspopup="menu"
          @click.stop="menuOpen = !menuOpen"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="19" r="1.75"/>
          </svg>
        </button>

        <div v-if="menuOpen" class="rans-page-actions__menu" role="menu" aria-label="Page actions">
          <button type="button" class="rans-page-actions__item" role="menuitem" @click="copyMarkdown">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            <span>{{ copied ? 'Copied' : 'Copy as markdown' }}</span>
          </button>
          <button type="button" class="rans-page-actions__item" role="menuitem" @click="viewMarkdown">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>
            <span>View as markdown</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
