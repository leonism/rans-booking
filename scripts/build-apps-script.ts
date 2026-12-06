import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import { renderAppsScriptSource } from '@/src/utils/appsScriptRenderer';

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

  // Build metadata must be a pure function of the sources, otherwise the
  // committed Code.gs can never match a CI regeneration (clock, timezone and
  // git history all differ per machine).
  const version = (source.match(/var APP_VERSION = "([^"]+)"/) || [, '0.0.0'])[1];
  const sourceHash = createHash('sha256').update(source).digest('hex').slice(0, 12);
  const buildId = `rans-gas-v${version}+${sourceHash}`;
  const buildTimestamp = `${version} source ${sourceHash}`;
  const buildProgress = `v${version} build ${sourceHash}`;

  const rendered = renderAppsScriptSource(source, {
    sheetId: process.env.SPREADSHEET_ID || '',
    adminEmail: process.env.ADMIN_EMAIL || DEFAULT_CONFIG.contactEmail,
    defaults: DEFAULT_CONFIG,
    buildId,
    buildTimestamp,
    buildProgress
  });

  writeFileSync(outputPath, rendered, 'utf8');
  console.log(`Generated ${outputPath} (${rendered.length} bytes, ${modules.length} modules)`);
}

main();
