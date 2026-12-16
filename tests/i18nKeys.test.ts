import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { en } from '../src/i18n/en';
import { id } from '../src/i18n/id';

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? sourceFiles(path) : /\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

test('literal translation paths exist in both locales', () => {
  for (const file of sourceFiles('src')) {
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(/["']((?:admin|wizard|manage|common|home)\.[\w.]+)["']/g)) {
      const path = match[1];
      for (const [language, dictionary] of Object.entries({ en, id })) {
        const value = path.split('.').reduce<unknown>((current, key) =>
          current && typeof current === 'object' ? (current as Record<string, unknown>)[key] : undefined, dictionary);
        assert.notEqual(value, undefined, `${file}: missing ${language} translation ${path}`);
      }
    }
  }
});
