import type { SystemConfig } from '@/src/types/booking';

export interface AppsScriptRenderOptions {
  sheetId?: string;
  adminEmail?: string;
  defaults: SystemConfig;
  buildId?: string;
  buildTimestamp?: string;
  buildProgress?: string;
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

  const buildId = options.buildId || `rans-gas-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  const buildTimestamp = options.buildTimestamp || new Date().toISOString();
  const buildProgress = options.buildProgress || buildId;

  return source
    .replace(/%%SPREADSHEET_ID_JSON%%/g, () => JSON.stringify(options.sheetId || ''))
    .replace(
      /%%ADMIN_EMAIL_JSON%%/g,
      () => JSON.stringify(options.adminEmail || options.defaults.contactEmail || 'ransbookingsystem@gmail.com')
    )
    .replace(/%%DEFAULT_CONFIG_JSON%%/g, () => defaultConfigJson)
    .replace(/%%BUILD_ID_JSON%%/g, () => JSON.stringify(buildId))
    .replace(/%%BUILD_TIMESTAMP_JSON%%/g, () => JSON.stringify(buildTimestamp))
    .replace(/%%BUILD_PROGRESS_JSON%%/g, () => JSON.stringify(buildProgress));
}
