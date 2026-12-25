import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('docs');
const idRoot = path.join(root, 'id');

function collectMarkdown(directory, relative = '') {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() && !entry.isFile()) continue;
    if (entry.isDirectory()) {
      if (entry.name === '.vitepress' || entry.name === 'public' || entry.name === 'id') continue;
      files.push(...collectMarkdown(path.join(directory, entry.name), path.join(relative, entry.name)));
      continue;
    }
    if (entry.name.endsWith('.md')) files.push(path.join(relative, entry.name));
  }
  return files;
}

const enFiles = collectMarkdown(root).sort();
const missing = enFiles.filter((relative) => !fs.existsSync(path.join(idRoot, relative)));

if (missing.length) {
  console.error('Missing Indonesian documentation counterparts:');
  for (const file of missing) console.error(`- ${file}`);
  process.exit(1);
}

console.log(`docs i18n route parity ok (${enFiles.length} English Markdown files checked recursively)`);
