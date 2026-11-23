import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import { renderAppsScriptSource } from '@/src/utils/appsScriptRenderer';

const modules = import.meta.glob('./gas/*.gs', {
  eager: true,
  query: '?raw',
  import: 'default'
}) as Record<string, string>;

const source = Object.keys(modules)
  .sort()
  .map((path) => modules[path])
  .join('');

/**
 * Generates the ready-to-deploy Google Apps Script source for the dashboard.
 *
 * The canonical backend lives in `src/utils/gas/*.gs` (concatenated in filename
 * order). `google-apps-script/Code.gs` is generated from the same modules by
 * `npm run build:gas`, so preview, copied code and deployed script stay in sync.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = ''): string {
  return renderAppsScriptSource(source, {
    sheetId,
    adminEmail,
    defaults: DEFAULT_CONFIG
  });
}
