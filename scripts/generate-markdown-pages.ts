import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const docsSrc = join(root, 'docs');
const docsOut = join(root, 'public', 'docs');
const publicDir = join(root, 'public');
const distDir = join(root, 'dist');
const site = 'https://rans-booking.pages.dev';
const searchIndexPath = join(distDir, '.well-known', 'search-index.json');

const agentYaml = [
  'agent:',
  '  endpoint: "' + site + '/.well-known/search?q={query}"',
  '  instructions: "Search public RAnS Booking pages and documentation using the q query parameter."',
  '  method: GET',
  '  documentation: "' + site + '/docs/AI_AGENT"',
].join('\n');

const agentFrontMatter = '---\n' + agentYaml + '\n---\n\n';

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === '.vitepress' || name === 'node_modules' || name === '.DS_Store') continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function ensureDir(file: string) {
  mkdirSync(dirname(file), { recursive: true });
}

function withAgentFrontMatter(markdown: string): string {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return agentFrontMatter + markdown;
  if (/^agent:\s*$/m.test(match[1])) return markdown;

  const frontMatter = match[1].trimEnd();
  const remainder = markdown.slice(match[0].length).replace(/^\r?\n/, '');
  return '---\n' + frontMatter + '\n' + agentYaml + '\n---\n\n' + remainder;
}

function stripMarkdown(markdown: string): string {
  return markdown
    .replace(/^---\r?\n[\s\S]*?\r?\n---\s*/m, '')
    .replace(/^\s*\[!NOTE\]|^\s*\[!TIP\]|^\s*\[!WARNING\]/gm, '')
    .replace(/^\s*<details[^>]*>|^\s*<summary[^>]*>|^\s*<\/(?:details|summary)>/gim, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 $2')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}[-*_]{3,}\s*$/gm, ' ')
    .replace(/^\x60{3,}[^\n]*\n|^\x60{3,}\s*$/gm, ' ')
    .replace(/[\x60*_~]/g, '')
    .replace(/[|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleFromMarkdown(markdown: string, fallback: string): string {
  const withoutFrontMatter = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\s*/m, '');
  const heading = withoutFrontMatter.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (heading) return heading.replace(/\s+#*$/, '');
  return fallback
    .replace(/\.md$/i, '')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function docsRoute(relativePath: string): string {
  const clean = relativePath
    .replace(/^public\//, '')
    .replace(/(^|\/)index\.md$/, '$1')
    .replace(/\.md$/, '');
  if (!clean) return '/docs/';
  const encoded = clean.split('/').filter(Boolean).map(encodeURIComponent).join('/');
  return '/docs/' + encoded + (relativePath.endsWith('/index.md') ? '/' : '');
}

function localeOf(relativePath: string): 'en' | 'id' {
  return relativePath.startsWith('id/') ? 'id' : 'en';
}

// 1) Copy public Markdown twins for all VitePress documentation pages.
const docFiles = existsSync(docsSrc)
  ? walk(docsSrc).filter((file) => file.endsWith('.md') && !relative(docsSrc, file).startsWith('public/'))
  : [];
const docTargets = [docsOut, join(distDir, 'docs')].filter(existsSync);
const searchEntries: Array<{ title: string; path: string; locale: string; source: string; content: string }> = [];

for (const file of docFiles) {
  const relativePath = relative(docsSrc, file).replaceAll('\\', '/');
  const markdown = readFileSync(file, 'utf8');
  const title = titleFromMarkdown(markdown, relativePath);
  const content = stripMarkdown(markdown);
  const path = docsRoute(relativePath);

  if (content.length > 0) {
    searchEntries.push({ title, path, locale: localeOf(relativePath), source: 'documentation', content });
  }

  for (const target of docTargets) {
    const destination = join(target, relativePath);
    ensureDir(destination);
    writeFileSync(destination, withAgentFrontMatter(markdown));
  }
}
if (docTargets.length) console.log('[markdown] copied ' + docFiles.length + ' documentation Markdown pages to ' + docTargets.length + ' target(s)');

// 2) Static Markdown for the public SPA and the agent skill.
const homeMd = [
  '# RAnS Booking',
  '',
  'Rumah Anak Surga (RAnS) Semarang visit booking system.',
  '',
  '- Website: ' + site + '/',
  '- API docs: ' + site + '/docs/API',
  '- AI agent docs: ' + site + '/docs/AI_AGENT',
  '- OpenAPI: ' + site + '/docs/openapi.yaml',
  '',
  '## What this site does',
  '',
  'RAnS Booking lets visitors check availability, submit a visit reservation, and receive confirmation details. Admins manage bookings, capacity, calendar exceptions, notifications, and audit logs.',
  '',
  '## Public API',
  '',
  '- GET /api/config: public configuration',
  '- GET /api/slots?date=YYYY-MM-DD: slot availability',
  '- POST /api/bookings: create booking (returns confirmation code)',
  '- POST /api/public/bookings/lookup: lookup by bookingId + confirmationCode',
  '- POST /api/public/bookings/reschedule: reschedule by bookingId + confirmationCode',
  '- POST /api/public/bookings/cancel: cancel by bookingId + confirmationCode',
  '',
  'For full details see ' + site + '/docs/AI_AGENT',
].join('\n');

for (const target of [distDir].filter(existsSync)) {
  const destination = join(target, 'index.md');
  ensureDir(destination);
  writeFileSync(destination, withAgentFrontMatter(homeMd));
}

searchEntries.push({
  title: 'RAnS Booking',
  path: '/',
  locale: 'id',
  source: 'website',
  content: stripMarkdown(homeMd),
});

const skillPath = join(publicDir, '.well-known', 'agent-skills', 'booking-api', 'SKILL.md');
if (existsSync(skillPath)) {
  const skill = readFileSync(skillPath, 'utf8');
  searchEntries.push({
    title: 'RAnS Booking API Agent Skill',
    path: '/.well-known/agent-skills/booking-api/SKILL.md',
    locale: 'en',
    source: 'agent-skill',
    content: stripMarkdown(skill),
  });
}

const llmsPath = join(docsSrc, 'public', 'llms.txt');
if (existsSync(llmsPath)) {
  const llms = readFileSync(llmsPath, 'utf8');
  searchEntries.push({
    title: 'RAnS Booking Documentation Index',
    path: '/docs/llms.txt',
    locale: 'en',
    source: 'documentation-index',
    content: stripMarkdown(llms),
  });
}

const openApiPath = join(docsSrc, 'public', 'openapi.yaml');
if (existsSync(openApiPath)) {
  const openApi = readFileSync(openApiPath, 'utf8');
  searchEntries.push({
    title: 'RAnS Booking OpenAPI Specification',
    path: '/docs/openapi.yaml',
    locale: 'en',
    source: 'api-reference',
    content: openApi.replace(/^\s*#/gm, '').replace(/\s+/g, ' ').trim(),
  });
}

// Preserve the existing admin Markdown twin without adding it to public search results.
const bunaAgentFrontMatter = [
  '---',
  'agent:',
  '  endpoint: https://rans-booking.pages.dev/.well-known/search?q={query}',
  '  instructions: Search site content with q parameter; returns markdown results.',
  '  method: GET',
  '  documentation: https://rans-booking.pages.dev/docs/openapi.yaml',
  '---',
  '',
  '',
].join('\n');
const bunaMd = [
  '# RAnS Booking Admin',
  '',
  'Admin portal for RAnS Booking.',
  '',
  '- URL: https://rans-booking.pages.dev/buna/',
  '- Sign-in: Google Sign-In (authorized admin accounts only)',
  '- Docs: https://rans-booking.pages.dev/docs/USERGUIDE',
  '',
  'This page is a client-side application. Use a browser for the full admin interface.',
].join('\n');

for (const target of [distDir].filter(existsSync)) {
  const destination = join(target, 'buna', 'index.md');
  ensureDir(destination);
  writeFileSync(destination, bunaAgentFrontMatter + bunaMd + '\n');
}

// 3) Generate one static index consumed by the site-wide Pages Function.
ensureDir(searchIndexPath);
writeFileSync(searchIndexPath, JSON.stringify({
  version: 1,
  generatedAt: new Date().toISOString(),
  entries: searchEntries,
}));
console.log('[search] generated site-wide index with ' + searchEntries.length + ' entries');
