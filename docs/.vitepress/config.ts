import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type HeadConfig } from 'vitepress';
import { withMermaid } from 'vitepress-plugin-mermaid';

const SITE = 'https://rans-booking.pages.dev';
const BASE = '/docs/';

/** PageData carries no raw markdown, so read the source file for the description fallback. */
function readSource(relativePath: string): string {
  try {
    return readFileSync(resolve(process.cwd(), 'docs', relativePath), 'utf8');
  } catch {
    return '';
  }
}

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

function firstParagraph(md: string, locale: 'en' | 'id'): string {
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
  return locale === 'id'
    ? 'Dokumentasi operasional dan teknis sistem booking kunjungan Rumah Anak Surga Semarang.'
    : 'Operational and technical documentation for the Rumah Anak Surga Semarang visit booking system.';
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
    acc += `${part}/`;
    items.push({
      '@type': 'ListItem',
      position: i + 2,
      name: titleize(part),
      item: `${SITE}${acc.replace(/\/$/, '')}`,
    });
  });
  return items;
}

function localeOf(relativePath: string): 'en' | 'id' {
  return relativePath.startsWith('id/') ? 'id' : 'en';
}

function pairRoute(routePath: string): { en: string; id: string } {
  const id = routePath.startsWith('/docs/id') ? routePath : `/docs/id${routePath.replace(/^\/docs/, '') || '/'}`;
  const en = routePath.startsWith('/docs/id') ? routePath.replace(/^\/docs\/id/, '/docs') || '/docs/' : routePath;
  return { en, id: id.replace(/\/$/, '') === '/docs/id' ? '/docs/id/' : id };
}

const navEn = [
  { text: 'Visitor', link: '/USERGUIDE' },
  { text: 'Administrator', link: '/administrator/' },
  { text: 'Installation', link: '/INSTALLATION' },
  { text: 'Integrations', link: '/integrations/INTEGRATION_ARCHITECTURE' },
  { text: 'FAQ', link: '/FAQ' },
  { text: 'Troubleshooting', link: '/TROUBLESHOOTING' },
  { text: 'App', link: 'https://rans-booking.pages.dev/' },
];

const navId = [
  { text: 'Pengunjung', link: '/id/USERGUIDE' },
  { text: 'Administrator', link: '/id/administrator/' },
  { text: 'Instalasi', link: '/id/INSTALLATION' },
  { text: 'Integrasi', link: '/id/integrations/INTEGRATION_ARCHITECTURE' },
  { text: 'FAQ', link: '/id/FAQ' },
  { text: 'Troubleshooting', link: '/id/TROUBLESHOOTING' },
  { text: 'Aplikasi', link: 'https://rans-booking.pages.dev/' },
];

const sidebarEn = [
  { text: 'Start Here', items: [
    { text: 'Home', link: '/' }, { text: 'What is RAnS Booking?', link: '/INTRODUCTION' },
    { text: 'Visitor Guide', link: '/USERGUIDE' }, { text: 'Administrator', link: '/administrator/' }, { text: 'FAQ', link: '/FAQ' },
  ]},
  { text: 'Administrator', collapsible: true, items: [
    { text: 'Overview', link: '/administrator/' }, { text: 'Home', link: '/administrator/reservations' },
    { text: 'Calendar', link: '/administrator/calendar' }, { text: 'Reservations', link: '/administrator/reservation-setup' },
    { text: 'Notifications', link: '/administrator/notifications' }, { text: 'Activity Logs', link: '/administrator/activity-logs' },
    { text: 'Access & Roles', link: '/administrator/access-roles' }, { text: 'Profile', link: '/administrator/profile' },
    { text: 'Settings', link: '/administrator/system-settings' },
  ]},
  { text: 'Installation', collapsible: true, items: [
    { text: 'Overview and installation paths', link: '/INSTALLATION#_1-overview-and-installation-paths' },
    { text: 'Components and request paths', link: '/INSTALLATION#_2-components-and-request-paths' },
    { text: 'Accounts and prerequisites', link: '/INSTALLATION#_3-accounts-and-prerequisites' },
    { text: 'Clone and prepare the repository', link: '/INSTALLATION#_4-clone-and-prepare-the-repository' },
    { text: 'Google Sheets and Apps Script', link: '/INSTALLATION#_5-create-the-google-spreadsheet-and-apps-script-backend', items: [
      { text: 'Create a dedicated spreadsheet', link: '/INSTALLATION#_51-create-a-dedicated-spreadsheet' },
      { text: 'Generate the Apps Script file', link: '/INSTALLATION#_52-generate-the-apps-script-file' },
      { text: 'Create the Apps Script project', link: '/INSTALLATION#_53-create-the-apps-script-project' },
      { text: 'Generate the webhook secret', link: '/INSTALLATION#_54-generate-the-webhook-secret' },
      { text: 'Set Apps Script properties', link: '/INSTALLATION#_55-set-apps-script-script-properties' },
      { text: 'Authorize and initialize', link: '/INSTALLATION#_56-authorize-and-initialize' },
      { text: 'Deploy the Web App', link: '/INSTALLATION#_57-deploy-the-web-app' },
    ]},
    { text: 'Configure Google Sign-In', link: '/INSTALLATION#_6-configure-google-sign-in-google-cloud-oauth' },
    { text: 'Cloudflare Worker', link: '/INSTALLATION#_7-configure-and-deploy-the-cloudflare-worker', items: [
      { text: 'Prepare the Worker', link: '/INSTALLATION#_71-prepare-the-worker' },
      { text: 'Authenticate Wrangler', link: '/INSTALLATION#_72-authenticate-wrangler' },
      { text: 'Add Worker secrets', link: '/INSTALLATION#_73-add-worker-secrets' },
      { text: 'Deploy and verify', link: '/INSTALLATION#_74-deploy-and-verify' },
    ]},
    { text: 'Frontend and Pages Functions', link: '/INSTALLATION#_8-deploy-the-frontend-and-pages-functions', items: [
      { text: 'Create the Pages project', link: '/INSTALLATION#_81-create-the-pages-project' },
      { text: 'Set the Pages gateway origin', link: '/INSTALLATION#_82-set-the-pages-gateway-origin' },
      { text: 'Verify the frontend', link: '/INSTALLATION#_83-verify-the-frontend' },
    ]},
    { text: 'First administrator login and hardening', link: '/INSTALLATION#_9-first-administrator-login-and-hardening' },
    { text: 'Connect an AI client to remote MCP', link: '/INSTALLATION#_10-connect-an-ai-client-to-remote-mcp', items: [
      { text: 'Mandatory action safety', link: '/INSTALLATION#mandatory-action-safety' },
    ]},
    { text: 'GitHub Actions deployment (optional)', link: '/INSTALLATION#_11-github-actions-deployment-optional' },
    { text: 'Configuration and secret ownership', link: '/INSTALLATION#_12-configuration-and-secret-ownership' },
    { text: 'Final verification checklist', link: '/INSTALLATION#_13-final-verification-checklist' },
    { text: 'Related documentation', link: '/INSTALLATION#related-documentation' },
  ]},
  { text: 'Integrations', collapsible: true, items: [
    { text: 'Integration Architecture', link: '/integrations/INTEGRATION_ARCHITECTURE' },
    { text: 'REST API Guide', link: '/integrations/REST_API' }, { text: 'Remote MCP Server', link: '/integrations/MCP_SERVER' },
    { text: 'ChatGPT Integration', link: '/integrations/CHATGPT_INTEGRATION' }, { text: 'AI Agent Integration', link: '/AI_AGENT' },
    { text: 'Integration Security', link: '/integrations/SECURITY' },
  ]},
  { text: 'Developer', collapsible: true, collapsed: true, items: [
    { text: 'Quickstart', link: '/DEVELOPMENT' }, { text: 'Testing & Validation', link: '/TESTING' },
    { text: 'Architecture', link: '/ARCHITECTURE' }, { text: 'Authentication & Access', link: '/AUTHENTICATION' },
    { text: 'Operations Runbook', link: '/OPERATION-RUNBOOK' }, { text: 'API Reference', link: '/API' },
    { text: 'Email & Notifications', link: '/EMAIL' }, { text: 'System Diagrams', link: '/DIAGRAM' },
    { text: 'Admin UI Patterns', link: '/ADMIN_UI_PATTERNS' }, { text: 'Environment Variables', link: '/ENVIRONMENT_VARIABLES' },
  ]},
  { text: 'Reference', collapsible: true, collapsed: true, items: [
    { text: 'Product Context', link: '/PRODUCT' }, { text: 'Positioning', link: '/MARKETING' },
    { text: 'Brand & Design Guidelines', link: '/DESIGN' }, { text: 'Glossary', link: '/GLOSSARY' },
  ]},
];

const sidebarId = [
  { text: 'Mulai di Sini', items: [
    { text: 'Beranda', link: '/id/' }, { text: 'Mengenal RAnS Booking', link: '/id/INTRODUCTION' },
    { text: 'Panduan Pengunjung', link: '/id/USERGUIDE' }, { text: 'Administrator', link: '/id/administrator/' }, { text: 'FAQ', link: '/id/FAQ' },
  ]},
  { text: 'Administrator', collapsible: true, items: [
    { text: 'Ringkasan', link: '/id/administrator/' }, { text: 'Beranda', link: '/id/administrator/reservations' },
    { text: 'Kalender', link: '/id/administrator/calendar' }, { text: 'Reservasi', link: '/id/administrator/reservation-setup' },
    { text: 'Notifikasi', link: '/id/administrator/notifications' }, { text: 'Log Aktivitas', link: '/id/administrator/activity-logs' },
    { text: 'Akses & Peran', link: '/id/administrator/access-roles' }, { text: 'Profil', link: '/id/administrator/profile' },
    { text: 'Pengaturan', link: '/id/administrator/system-settings' },
  ]},
  { text: 'Instalasi', collapsible: true, items: [
    { text: 'Gambaran umum dan pilihan instalasi', link: '/id/INSTALLATION#_1-gambaran-umum-dan-pilihan-cara-instalasi' },
    { text: 'Komponen dan alur request', link: '/id/INSTALLATION#_2-komponen-dan-alur-request' },
    { text: 'Akun dan persiapan', link: '/id/INSTALLATION#_3-akun-dan-persiapan' },
    { text: 'Menyiapkan repository', link: '/id/INSTALLATION#_4-menyiapkan-repository' },
    { text: 'Google Sheets dan Apps Script', link: '/id/INSTALLATION#_5-membuat-google-spreadsheet-dan-backend-apps-script', items: [
      { text: 'Buat spreadsheet khusus', link: '/id/INSTALLATION#_51-buat-spreadsheet-khusus' },
      { text: 'Siapkan file Apps Script', link: '/id/INSTALLATION#_52-siapkan-file-apps-script' },
      { text: 'Buat project Apps Script', link: '/id/INSTALLATION#_53-buat-project-apps-script' },
      { text: 'Buat webhook secret', link: '/id/INSTALLATION#_54-buat-webhook-secret' },
      { text: 'Atur Script Properties', link: '/id/INSTALLATION#_55-atur-script-properties-di-apps-script' },
      { text: 'Beri izin dan jalankan inisialisasi', link: '/id/INSTALLATION#_56-beri-izin-dan-jalankan-inisialisasi' },
      { text: 'Deploy Web App', link: '/id/INSTALLATION#_57-deploy-web-app' },
    ]},
    { text: 'Menyiapkan Google Sign-In', link: '/id/INSTALLATION#_6-menyiapkan-google-sign-in-google-cloud-oauth' },
    { text: 'Cloudflare Worker', link: '/id/INSTALLATION#_7-menyiapkan-dan-deploy-cloudflare-worker', items: [
      { text: 'Siapkan Worker', link: '/id/INSTALLATION#_71-siapkan-worker' },
      { text: 'Login ke Wrangler', link: '/id/INSTALLATION#_72-login-wrangler' },
      { text: 'Tambahkan secret Worker', link: '/id/INSTALLATION#_73-tambahkan-secret-worker' },
      { text: 'Deploy dan periksa hasilnya', link: '/id/INSTALLATION#_74-deploy-dan-periksa-hasilnya' },
    ]},
    { text: 'Frontend dan Pages Functions', link: '/id/INSTALLATION#_8-deploy-frontend-dan-pages-functions', items: [
      { text: 'Buat project Pages', link: '/id/INSTALLATION#_81-buat-project-pages' },
      { text: 'Atur alamat gateway Pages', link: '/id/INSTALLATION#_82-atur-alamat-gateway-pages' },
      { text: 'Pastikan frontend berjalan', link: '/id/INSTALLATION#_83-pastikan-frontend-berjalan' },
    ]},
    { text: 'Login administrator pertama dan pengamanan', link: '/id/INSTALLATION#_9-login-administrator-pertama-dan-amankan-instalasi' },
    { text: 'Hubungkan AI client ke Remote MCP', link: '/id/INSTALLATION#_10-hubungkan-ai-client-ke-remote-mcp', items: [
      { text: 'Pastikan setiap aksi mendapat persetujuan', link: '/id/INSTALLATION#pastikan-setiap-aksi-mendapat-persetujuan' },
    ]},
    { text: 'Deploy lewat GitHub Actions (opsional)', link: '/id/INSTALLATION#_11-deploy-lewat-github-actions-opsional' },
    { text: 'Pengelolaan konfigurasi dan secret', link: '/id/INSTALLATION#_12-pengelolaan-konfigurasi-dan-secret' },
    { text: 'Checklist akhir', link: '/id/INSTALLATION#_13-checklist-akhir' },
    { text: 'Dokumentasi terkait', link: '/id/INSTALLATION#dokumentasi-terkait' },
  ]},
  { text: 'Integrasi', collapsible: true, items: [
    { text: 'Arsitektur Integrasi', link: '/id/integrations/INTEGRATION_ARCHITECTURE' },
    { text: 'Panduan REST API', link: '/id/integrations/REST_API' }, { text: 'Server MCP Remote', link: '/id/integrations/MCP_SERVER' },
    { text: 'Integrasi ChatGPT', link: '/id/integrations/CHATGPT_INTEGRATION' }, { text: 'Integrasi AI Agent', link: '/id/AI_AGENT' },
    { text: 'Keamanan Integrasi', link: '/id/integrations/SECURITY' },
  ]},
  { text: 'Pengembang', collapsible: true, collapsed: true, items: [
    { text: 'Panduan Memulai', link: '/id/DEVELOPMENT' }, { text: 'Pengujian & Validasi', link: '/id/TESTING' },
    { text: 'Arsitektur', link: '/id/ARCHITECTURE' }, { text: 'Autentikasi & Hak Akses', link: '/id/AUTHENTICATION' },
    { text: 'Panduan Operasional', link: '/id/OPERATION-RUNBOOK' }, { text: 'Referensi API', link: '/id/API' },
    { text: 'Email & Notifikasi', link: '/id/EMAIL' }, { text: 'Diagram Sistem', link: '/id/DIAGRAM' },
    { text: 'Pola UI Administrator', link: '/id/ADMIN_UI_PATTERNS' }, { text: 'Environment Variables', link: '/id/ENVIRONMENT_VARIABLES' },
  ]},
  { text: 'Referensi', collapsible: true, collapsed: true, items: [
    { text: 'Gambaran Produk', link: '/id/PRODUCT' }, { text: 'Positioning', link: '/id/MARKETING' },
    { text: 'Panduan Identitas & Desain', link: '/id/DESIGN' }, { text: 'Glosarium', link: '/id/GLOSSARY' },
  ]},
];

export default withMermaid(defineConfig({
  title: 'RAnS Booking Docs',
  description: 'Operational and technical documentation for the Rumah Anak Surga Semarang visit booking system.',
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
    resolve: {
      alias: {
        '@': resolve(process.cwd(), '.'),
      },
    },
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

      // Mark wide markdown tables for mobile card layout (labels come from th text).
      md.core.ruler.push('rans_table_stack', (state) => {
        for (let i = 0; i < state.tokens.length; i++) {
          const t = state.tokens[i];
          if (t.type !== 'table_open') continue;
          let j = i + 1;
          const headers: string[] = [];
          let inThead = false;
          let inTh = false;
          let th = '';
          while (j < state.tokens.length && state.tokens[j].type !== 'table_close') {
            const tok = state.tokens[j];
            if (tok.type === 'thead_open') inThead = true;
            if (tok.type === 'thead_close') inThead = false;
            if (inThead && tok.type === 'th_open') { inTh = true; th = ''; }
            if (inThead && inTh && tok.type === 'inline') th += tok.content;
            if (inThead && tok.type === 'th_close') { headers.push(th.trim()); inTh = false; }
            j++;
          }
          if (headers.length < 3) { i = j; continue; }
          t.attrJoin('class', 'rans-stack');
          let col = 0;
          for (let k = i + 1; k < j; k++) {
            const tok = state.tokens[k];
            if (tok.type === 'tr_open') col = 0;
            if (tok.type === 'td_open') {
              const label = headers[col] || '';
              if (label) tok.attrSet('data-label', label);
              col++;
            }
          }
          i = j;
        }
      });

      // Hand-written in-page TOCs use GitHub-style slugs, but VitePress ids differ
      // (digit-led headings get a "_" prefix, em dashes are kept). Remap by loose key.
      md.core.ruler.push('rans_anchor_links', (state) => {
        const key = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
        const ids = new Map<string, string>();
        state.tokens.forEach((t, i) => {
          if (t.type !== 'heading_open') return;
          const id = t.attrGet('id');
          const inline = state.tokens[i + 1];
          if (!id || !inline || inline.type !== 'inline') return;
          const k = key(inline.content);
          if (k && !ids.has(k)) ids.set(k, id);
        });
        const remap = (href: string | null): string | null => {
          if (!href || !href.startsWith('#') || href.length < 2) return null;
          let fragment: string;
          try { fragment = decodeURIComponent(href.slice(1)); } catch { return null; }
          const id = ids.get(key(fragment));
          return id && id !== href.slice(1) ? `#${id}` : null;
        };
        for (const t of state.tokens) {
          if (t.type === 'link_open') {
            const next = remap(t.attrGet('href'));
            if (next) t.attrSet('href', next);
          }
          if (t.type === 'inline') {
            for (const c of t.children || []) {
              if (c.type !== 'link_open') continue;
              const next = remap(c.attrGet('href'));
              if (next) c.attrSet('href', next);
            }
          }
        }
      });
    },
  },
  head: [
    ['meta', { name: 'google-site-verification', content: '4gfaIH2OWHM7myPC6DUCLQOn3pWbrHMRoa6SEBQPpd0' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: `${SITE}/assets/img/favicon-16x16.png` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${SITE}/assets/img/favicon-32x32.png` }],
    ['link', { rel: 'icon', href: `${SITE}/assets/img/favicon.ico`, sizes: 'any' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: `${SITE}/assets/img/apple-touch-icon.png` }],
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
    const locale = localeOf(pageData.relativePath);
    const title = (pageData.frontmatter.title as string) || pageData.title || 'RAnS Booking Docs';
    const raw = pageData.frontmatter.description as string | undefined;
    const description = raw || firstParagraph(readSource(pageData.relativePath), locale);
    const image = (pageData.frontmatter.ogImage as string) || `${SITE}/assets/img/opengraph.png`;
    const lang = (pageData.frontmatter.lang as string) || (locale === 'id' ? 'id-ID' : 'en-US');
    if (!pageData.frontmatter.lang) pageData.frontmatter.lang = lang;
    pageData.frontmatter.head ??= [];
    (pageData.frontmatter as any).__seo = { title, description, canonical, image, routePath, locale, lang };
    return pageData;
  },
  transformHead({ pageData }) {
    const seo = (pageData.frontmatter as any).__seo || {};
    const locale = (seo.locale as 'en' | 'id') || localeOf(pageData.relativePath || '');
    const title = seo.title || pageData.title || 'RAnS Booking Docs';
    const description = seo.description || (locale === 'id' ? 'Dokumentasi RAnS Booking.' : 'RAnS Booking documentation.');
    const canonical = seo.canonical || `${SITE}/docs/`;
    const image = seo.image || `${SITE}/assets/img/opengraph.png`;
    const lang = seo.lang || (locale === 'id' ? 'id-ID' : 'en-US');
    const inLanguage = locale === 'id' ? 'id' : 'en';
    const routePath = seo.routePath || '/docs/';
    const mdPath = pageData.relativePath || '';
    const mdHref = mdPath ? `https://raw.githubusercontent.com/leonism/rans-booking/main/docs/${mdPath}` : `${SITE}/docs/README.md`;
    const pair = pairRoute(routePath);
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
          sameAs: ['https://github.com/leonism/rans-booking'],
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE}/docs/#website`,
          name: 'RAnS Booking Docs',
          url: `${SITE}/docs/`,
          inLanguage: ['en-US', 'id-ID'],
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
          ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonical}#breadcrumb`,
          name: title,
          itemListElement: breadcrumbs(routePath),
        },
      ],
    };
    const isProduct = routePath === pair.en && /\/PRODUCT$/.test(pair.en);
    const isApi = routePath === pair.en && /\/API$/.test(pair.en);
    if (isProduct || isApi) {
      (jsonLd['@graph'] as any[]).push({
        '@type': 'SoftwareApplication',
        name: 'RAnS Booking',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: `${SITE}/`,
        description: 'Visitor reservation and operations system for Rumah Anak Surga (RAnS) Semarang.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'IDR' },
      });
    }

    const imageAlt = locale === 'id' ? 'Dokumentasi RAnS Booking' : 'RAnS Booking documentation';
    const modified = pageData.lastUpdated ? new Date(pageData.lastUpdated).toISOString() : undefined;
    const isHome = routePath === '/docs/' || routePath === '/docs/id/' || mdPath === 'index.md' || mdPath === 'id/index.md';
    const is404 = routePath.endsWith('/404') || mdPath.endsWith('404.md');
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: canonical }],
      ['link', { rel: 'alternate', hreflang: 'en', href: `${SITE}${pair.en}` }],
      ['link', { rel: 'alternate', hreflang: 'id', href: `${SITE}${pair.id}` }],
      ['link', { rel: 'alternate', hreflang: 'x-default', href: `${SITE}${pair.en}` }],
      ['link', { rel: 'alternate', type: 'text/markdown', href: mdHref, title: 'Markdown version' }],
      ['link', { rel: 'alternate', type: 'text/plain', href: `${SITE}/docs/llms.txt`, title: 'LLM context' }],
      ['link', { rel: 'sitemap', type: 'application/xml', title: 'RAnS Booking Documentation', href: `${SITE}/docs/sitemap.xml` }],
      ['meta', { name: 'description', content: description }],
      ['meta', { name: 'author', content: 'Rumah Anak Surga (RAnS) Semarang' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: canonical }],
      ['meta', { property: 'og:type', content: isHome ? 'website' : 'article' }],
      ['meta', { property: 'og:image', content: image }],
      ['meta', { property: 'og:image:secure_url', content: image }],
      ['meta', { property: 'og:image:alt', content: imageAlt }],
      ['meta', { property: 'og:image:type', content: 'image/png' }],
      ['meta', { property: 'og:image:width', content: '2400' }],
      ['meta', { property: 'og:image:height', content: '1260' }],
      ['meta', { property: 'og:logo', content: `${SITE}/assets/img/rans-logo.png` }],
      ['meta', { property: 'og:locale', content: lang.replace('-', '_') }],
      ['meta', { property: 'og:locale:alternate', content: locale === 'id' ? 'en_US' : 'id_ID' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ['meta', { name: 'twitter:image', content: image }],
      ['meta', { name: 'twitter:image:alt', content: imageAlt }],
      ['script', { type: 'application/ld+json' }, JSON.stringify(jsonLd)],
    ];
    if (is404) head.push(['meta', { name: 'robots', content: 'noindex,follow' }]);
    else head.push(['meta', { name: 'robots', content: 'index,follow,max-image-preview:large' }]);
    if (modified) head.push(['meta', { property: 'article:modified_time', content: modified }]);
    return head;
  },
  locales: {
    root: {
      label: 'English',
      lang: 'en-US',
      title: 'RAnS Booking Docs',
      description: 'Operational and technical documentation for the Rumah Anak Surga Semarang visit booking system.',
      themeConfig: {
        nav: navEn,
        sidebar: sidebarEn,
        editLink: {
          pattern: 'https://github.com/leonism/rans-booking/edit/main/docs/:path',
          text: 'Edit this page on GitHub',
        },
        lastUpdated: { text: 'Last updated', formatOptions: { dateStyle: 'medium' } },
        search: {
          provider: 'local',
          options: {
            translations: {
              button: { buttonText: 'Search docs', buttonAriaLabel: 'Search docs' },
              modal: {
                noResultsText: 'No results for',
                resetButtonTitle: 'Clear search',
                footer: { selectText: 'open', navigateText: 'navigate', closeText: 'close' },
              },
            },
          },
        },
        outline: { level: [2, 3], label: 'On this page' },
        docFooter: { prev: 'Previous', next: 'Next' },
        returnToTopLabel: 'Back to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light mode',
        darkModeSwitchTitle: 'Switch to dark mode',
      },
    },
    id: {
      label: 'Bahasa Indonesia',
      lang: 'id-ID',
      link: '/id/',
      title: 'RAnS Booking Docs',
      description: 'Dokumentasi operasional dan teknis sistem booking kunjungan Rumah Anak Surga Semarang.',
      themeConfig: {
        nav: navId,
        sidebar: sidebarId,
        editLink: {
          pattern: 'https://github.com/leonism/rans-booking/edit/main/docs/:path',
          text: 'Edit halaman ini di GitHub',
        },
        lastUpdated: { text: 'Terakhir diperbarui', formatOptions: { dateStyle: 'medium' } },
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
        returnToTopLabel: 'Kembali ke atas',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Tampilan',
        lightModeSwitchTitle: 'Ganti ke mode terang',
        darkModeSwitchTitle: 'Ganti ke mode gelap',
      },
    },
  },
  themeConfig: {
    logo: '/assets/img/rans-logo.png',
    siteTitle: 'RAnS Booking Docs',
    socialLinks: [],
    // VitePress enables local search only from this top-level block
    // (__VP_LOCAL_SEARCH__). Per-locale `search` below overrides the labels.
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Search docs', buttonAriaLabel: 'Search docs' },
          modal: {
            noResultsText: 'No results for',
            resetButtonTitle: 'Clear search',
            footer: { selectText: 'open', navigateText: 'navigate', closeText: 'close' },
          },
        },
      },
    },
    footer: {
      message: `<span class="rans-footer-social"><a href="https://github.com/leonism/rans-booking" target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></a><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" aria-label="Instagram" title="Instagram"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41-.56-.22-.96-.48-1.38-.9-.42-.42-.68-.82-.9-1.38-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07m0-2.16C8.74 0 8.33.02 7.05.07 5.78.13 4.9.33 4.14.63c-.79.31-1.46.72-2.13 1.38C1.35 2.68.94 3.35.63 4.14.33 4.9.13 5.78.07 7.05.02 8.33 0 8.74 0 12s.02 3.67.07 4.95c.06 1.28.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13.67.67 1.34 1.08 2.13 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.02 4.95-.07c1.28-.06 2.15-.26 2.91-.56.79-.31 1.46-.72 2.13-1.38.67-.67 1.08-1.34 1.38-2.13.3-.76.5-1.64.56-2.91.05-1.28.07-1.69.07-4.95s-.02-3.67-.07-4.95c-.06-1.28-.26-2.15-.56-2.91-.31-.79-.72-1.46-1.38-2.13C21.32 1.35 20.65.94 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.02 15.26 0 12 0m0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8m7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0"/></svg></a><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" aria-label="TikTok" title="TikTok"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07"/></svg></a><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" aria-label="YouTube" title="YouTube"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81M9.55 15.57V8.43L15.82 12l-6.27 3.57"/></svg></a><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" aria-label="Facebook" title="Facebook"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" stroke="none"><path d="M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.03 24 18.06 24 12.07"/></svg></a></span>RAnS Booking docs. Contact: <a href="https://wa.me/6281226057151">WhatsApp</a> · <a href="mailto:rans@rumahanaksurga.com">rans@rumahanaksurga.com</a>`,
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
