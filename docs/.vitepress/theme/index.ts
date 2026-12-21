import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { h, onMounted, watch } from 'vue';
import { useRoute } from 'vitepress';
import TocToggle from '@/docs/.vitepress/theme/components/TocToggle.vue';
import DocTop from '@/docs/.vitepress/theme/components/DocTop.vue';
import DocPager from '@/docs/.vitepress/theme/components/DocPager.vue';
import ReadingProgress from '@/docs/.vitepress/theme/components/ReadingProgress.vue';
import DocMetaBottom from '@/docs/.vitepress/theme/components/DocMetaBottom.vue';
import ModeToggle from '@/docs/.vitepress/theme/components/ModeToggle.vue';
import KeyboardShortcuts from '@/docs/.vitepress/theme/components/KeyboardShortcuts.vue';
import LocaleLinkFix from '@/docs/.vitepress/theme/components/LocaleLinkFix.vue';
import MobileLangTabs from '@/docs/.vitepress/theme/components/MobileLangTabs.vue';
import DocCard from '@/docs/.vitepress/theme/components/ui/DocCard.vue';
import '@/docs/.vitepress/theme/custom.css';

const HeroBrand = {
  setup() {
    const route = useRoute();
    const paint = () => {
      if (typeof document === 'undefined') return;
      document.querySelectorAll<HTMLElement>('.VPHero .text').forEach((el) => {
        // Re-paint after hydration/router swap; only skip when the words are already wrapped.
        if (el.querySelector('.rans-brand-word')) return;
        const html = el.innerHTML.replace(/\b(operasional|teknis|operational|technical)\b/gi, '<span class="rans-brand-word">$1</span>');
        if (html !== el.innerHTML) el.innerHTML = html;
      });
    };
    const repaint = () => [0, 80, 300, 800, 1500].forEach((ms) => setTimeout(paint, ms));
    onMounted(repaint);
    watch(() => route.path, repaint);
    return () => null;
  },
};

const CopyRevert = {
  setup() {
    onMounted(() => {
      document.addEventListener('click', (e) => {
        const btn = (e.target as HTMLElement | null)?.closest?.('button.copy');
        if (!btn) return;
        window.setTimeout(() => btn.classList.remove('copied'), 1500);
      }, { capture: true });
    });
    return () => null;
  },
};

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => [h(ReadingProgress), h(HeroBrand), h(KeyboardShortcuts), h(CopyRevert), h(LocaleLinkFix)],
      'nav-bar-content-after': () => h(ModeToggle),
      'nav-screen-content-after': () => h(MobileLangTabs),
      'doc-before': () => h(DocTop),
      'aside-outline-before': () => h(TocToggle),
      'doc-footer-before': () => [h(DocMetaBottom), h(DocPager)],
    });
  },
  enhanceApp({ app }) {
    app.component('DocCard', DocCard);
  },
} satisfies Theme;
