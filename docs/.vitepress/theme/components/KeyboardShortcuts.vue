<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useData } from 'vitepress';

const open = ref(false);
const { lang } = useData();
const isId = computed(() => (lang.value || '').startsWith('id'));

function isTypingTarget(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName?.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  return !!el.closest?.('input, textarea, select, [contenteditable="true"]');
}

function closeSearchModal() {
  const modal = document.querySelector<HTMLElement>('.VPLocalSearchBox');
  if (!modal) return false;
  modal.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  return true;
}

function onKeydown(e: KeyboardEvent) {
  if (e.isComposing || e.repeat) return;

  const key = e.key.toLowerCase();
  const mod = e.ctrlKey || e.metaKey;

  if (mod && !e.altKey && key === 'k') {
    const modal = document.querySelector<HTMLElement>('.VPLocalSearchBox');
    if (modal) {
      e.preventDefault();
      e.stopPropagation();
      closeSearchModal();
    }
    return;
  }

  if (key === 'escape' && open.value) {
    open.value = false;
    return;
  }

  if (!mod && !e.altKey && e.key === '?' && !isTypingTarget(e.target)) {
    e.preventDefault();
    open.value = !open.value;
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown, { capture: true }));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown, { capture: true }));
</script>

<template>
  <div v-if="open" class="rans-kbd-help" role="dialog" aria-modal="true" :aria-label="isId ? 'Pintasan keyboard' : 'Keyboard shortcuts'" @click.self="open = false">
    <div class="rans-kbd-help__panel">
      <div class="rans-kbd-help__head">
        <h2 class="rans-kbd-help__title">{{ isId ? 'Pintasan keyboard' : 'Keyboard shortcuts' }}</h2>
        <button type="button" class="rans-kbd-help__close" :aria-label="isId ? 'Tutup' : 'Close'" @click="open = false">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
      <ul class="rans-kbd-help__list">
        <li><span>{{ isId ? 'Buka / tutup pencarian' : 'Open / close search' }}</span><kbd>Ctrl / ⌘ K</kbd></li>
        <li><span>{{ isId ? 'Tutup dialog / pencarian' : 'Close dialog / search' }}</span><kbd>Esc</kbd></li>
        <li><span>{{ isId ? 'Buka bantuan pintasan' : 'Open shortcut help' }}</span><kbd>?</kbd></li>
        <li><span>{{ isId ? 'Navigasi hasil pencarian' : 'Navigate search results' }}</span><kbd>↑ ↓</kbd></li>
        <li><span>{{ isId ? 'Buka hasil' : 'Open result' }}</span><kbd>Enter</kbd></li>
      </ul>
    </div>
  </div>
</template>
