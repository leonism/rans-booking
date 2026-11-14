import React from 'react';
import type { SystemConfig } from '../../../types/booking';
import { WebhookSettings } from './WebhookSettings';
import { SpreadsheetIdSection } from './SpreadsheetIdSection';
import { AppsScriptCodeBlock } from './AppsScriptCodeBlock';
import { TroubleshootingGuide } from './TroubleshootingGuide';

interface SheetsTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<boolean>;
}

export const SheetsTab: React.FC<SheetsTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Integrasi Database Google Sheets & Apps Script
          </h2>
          <p className="text-xs text-slate-500">
            Gunakan Google Spreadsheet gratis sebagai basis data permanen dan Google Workspace (Gmail + Calendar) untuk notifikasi otomatis.
          </p>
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
