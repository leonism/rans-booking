<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useData } from 'vitepress';

const KEY = 'rans-docs-toc';
const open = ref(true);
const { page, frontmatter, lang } = useData();
const isId = computed(() => (lang.value || '').startsWith('id'));

const hasOutline = computed(() => {
  if (frontmatter.value.layout === 'home') return false;
  if (frontmatter.value.outline === false) return false;
  const headers = page.value.headers || [];
  return headers.length > 0;
});

function apply(value: boolean) {
  open.value = value;
  document.documentElement.classList.toggle('rans-toc-hidden', !value);
  try {
    localStorage.setItem(KEY, value ? 'on' : 'off');
  } catch {}
}

onMounted(() => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'off') apply(false);
  } catch {}
});
</script>

<template>
  <div v-if="hasOutline" class="rans-toc-toggle">
    <button
      type="button"
      class="rans-toc-toggle__btn"
      :aria-pressed="open"
      :aria-label="open ? (isId ? 'Sembunyikan daftar isi' : 'Hide table of contents') : (isId ? 'Tampilkan daftar isi' : 'Show table of contents')"
      @click="apply(!open)"
    >
      <span class="rans-toc-toggle__icon" aria-hidden="true">
        <svg v-if="open" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="14" y1="12" y2="12"/><line x1="4" x2="18" y1="18" y2="18"/></svg>
      </span>
      <span>{{ open ? (isId ? 'Sembunyikan daftar isi' : 'Hide table of contents') : (isId ? 'Tampilkan daftar isi' : 'Show table of contents') }}</span>
    </button>
  </div>
</template>
