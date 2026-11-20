import React from 'react';
import { Database } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { Skeleton } from '../../ui/skeleton';
import { WebhookSettings } from './WebhookSettings';
import { SpreadsheetIdSection } from './SpreadsheetIdSection';
import { AppsScriptCodeBlock } from './AppsScriptCodeBlock';
import { TroubleshootingGuide } from './TroubleshootingGuide';

interface SheetsTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  hasUnsavedChanges?: boolean;
  isLoading?: boolean;
  readOnly?: boolean;
}

export const SheetsTab: React.FC<SheetsTabProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  hasUnsavedChanges = false,
  isLoading = false,
  readOnly = false
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label="Memuat pengaturan sheets">
        <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:space-y-5 md:p-6">
          <div className="space-y-2">
            <Skeleton className="h-5 w-60" />
            <Skeleton className="h-3 w-80 max-w-full" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="space-y-2 rounded-xl border border-slate-200/70 p-4">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:space-y-5 md:p-6">
        <div>
          <h2 className="flex items-center gap-2 font-jakarta text-[20px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:text-base md:font-semibold md:leading-tight md:tracking-tight">
            <Database className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Google Sheets & Apps Script</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Hubungkan Spreadsheet sebagai basis data dan Apps Script untuk notifikasi otomatis.
          </p>
          {readOnly && (
            <p className="mt-1.5 text-xs font-medium text-sky-700">
              Mode hanya-baca: pengaturan koneksi tidak dapat disimpan.
            </p>
          )}
          {!readOnly && hasUnsavedChanges && (
            <p className="mt-1.5 text-xs font-medium text-amber-700">Ada perubahan koneksi yang belum disimpan.</p>
          )}
        </div>

        <WebhookSettings
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
          readOnly={readOnly}
        />

        <SpreadsheetIdSection
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
          readOnly={readOnly}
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
