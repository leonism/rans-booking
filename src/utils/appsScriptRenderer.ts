import type { SystemConfig } from '../types/booking';

export interface AppsScriptRenderOptions {
  sheetId?: string;
  adminEmail?: string;
  defaults: SystemConfig;
}

export interface AppsScriptFile {
  /** File name to use inside the Apps Script project, e.g. `01-Setup.gs`. */
  name: string;
  content: string;
}

/** `// @gas-file 02-Router.gs` — splits the canonical source into project files. */
const FILE_MARKER = /^\/\/\s*@gas-file\s+(\S+)\s*$/;

/**
 * Removes the split markers so a single-file deployment stays byte-clean.
 * Markers are plain comments, so keeping them would be harmless, but the
 * generated `Code.gs` should match what admins see in older documentation.
 */
export function stripAppsScriptFileMarkers(source: string): string {
  return source
    .split('\n')
    .filter(line => !FILE_MARKER.test(line.trim()))
    .join('\n');
}

/**
 * Splits the canonical source into the files that are pasted into a Google
 * Apps Script project. Every `.gs` file in a project shares one global scope
 * and one Web App deployment, so this is purely an authoring convenience.
 */
export function splitAppsScriptFiles(source: string): AppsScriptFile[] {
  const files: AppsScriptFile[] = [];
  let current: AppsScriptFile | null = null;

  for (const line of source.split('\n')) {
    const match = FILE_MARKER.exec(line.trim());
    if (match) {
      current = { name: match[1], content: '' };
      files.push(current);
      continue;
    }
    if (!current) {
      current = { name: 'Code.gs', content: '' };
      files.push(current);
    }
    current.content += `${line}\n`;
  }

  return files.map(file => ({
    name: file.name,
    content: `${file.content.replace(/^\n+/, '').replace(/\s+$/, '')}\n`
  }));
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
