import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { h, onMounted, watch } from 'vue';
import { useRoute } from 'vitepress';
import TocToggle from './components/TocToggle.vue';
import DocTop from './components/DocTop.vue';
import DocPager from './components/DocPager.vue';
import ReadingProgress from './components/ReadingProgress.vue';
import DocMetaBottom from './components/DocMetaBottom.vue';
import ModeToggle from './components/ModeToggle.vue';
import KeyboardShortcuts from './components/KeyboardShortcuts.vue';
import DocCard from './components/ui/DocCard.vue';
import './custom.css';

const HeroBrand = {
  setup() {
    const route = useRoute();
    const paint = () => {
      if (typeof document === 'undefined') return;
      document.querySelectorAll<HTMLElement>('.VPHero .text').forEach((el) => {
        if (el.dataset.branded) return;
        const html = el.innerHTML.replace(/\b(operasional|teknis)\b/gi, '<span class="rans-brand-word">$1</span>');
        if (html !== el.innerHTML) {
          el.innerHTML = html;
          el.dataset.branded = '1';
        }
      });
    };
    onMounted(() => { paint(); setTimeout(paint, 80); });
    watch(() => route.path, () => setTimeout(paint, 80));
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
      'layout-top': () => [h(ReadingProgress), h(HeroBrand), h(KeyboardShortcuts), h(CopyRevert)],
      'nav-bar-content-after': () => h(ModeToggle),
      'doc-before': () => h(DocTop),
      'aside-outline-before': () => h(TocToggle),
      'doc-footer-before': () => [h(DocMetaBottom), h(DocPager)],
    });
  },
  enhanceApp({ app }) {
    app.component('DocCard', DocCard);
  },
} satisfies Theme;
