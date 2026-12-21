<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { useRoute, withBase } from 'vitepress';

const route = useRoute();

function stripBase(path: string): string {
  const base = withBase('/').replace(/\/$/, '');
  return base && (path === base || path.startsWith(`${base}/`)) ? path.slice(base.length) || '/' : path;
}

function counterpart(path: string): { en: string; id: string } {
  // path like /, /USERGUIDE, /id/, /id/USERGUIDE, /concepts/foo
  const clean = stripBase(path).replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const isId = clean === '/id' || clean.startsWith('/id/');
  const en = isId ? (clean.replace(/^\/id/, '') || '/') : clean;
  const id = isId ? clean : (en === '/' ? '/id/' : `/id${en}`);
  const base = en.replace(/\/$/, '') || '/';
  if (base === '/MANUAL-en' || base === '/MANUAL-id') {
    return { en: '/MANUAL-en', id: '/id/MANUAL-id' };
  }
  return { en: en === '/' ? '/' : en, id: id === '/id' ? '/id/' : id };
}

function patch() {
  if (typeof document === 'undefined') return;
  const { en, id } = counterpart(route.path);
  const enHref = withBase(en);
  const idHref = withBase(id);
  const clean = stripBase(route.path).replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const isId = clean === '/id' || clean.startsWith('/id/');

  document.querySelectorAll<HTMLAnchorElement>('.VPNavBarTranslations .VPMenuLink > a, .VPNavBarTranslations a.VPLink, .VPNavScreenTranslations a').forEach((a) => {
    const text = (a.textContent || '').trim().toLowerCase();
    const isEn = text.includes('english');
    const isIdLink = text.includes('bahasa') || text.includes('indonesia');
    if (isEn) a.setAttribute('href', enHref);
    else if (isIdLink) a.setAttribute('href', idHref);
    if (isEn || isIdLink) {
      const active = (isId && isIdLink) || (!isId && isEn);
      a.classList.toggle('rans-lang-active', active);
      a.setAttribute('aria-current', active ? 'true' : 'false');
    }
  });
}

onMounted(() => {
  patch();
  setTimeout(patch, 80);
  setTimeout(patch, 300);
});
watch(() => route.path, () => {
  setTimeout(patch, 40);
  setTimeout(patch, 200);
});
</script>

<template></template>
