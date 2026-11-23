import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import { renderAppsScriptSource } from '@/src/utils/appsScriptRenderer';
import { loadGasTemplateSource } from '@/src/utils/gasTemplateNode';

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
