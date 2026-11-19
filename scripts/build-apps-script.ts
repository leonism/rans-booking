import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { DEFAULT_CONFIG } from '../src/data/mockDatabase';
import { renderAppsScriptSource } from '../src/utils/appsScriptRenderer';

/**
 * Generates google-apps-script/Code.gs from the canonical template.
 *
 * Environment overrides:
 *   SPREADSHEET_ID  Spreadsheet ID for standalone scripts
 *   ADMIN_EMAIL     Admin notification address
 */
function main() {
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
  const templatePath = `${projectRoot}src/utils/appsScriptTemplate.gs`;
  const outputPath = `${projectRoot}google-apps-script/Code.gs`;

  const source = readFileSync(templatePath, 'utf8');
  const rendered = renderAppsScriptSource(source, {
    sheetId: process.env.SPREADSHEET_ID || '',
    adminEmail: process.env.ADMIN_EMAIL || DEFAULT_CONFIG.contactEmail,
    defaults: DEFAULT_CONFIG
  });

  writeFileSync(outputPath, rendered, 'utf8');
  console.log(`Generated ${outputPath} (${rendered.length} bytes)`);
}

main();
