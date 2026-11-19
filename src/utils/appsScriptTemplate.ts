import source from './appsScriptTemplate.gs?raw';
import { DEFAULT_CONFIG } from '../data/mockDatabase';
import {
  renderAppsScriptSource,
  splitAppsScriptFiles,
  stripAppsScriptFileMarkers,
  type AppsScriptFile
} from './appsScriptRenderer';

/**
 * Generates the ready-to-deploy Google Apps Script source for the dashboard.
 *
 * The canonical code lives in `appsScriptTemplate.gs`; `google-apps-script/Code.gs`
 * is generated from the same file by `npm run build:gas`, so the preview, the
 * copied code and the CI-deployed script can never drift apart.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = ''): string {
  const rendered = renderAppsScriptSource(source, {
    sheetId,
    adminEmail,
    defaults: DEFAULT_CONFIG
  });
  return stripAppsScriptFileMarkers(rendered);
}

/**
 * Same code as `generateAppsScriptCode`, split into the per-section `.gs` files
 * that can be pasted into an Apps Script project one at a time.
 */
export function generateAppsScriptFiles(sheetId: string = '', adminEmail: string = ''): AppsScriptFile[] {
  return splitAppsScriptFiles(
    renderAppsScriptSource(source, {
      sheetId,
      adminEmail,
      defaults: DEFAULT_CONFIG
    })
  );
}
