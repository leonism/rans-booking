<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const progress = ref(0);

function update() {
  const el = document.documentElement;
  const total = el.scrollHeight - el.clientHeight;
  progress.value = total > 0 ? Math.min(100, Math.max(0, (el.scrollTop / total) * 100)) : 0;
}

onMounted(() => {
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
});

onUnmounted(() => {
  window.removeEventListener('scroll', update);
  window.removeEventListener('resize', update);
});
</script>

<template>
  <div class="ui-progress" aria-hidden="true">
    <div class="ui-progress__indicator" :style="{ transform: `translateX(-${100 - progress}%)` }" />
  </div>
</template>
