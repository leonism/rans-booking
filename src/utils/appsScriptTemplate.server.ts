import { DEFAULT_CONFIG } from '../data/mockDatabase';
import { renderAppsScriptSource } from './appsScriptRenderer';
import { loadGasTemplateSource } from './gasTemplateNode';

const source = loadGasTemplateSource();

/**
 * Node-side variant used by `server.ts`. The browser variant assembles the
 * same template from `src/utils/gas/*.gs` modules.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = ''): string {
  return renderAppsScriptSource(source, {
    sheetId,
    adminEmail,
    defaults: DEFAULT_CONFIG
  });
}
