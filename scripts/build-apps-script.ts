import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { DEFAULT_CONFIG } from '../src/data/mockDatabase';
import { renderAppsScriptSource } from '../src/utils/appsScriptRenderer';

/**
 * Generates google-apps-script/Code.gs by concatenating `src/utils/gas/*.gs`
 * modules in filename order and rendering deployment-specific placeholders.
 *
 * Environment overrides:
 *   SPREADSHEET_ID  Spreadsheet ID for standalone scripts
 *   ADMIN_EMAIL     Admin notification address
 */
function main() {
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
  const gasDir = `${projectRoot}src/utils/gas`;
  const outputPath = `${projectRoot}google-apps-script/Code.gs`;

  const modules = readdirSync(gasDir)
    .filter((name) => name.endsWith('.gs'))
    .sort();
  if (modules.length === 0) {
    throw new Error(`No GAS modules found in ${gasDir}`);
  }
  const source = modules.map((name) => readFileSync(`${gasDir}/${name}`, 'utf8')).join('');

  const rendered = renderAppsScriptSource(source, {
    sheetId: process.env.SPREADSHEET_ID || '',
    adminEmail: process.env.ADMIN_EMAIL || DEFAULT_CONFIG.contactEmail,
    defaults: DEFAULT_CONFIG
  });

  writeFileSync(outputPath, rendered, 'utf8');
  console.log(`Generated ${outputPath} (${rendered.length} bytes, ${modules.length} modules)`);
}

main();
