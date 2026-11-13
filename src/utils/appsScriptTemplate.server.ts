import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DEFAULT_CONFIG } from '../data/mockDatabase';
import { renderAppsScriptSource } from './appsScriptRenderer';

const source = readFileSync(fileURLToPath(new URL('./appsScriptTemplate.gs', import.meta.url)), 'utf8');

/**
 * Node-side variant used by `server.ts`. The browser variant imports the
 * template through Vite's `?raw` loader instead.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = ''): string {
  return renderAppsScriptSource(source, {
    sheetId,
    adminEmail,
    defaults: DEFAULT_CONFIG
  });
}
