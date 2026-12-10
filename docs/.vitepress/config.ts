import { defineConfig, type HeadConfig } from 'vitepress';
import { withMermaid } from 'vitepress-plugin-mermaid';

const SITE = 'https://rans-booking.pages.dev';
const BASE = '/docs/';

function stripMd(text: string): string {
  return text
    .replace(/^---[\s\S]*?---\s*/m, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^>\s*\[!.*$/gm, ' ')
    .replace(/^>\s?/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstParagraph(md: string): string {
  const blocks = md
    .replace(/^---[\s\S]*?---\s*/m, '')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  for (const block of blocks) {
    if (/^(#{1,6}\s|<|!\[|\[!\[|```|:::|\|[-:\s|]+\||\s*[-*]\s+\[[ x]\]|<\/?details|<\/?summary)/i.test(block)) continue;
    const clean = stripMd(block);
    if (clean.length < 30) continue;
    return clean.length > 160 ? `${clean.slice(0, 157).trimEnd()}...` : clean;
  }
  return 'Dokumentasi operasional dan teknis sistem booking kunjungan Rumah Anak Surga Semarang.';
}

function toRoutePath(relativePath: string): string {
  const clean = relativePath
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '');
  if (!clean) return '/docs/';
  return `/docs/${clean}`;
}

function titleize(slug: string): string {
  return slug
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function breadcrumbs(routePath: string) {
  const parts = routePath.replace(/^\/docs\/?/, '').replace(/\/$/, '').split('/').filter(Boolean);
  const items = [
    { '@type': 'ListItem', position: 1, name: 'Docs', item: `${SITE}/docs/` },
  ];
  let acc = '/docs/';
  parts.forEach((part, i) => {
    acc += `${part}`;
    items.push({
      '@type': 'ListItem',
      position: i + 2,
      name: titleize(part),
      item: `${SITE}${acc}`,
    });
  });
  return items;
}

export default withMermaid(defineConfig({
  lang: 'id-ID',
  title: 'RAnS Booking Docs',
  description: 'Dokumentasi sistem booking kunjungan Rumah Anak Surga Semarang.',
  base: BASE,
  outDir: '../public/docs',
  cleanUrls: true,
  lastUpdated: true,
  appearance: true,
  ignoreDeadLinks: [/^http:\/\/localhost/],
  srcExclude: ['**/.DS_Store'],
  sitemap: { hostname: SITE },
  vite: {
    build: { chunkSizeWarningLimit: 1200 },
  },
  markdown: {
    languageAlias: {
      env: 'properties',
      gs: 'javascript',
    },
    config(md) {
      const codeInline = md.renderer.rules.code_inline?.bind(md.renderer.rules);
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) => {
        if (tokens[idx].content.includes('{{')) tokens[idx].attrSet('v-pre', '');
        return codeInline
          ? codeInline(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options);
      };
    },
  },
  head: [
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '${SITE}/assets/img/favicon-16x16.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '${SITE}/assets/img/favicon-32x32.png' }],
    ['link', { rel: 'icon', href: './assets/img/favicon.ico', sizes: 'any' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '${SITE}/assets/img/apple-touch-icon.png' }],
    ['meta', { name: 'theme-color', content: '#BD428D' }],
    ['meta', { property: 'og:site_name', content: 'RAnS Booking Docs' }],
    ['meta', { property: 'og:image', content: `${SITE}/assets/img/opengraph.png` }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: `${SITE}/assets/img/opengraph.png` }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap' }],
    ['script', { async: '', src: 'https://www.googletagmanager.com/gtm.js?id=GTM-KFD5FSCD' }],
    ['script', {}, `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`],
  ],
  transformPageData(pageData) {
    const routePath = toRoutePath(pageData.relativePath);
    const canonical = `${SITE}${routePath}`;
    const title = (pageData.frontmatter.title as string) || pageData.title || 'RAnS Booking Docs';
    const raw = pageData.frontmatter.description as string | undefined;
    const description = raw || firstParagraph(pageData.src || '');
    const image = (pageData.frontmatter.ogImage as string) || `${SITE}/assets/img/opengraph.png`;
    const isEn = pageData.relativePath.toLowerCase().includes('manual-en');
    const locale = (pageData.frontmatter.lang as string) || (isEn ? 'en-US' : 'id-ID');
    if (isEn && !pageData.frontmatter.lang) pageData.frontmatter.lang = 'en-US';
    pageData.frontmatter.head ??= [];
    (pageData.frontmatter as any).__seo = { title, description, canonical, image, routePath, locale };
    return pageData;
  },
  transformHead({ pageData }) {
    const seo = (pageData.frontmatter as any).__seo || {};
    const title = seo.title || pageData.title || 'RAnS Booking Docs';
    const description = seo.description || 'Dokumentasi RAnS Booking.';
    const canonical = seo.canonical || `${SITE}/docs/`;
    const image = seo.image || `${SITE}/assets/img/opengraph.png`;
    const locale = seo.locale || 'id-ID';
    const inLanguage = locale.startsWith('en') ? 'en' : 'id';
    const routePath = seo.routePath || '/docs/';
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE}/#organization`,
          name: 'Rumah Anak Surga Semarang',
          url: `${SITE}/`,
          logo: `${SITE}/assets/img/rumahanaksurga.png`,
          email: 'rans@rumahanaksurga.com',
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE}/docs/#website`,
          name: 'RAnS Booking Docs',
          url: `${SITE}/docs/`,
          inLanguage: ['id-ID', 'en-US'],
          publisher: { '@id': `${SITE}/#organization` },
        },
        {
          '@type': 'WebPage',
          '@id': `${canonical}#webpage`,
          url: canonical,
          name: title,
          description,
          inLanguage,
          isPartOf: { '@id': `${SITE}/docs/#website` },
          image,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbs(routePath),
        },
      ],
    };

    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: canonical }],
      ['meta', { name: 'description', content: description }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:type', content: 'article' }],
      ['meta', { property: 'og:image', content: image }],
      ['meta', { property: 'og:locale', content: locale.replace('-', '_') }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ['meta', { name: 'twitter:image', content: image }],
      ['script', { type: 'application/ld+json' }, JSON.stringify(jsonLd)],
    ];
    return head;
  },
  themeConfig: {
    logo: './assets/img/rans-logo.png',
    siteTitle: 'RAnS Booking Docs',
    nav: [
      { text: 'Panduan', link: '/USERGUIDE' },
      { text: 'Instalasi', link: '/INSTALLATION' },
      { text: 'API', link: '/API' },
      { text: 'FAQ', link: '/FAQ' },
      { text: 'Aplikasi', link: 'https://rans-booking.pages.dev/' },
    ],
    sidebar: [
      {
        text: 'Mulai',
        items: [
          { text: 'Ringkasan', link: '/README' },
          { text: 'Panduan Pengguna', link: '/USERGUIDE' },
          { text: 'Instalasi & Handover', link: '/INSTALLATION' },
          { text: 'FAQ', link: '/FAQ' },
        ],
      },
      {
        text: 'Operasional & Teknis',
        items: [
          { text: 'Referensi API', link: '/API' },
          { text: 'Arsitektur', link: '/ARCHITECTURE' },
          { text: 'Autentikasi & Akses', link: '/AUTHENTICATION' },
          { text: 'Email & Notifikasi', link: '/EMAIL' },
          { text: 'Diagram', link: '/DIAGRAM' },
        ],
      },
      {
        text: 'Produk & Desain',
        items: [
          { text: 'Konteks Produk', link: '/PRODUCT' },
          { text: 'Positioning', link: '/MARKETING' },
          { text: 'Design System', link: '/DESIGN' },
          { text: 'Pola UI Admin', link: '/ADMIN_UI_PATTERNS' },
          { text: 'Glosarium', link: '/GLOSSARY' },
        ],
      },
      {
        text: 'Manual',
        items: [
          { text: 'Manual (Indonesia)', link: '/MANUAL-id' },
          { text: 'Manual (English)', link: '/MANUAL-en' },
        ],
      },
      {
        text: 'Internal',
        collapsed: true,
        items: [
          { text: 'Agent Guide', link: '/AGENTS' },
          { text: 'Concepts Brief', link: '/concepts/concepts_brief' },
        ],
      },
    ],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Cari dokumentasi', buttonAriaLabel: 'Cari dokumentasi' },
          modal: {
            noResultsText: 'Tidak ada hasil untuk',
            resetButtonTitle: 'Hapus pencarian',
            footer: { selectText: 'buka', navigateText: 'navigasi', closeText: 'tutup' },
          },
        },
      },
    },
    outline: { level: [2, 3], label: 'Di halaman ini' },
    docFooter: { prev: 'Sebelumnya', next: 'Berikutnya' },
    lastUpdated: { text: 'Terakhir diperbarui' },
    returnToTopLabel: 'Kembali ke atas',
    sidebarMenuLabel: 'Menu',
    darkModeSwitchLabel: 'Tampilan',
    lightModeSwitchTitle: 'Ganti ke mode terang',
    darkModeSwitchTitle: 'Ganti ke mode gelap',
    editLink: {
      pattern: 'https://github.com/leonism/rans-booking/edit/main/docs/:path',
      text: 'Edit halaman ini di GitHub',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com//leonism/rans-booking' },
    ],
    footer: {
      message: 'Dokumentasi RAnS Booking. Kontak: <a href="mailto:rans@rumahanaksurga.com">rans@rumahanaksurga.com</a>',
      copyright: 'Copyright © Rumah Anak Surga Semarang',
    },
  },
  mermaid: {
    theme: 'base',
    themeVariables: {
      primaryColor: '#FCE4EC',
      primaryTextColor: '#0f172a',
      primaryBorderColor: '#BD428D',
      lineColor: '#64748b',
      secondaryColor: '#f8fafc',
      tertiaryColor: '#ffffff',
      fontFamily: 'Instrument Sans, sans-serif',
    },
  },
}));
