import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DEFAULT_CONFIG } from '../data/mockDatabase';
import {
  renderAppsScriptSource,
  splitAppsScriptFiles,
  stripAppsScriptFileMarkers,
  type AppsScriptFile
} from './appsScriptRenderer';

const source = readFileSync(fileURLToPath(new URL('./appsScriptTemplate.gs', import.meta.url)), 'utf8');

/**
 * Node-side variant used by `server.ts`. The browser variant imports the
 * template through Vite's `?raw` loader instead.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = ''): string {
  const rendered = renderAppsScriptSource(source, {
    sheetId,
    adminEmail,
    defaults: DEFAULT_CONFIG
  });
  return stripAppsScriptFileMarkers(rendered);
}

/** Per-section `.gs` files for projects that prefer smaller paste targets. */
export function generateAppsScriptFiles(sheetId: string = '', adminEmail: string = ''): AppsScriptFile[] {
  return splitAppsScriptFiles(
    renderAppsScriptSource(source, {
      sheetId,
      adminEmail,
      defaults: DEFAULT_CONFIG
    })
  );
}
