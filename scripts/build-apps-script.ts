import { execSync } from 'node:child_process';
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

  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const buildTimestamp = `${dayNames[now.getDay()]}, ${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} ${Intl.DateTimeFormat().resolvedOptions().timeZone || 'local'}`;
  let buildNumber = '';
  try {
    buildNumber = execSync('git rev-list --count HEAD', { cwd: projectRoot, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    buildNumber = '';
  }
  const buildId = buildNumber
    ? `rans-gas-v${DEFAULT_CONFIG ? '2.3.0' : '0.0.0'}+build.${buildNumber}.${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
    : `rans-gas-v2.3.0+${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  const buildProgress = buildNumber
    ? `v2.3.0 build #${buildNumber} (${buildTimestamp})`
    : `v2.3.0 (${buildTimestamp})`;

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
