import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { DEFAULT_CONFIG } from '../src/data/mockDatabase';
import {
  renderAppsScriptSource,
  splitAppsScriptFiles,
  stripAppsScriptFileMarkers
} from '../src/utils/appsScriptRenderer';

/**
 * Generates the Google Apps Script output from the canonical template:
 *
 *   google-apps-script/Code.gs          single file, easiest to paste
 *   google-apps-script/modules/*.gs     same code split per section
 *
 * Both are interchangeable — every `.gs` file inside one Apps Script project
 * shares the same global scope and the same Web App deployment.
 *
 * Environment overrides:
 *   SPREADSHEET_ID  Spreadsheet ID for standalone scripts
 *   ADMIN_EMAIL     Admin notification address
 */
function main() {
  const projectRoot = fileURLToPath(new URL('..', import.meta.url));
  const templatePath = `${projectRoot}src/utils/appsScriptTemplate.gs`;
  const outputPath = `${projectRoot}google-apps-script/Code.gs`;
  const modulesDir = `${projectRoot}google-apps-script/modules`;

  const source = readFileSync(templatePath, 'utf8');
  const rendered = renderAppsScriptSource(source, {
    sheetId: process.env.SPREADSHEET_ID || '',
    adminEmail: process.env.ADMIN_EMAIL || DEFAULT_CONFIG.contactEmail,
    defaults: DEFAULT_CONFIG
  });

  const code = stripAppsScriptFileMarkers(rendered);
  writeFileSync(outputPath, code, 'utf8');
  console.log(`Generated ${outputPath} (${code.length} bytes)`);

  // Rebuild the modules directory so removed sections do not linger.
  rmSync(modulesDir, { recursive: true, force: true });
  mkdirSync(modulesDir, { recursive: true });

  const files = splitAppsScriptFiles(rendered);
  for (const file of files) {
    writeFileSync(`${modulesDir}/${file.name}`, file.content, 'utf8');
  }

  const totalBytes = files.reduce((sum, file) => sum + file.content.length, 0);
  const summary = files.map(file => `${file.name} (${file.content.length})`).join(', ');
  console.log(`Generated ${modulesDir} — ${files.length} files, ${totalBytes} bytes total`);
  console.log(`  ${summary}`);
}

main();
