import React from 'react';
import { Database } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { WebhookSettings } from './WebhookSettings';
import { SpreadsheetIdSection } from './SpreadsheetIdSection';
import { AppsScriptCodeBlock } from './AppsScriptCodeBlock';
import { TroubleshootingGuide } from './TroubleshootingGuide';

interface SheetsTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
  hasUnsavedChanges?: boolean;
}

export const SheetsTab: React.FC<SheetsTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  hasUnsavedChanges = false
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-4 h-4 text-brand-dark" aria-hidden="true" />
            <span>Integrasi Database Google Sheets & Apps Script</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Gunakan Google Spreadsheet gratis sebagai basis data permanen dan Google Workspace (Gmail + Calendar) untuk notifikasi otomatis.
          </p>
          {hasUnsavedChanges && (
            <p className="mt-1.5 text-2xs font-semibold text-amber-700">
              Ada perubahan koneksi/data sheet yang belum disimpan.
            </p>
          )}
        </div>

        <WebhookSettings
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
        />

        <SpreadsheetIdSection
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
        />

        <AppsScriptCodeBlock
          googleSheetId={localConfig.googleSheetId}
          contactEmail={localConfig.contactEmail}
        />

        <TroubleshootingGuide />
      </div>
    </div>
  );
};
