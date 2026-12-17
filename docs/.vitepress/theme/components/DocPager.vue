<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';

function safeBase(link: string) {
  if (!link) return link;
  if (/^https?:/.test(link)) return link;
  const out = withBase(link);
  return out.replace(/\/docs\/docs\//, '/docs/');
}

const { page, theme, lang } = useData();
const isId = computed(() => (lang.value || '').startsWith('id'));

function flatten(items: any[]): any[] {
  const out: any[] = [];
  for (const item of items || []) {
    if (item.items) out.push(...flatten(item.items));
    else if (item.link) out.push(item);
  }
  return out;
}

const pager = computed(() => {
  const sidebars = (theme.value.sidebar || []) as any[];
  const flat = flatten(sidebars);
  const rel = (page.value.relativePath || '').replace(/\.md$/, '').toLowerCase();
  const idx = flat.findIndex((i) => (i.link || '').replace(/^\//, '').toLowerCase() === rel);
  if (idx < 0) return null;
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx < flat.length - 1 ? flat[idx + 1] : null,
  };
});
</script>

<template>
  <nav v-if="pager && (pager.prev || pager.next)" class="ui-pager" :aria-label="isId ? 'Navigasi halaman' : 'Page navigation'">
    <a v-if="pager.prev" class="ui-pager__link ui-pager__link--prev" :href="safeBase(pager.prev.link)">
      <span class="ui-pager__kicker">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        {{ isId ? 'Sebelumnya' : 'Previous' }}
      </span>
      <span class="ui-pager__title">{{ pager.prev.text }}</span>
    </a>
    <span v-else class="ui-pager__spacer" />

    <a v-if="pager.next" class="ui-pager__link ui-pager__link--next" :href="safeBase(pager.next.link)">
      <span class="ui-pager__kicker">
        {{ isId ? 'Berikutnya' : 'Next' }}
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
      </span>
      <span class="ui-pager__title">{{ pager.next.text }}</span>
    </a>
  </nav>
</template>
