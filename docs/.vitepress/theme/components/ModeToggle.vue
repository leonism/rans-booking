<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useData } from 'vitepress';

type Mode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'vitepress-theme-appearance';
const { isDark } = useData();

const open = ref(false);
const mode = ref<Mode>('system');
const root = ref<HTMLElement | null>(null);
const mounted = ref(false);

const options: { value: Mode; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const label = computed(() =>
  isDark.value ? 'Switch to light mode' : 'Switch to dark mode',
);

function readStoredMode(): Mode {
  if (typeof localStorage === 'undefined') return 'system';
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'dark' || stored === 'light' ? stored : 'system';
}

function applyMode(next: Mode) {
  mode.value = next;
  if (typeof document === 'undefined') return;

  if (next === 'system') {
    localStorage.setItem(STORAGE_KEY, 'auto');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', prefersDark);
    return;
  }

  isDark.value = next === 'dark';
}

// The custom theme control lives in the mobile top bar, outside VitePress' nav pane.
// Collapse an expanded pane before opening the appearance menu so the menu is unobstructed.
function toggleMenu() {
  const expandedMobileNav = document.querySelector<HTMLButtonElement>(
    '.VPNavBarHamburger[aria-expanded="true"]',
  );
  expandedMobileNav?.click();
  open.value = !open.value;
}

function choose(next: Mode) {
  applyMode(next);
  open.value = false;
}

function onDocumentClick(event: MouseEvent) {
  if (!open.value) return;
  if (root.value && !root.value.contains(event.target as Node)) open.value = false;
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false;
}

onMounted(() => {
  mounted.value = true;
  mode.value = readStoredMode();
  document.addEventListener('click', onDocumentClick);
  document.addEventListener('keydown', onKeydown);
  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  mql.addEventListener('change', () => {
    if (mode.value === 'system') applyMode('system');
  });
});

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick);
  document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div v-if="mounted" ref="root" class="rans-mode-toggle">
    <button
      type="button"
      class="rans-mode-toggle__btn"
      :aria-label="label"
      :title="label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="toggleMenu"
    >
      <span class="rans-mode-toggle__icons" aria-hidden="true">
        <svg class="rans-mode-toggle__sun" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <svg class="rans-mode-toggle__moon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </span>
    </button>

    <div v-if="open" class="rans-mode-toggle__menu" role="menu" :aria-label="'Theme'">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="rans-mode-toggle__item"
        role="menuitemradio"
        :aria-checked="mode === option.value"
        @click="choose(option.value)"
      >
        <span>{{ option.label }}</span>
        <svg v-if="mode === option.value" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
      </button>
    </div>
  </div>
</template>
