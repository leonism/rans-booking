import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { h } from 'vue';
import TocToggle from './components/TocToggle.vue';
import DocTop from './components/DocTop.vue';
import DocPager from './components/DocPager.vue';
import ReadingProgress from './components/ReadingProgress.vue';
import DocMetaBottom from './components/DocMetaBottom.vue';
import ModeToggle from './components/ModeToggle.vue';
import DocCard from './components/ui/DocCard.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(ReadingProgress),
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
