import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('docs');
const enFiles = fs.readdirSync(root).filter((f) => f.endsWith('.md')).sort();
const missing = [];
for (const f of enFiles) {
  const idPath = path.join(root, 'id', f);
  if (!fs.existsSync(idPath)) missing.push(f);
}
const concepts = path.join(root, 'concepts');
if (fs.existsSync(concepts)) {
  for (const f of fs.readdirSync(concepts).filter((x) => x.endsWith('.md'))) {
    const idPath = path.join(root, 'id', 'concepts', f);
    if (!fs.existsSync(idPath)) missing.push(`concepts/${f}`);
  }
}
if (missing.length) {
  console.error('Missing Indonesian docs counterparts:');
  for (const m of missing) console.error(`- ${m}`);
  process.exit(1);
}
console.log(`docs i18n parity ok (${enFiles.length} root docs checked)`);
