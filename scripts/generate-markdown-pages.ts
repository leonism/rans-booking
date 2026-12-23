import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const docsSrc = join(root, 'docs');
const docsOut = join(root, 'public', 'docs');
const publicDir = join(root, 'public');
const distDir = join(root, 'dist');

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === '.vitepress' || name === 'node_modules' || name === '.DS_Store') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

function ensureDir(file: string) {
  mkdirSync(dirname(file), { recursive: true });
}

// 1) Copy docs markdown sources next to built docs HTML so /docs/X.md exists.
const docTargets = [docsOut, join(distDir, 'docs')].filter(existsSync);
if (existsSync(docsSrc)) {
  for (const file of walk(docsSrc)) {
    if (!file.endsWith('.md')) continue;
    const rel = relative(docsSrc, file);
    for (const target of docTargets) {
      const dest = join(target, rel);
      ensureDir(dest);
      cpSync(file, dest);
    }
  }
  if (docTargets.length) console.log(`[markdown] copied docs markdown sources to ${docTargets.length} target(s)`);
}

// 2) Static markdown for SPA routes.
const agentFrontMatter = `---
agent:
  endpoint: https://rans-booking.pages.dev/.well-known/search?q={query}
  instructions: Search site content with q parameter; returns markdown results.
  method: GET
  documentation: https://rans-booking.pages.dev/docs/openapi.yaml
---

`;

const homeMd = `# RAnS Booking

Rumah Anak Surga (RAnS) Semarang visit booking system.

- Website: https://rans-booking.pages.dev/
- Admin: https://rans-booking.pages.dev/buna/
- API docs: https://rans-booking.pages.dev/docs/API
- AI agent docs: https://rans-booking.pages.dev/docs/AI_AGENT
- OpenAPI: https://rans-booking.pages.dev/docs/openapi.yaml

## What this site does

RAnS Booking lets visitors check availability, submit a visit reservation, and receive confirmation details. Admins manage bookings, capacity, calendar exceptions, notifications, and audit logs.

## Public API

- \`GET /api/config\` — public configuration
- \`GET /api/slots?date=YYYY-MM-DD\` — slot availability
- \`POST /api/bookings\` — create booking (returns confirmation code)
- \`POST /api/public/bookings/lookup\` — lookup by bookingId + confirmationCode
- \`POST /api/public/bookings/reschedule\` — reschedule by bookingId + confirmationCode
- \`POST /api/public/bookings/cancel\` — cancel by bookingId + confirmationCode

For full details see https://rans-booking.pages.dev/docs/AI_AGENT
`;

const bunaMd = `# RAnS Booking Admin

Admin portal for RAnS Booking.

- URL: https://rans-booking.pages.dev/buna/
- Sign-in: Google Sign-In (authorized admin accounts only)
- Docs: https://rans-booking.pages.dev/docs/USERGUIDE

This page is a client-side application. Use a browser for the full admin interface.
`;

const homeMdWithAgent = agentFrontMatter + homeMd;
const bunaMdWithAgent = agentFrontMatter + bunaMd;

const targets = [distDir].filter(existsSync);
for (const [rel, content] of [['index.md', homeMdWithAgent], ['buna/index.md', bunaMdWithAgent]] as const) {
  for (const target of targets) {
    const dest = join(target, rel);
    ensureDir(dest);
    writeFileSync(dest, content);
  }
}
console.log(`[markdown] generated SPA markdown pages in ${targets.length} target(s)`);
