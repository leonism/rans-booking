import fs from 'fs';
import path from 'path';

const root = process.cwd();
const docsDir = path.join(root, 'docs');
const publicDir = path.join(root, 'public');
const docsPublicImgDir = path.join(docsDir, 'public', 'assets', 'img');
const srcImgDir = path.join(publicDir, 'assets', 'img');
const site = 'https://rans-booking.pages.dev';

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDirFiles(src: string, dest: string) {
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (entry.name === '.DS_Store' || entry.name === 'favicon_io.zip') continue;
    const srcPath = path.join(src, entry.name);
    fs.copyFileSync(srcPath, path.join(dest, entry.name));
  }
  // Use the canonical favicon used by app.
  const rootFavicon = path.join(publicDir, 'favicon.ico');
  if (fs.existsSync(rootFavicon)) fs.copyFileSync(rootFavicon, path.join(dest, 'favicon.ico'));
}

function rewriteReadme(md: string): string {
  return md
    .replaceAll('](./docs/', '](./')
    .replaceAll('](docs/', '](./')
    .replaceAll('](/public/assets/img/', '](/assets/img/')
    .replaceAll('(./docs/', '(./')
    .replaceAll('(docs/', '(./')
    .replaceAll('(/public/assets/img/', '(/assets/img/');
}

function walkDocs(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public') continue;
      out.push(...walkDocs(full, base));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      out.push(path.relative(base, full).replaceAll(path.sep, '/'));
    }
  }
  return out.sort();
}

function toRoute(rel: string): string {
  const noExt = rel.replace(/\.md$/, '');
  if (noExt === 'index') return '/docs/';
  if (noExt.toLowerCase() === 'readme') return '/docs/README';
  return `/docs/${noExt}`;
}

function xmlEscape(s: string) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

function buildSitemap(routes: string[]) {
  const urls = ['/', ...routes];
  const body = urls
    .map((route) => {
      const loc = `${site}${route}`;
      const priority = route === '/' ? '1.0' : route === '/docs/' ? '0.9' : '0.7';
      const changefreq = route === '/' ? 'weekly' : 'monthly';
      return `  <url>\n    <loc>${xmlEscape(loc)}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

function buildLlms(routes: string[]) {
  const key = [
    ['Docs Home', `${site}/docs/`],
    ['README', `${site}/docs/README`],
    ['Installation', `${site}/docs/INSTALLATION`],
    ['User Guide', `${site}/docs/USERGUIDE`],
    ['API', `${site}/docs/API`],
    ['Architecture', `${site}/docs/ARCHITECTURE`],
    ['FAQ', `${site}/docs/FAQ`],
    ['Authentication', `${site}/docs/AUTHENTICATION`],
  ];
  const lines = [
    '# RAnS Booking Docs',
    '',
    '> RAnS Booking is a visitor reservation and operations system for Rumah Anak Surga (RAnS) Semarang. Public booking wizard + admin portal, backed by Google Sheets + Google Apps Script (optional local Express).',
    '',
    '## Key docs',
    ...key.map(([name, url]) => `- [${name}](${url})`),
    '',
    '## All docs pages',
    ...routes.map((r) => `- ${site}${r}`),
    '',
    '## Notes',
    '- Public app: https://rans-booking.pages.dev/',
    '- Admin portal: https://rans-booking.pages.dev/buna/ (admin-only; not in public docs content).',
    '- Contact: rans@rumahanaksurga.com',
    ''
  ];
  return lines.join('\n');
}

function buildSecurityTxt() {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
  return [
    'Contact: mailto:rans@rumahanaksurga.com',
    'Preferred-Languages: id, en',
    `Expires: ${expires}`,
    'Canonical: https://rans-booking.pages.dev/.well-known/security.txt',
    'Policy: https://rans-booking.pages.dev/docs/SECURITY',
    ''
  ].join('\n');
}

// 1) README sync
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
fs.writeFileSync(path.join(docsDir, 'README.md'), rewriteReadme(readme), 'utf8');

// 2) Brand assets for docs
copyDirFiles(srcImgDir, docsPublicImgDir);

// 3) SEO files
const routes = walkDocs(docsDir).map(toRoute);
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemap(routes), 'utf8');
fs.writeFileSync(path.join(publicDir, 'llms.txt'), buildLlms(routes), 'utf8');
ensureDir(path.join(publicDir, '.well-known'));
fs.writeFileSync(path.join(publicDir, '.well-known', 'security.txt'), buildSecurityTxt(), 'utf8');

console.log(`[docs:sync] synced README, ${fs.readdirSync(docsPublicImgDir).length} assets, ${routes.length} doc routes`);
