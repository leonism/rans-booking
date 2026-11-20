import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/**
 * Loads the canonical Apps Script template by concatenating `src/utils/gas/*.gs`
 * in filename order. Used by the build script, server, and tests.
 */
export function loadGasTemplateSource(): string {
  const dir = fileURLToPath(new URL('./gas', import.meta.url));
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.gs'))
    .sort();
  if (files.length === 0) {
    throw new Error(`No GAS modules found in ${dir}`);
  }
  return files.map((name) => readFileSync(`${dir}/${name}`, 'utf8')).join('');
}
