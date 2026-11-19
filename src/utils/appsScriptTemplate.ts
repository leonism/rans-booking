import source from './appsScriptTemplate.gs?raw';
import { DEFAULT_CONFIG } from '../data/mockDatabase';
import { renderAppsScriptSource } from './appsScriptRenderer';

/**
 * Generates the ready-to-deploy Google Apps Script source for the dashboard.
 *
 * The canonical code lives in `appsScriptTemplate.gs`; `google-apps-script/Code.gs`
 * is generated from the same file by `npm run build:gas`, so the preview, the
 * copied code and the CI-deployed script can never drift apart.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = ''): string {
  return renderAppsScriptSource(source, {
    sheetId,
    adminEmail,
    defaults: DEFAULT_CONFIG
  });
}
