import type { SystemConfig } from '@/src/types/booking';

export interface AppsScriptRenderOptions {
  sheetId?: string;
  adminEmail?: string;
  defaults: SystemConfig;
}

/**
 * Renders the canonical Apps Script source with deployment-specific values.
 *
 * Kept free of Vite/Node specific APIs so it can be used by the browser bundle,
 * the Express server and the build script.
 */
export function renderAppsScriptSource(source: string, options: AppsScriptRenderOptions): string {
  const defaults: SystemConfig = {
    ...options.defaults,
    googleSheetWebhookUrl: '',
    googleSheetId: options.sheetId || options.defaults.googleSheetId || '',
    contactEmail: options.adminEmail || options.defaults.contactEmail,
    updatedAt: undefined
  };

  const defaultConfigJson = JSON.stringify(
    defaults,
    (_key, value) => (value === undefined ? undefined : value),
    2
  );

  return source
    .replace(/%%SPREADSHEET_ID_JSON%%/g, () => JSON.stringify(options.sheetId || ''))
    .replace(
      /%%ADMIN_EMAIL_JSON%%/g,
      () => JSON.stringify(options.adminEmail || options.defaults.contactEmail || 'optikalbahari@gmail.com')
    )
    .replace(/%%DEFAULT_CONFIG_JSON%%/g, () => defaultConfigJson);
}
