import React from 'react';
import { Check, CheckCircle2, Loader2, RotateCcw, Save, Settings } from 'lucide-react';
import type { DataMode, SystemConfig } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { AvailabilitySection } from '@/src/components/admin/config/AvailabilitySection';
import { SpecialEventDaysSection } from '@/src/components/admin/config/SpecialEventDaysSection';
import { BlockedDatesSection } from '@/src/components/admin/config/BlockedDatesSection';
import { EmailNotificationsSection } from '@/src/components/admin/config/EmailNotificationsSection';
import { IdentityFormSection } from '@/src/components/admin/config/IdentityFormSection';
import { PublicContentSection } from '@/src/components/admin/config/PublicContentSection';
import { ProfileContactSection } from '@/src/components/admin/config/ProfileContactSection';
import { QuotaLimitsSection } from '@/src/components/admin/config/QuotaLimitsSection';
import { ReservationFlowSection } from '@/src/components/admin/config/ReservationFlowSection';
import { ReservationAutomationSection } from '@/src/components/admin/config/ReservationAutomationSection';
import { SecurityDisplaySection } from '@/src/components/admin/config/SecurityDisplaySection';
import { SheetsTab } from '@/src/components/admin/sheets/SheetsTab';
import { EmailsTab } from '@/src/components/admin/emails/EmailsTab';
import { Tabs } from '@/src/components/ui/Tabs';
import { getConfigSubTabs, type ConfigScope, type ConfigSubTab, useConfigTab } from '@/src/components/admin/config/useConfigTab';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

export type { ConfigSubTab } from '@/src/components/admin/config/useConfigTab';

interface ConfigTabProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  onCancelChanges?: () => void;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
  onSendTestEmail: (subject: string, body: string, additionalRecipients?: string[]) => Promise<{ ok: boolean; message: string }>;
  canSendTestEmail?: boolean;
  hasUnsavedChanges?: boolean;
  dataMode?: DataMode | null;
  isLoading?: boolean;
  readOnly?: boolean;
  requestedSubTab?: ConfigSubTab | null;
  onRequestedSubTabHandled?: () => void;
  scope?: ConfigScope;
  title?: string;
  subtitle?: string;
}

export const ConfigTab: React.FC<ConfigTabProps> = ({
  localConfig, setLocalConfig, onUpdateConfig, onCancelChanges, onTestCalendarConnection,
  onSendTestEmail, canSendTestEmail = true,
  hasUnsavedChanges = false, dataMode = null, isLoading = false, readOnly = false,
  requestedSubTab = null, onRequestedSubTabHandled, scope = 'all', title, subtitle
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const tabs = getConfigSubTabs(scope);
  const { saveState, activeSubTab, setActiveSubTab, handleSaveConfig, resetSaveState } = useConfigTab({
    localConfig, setLocalConfig, onUpdateConfig, requestedSubTab, onRequestedSubTabHandled,
    allowedSubTabs: tabs.map((tab) => tab.id)
  });
  const resolvedTitle = title || String(t('admin.config.title'));
  const resolvedSubtitle = subtitle || String(t('admin.config.subtitle'));

  const handleCancel = () => {
    onCancelChanges?.();
    resetSaveState();
  };

  if (isLoading) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label={tr('Memuat konfigurasi')}>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <Skeleton className="h-10 w-28 rounded-xl" />
          </div>
          <div className="flex gap-2 overflow-hidden">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9 w-28 shrink-0 rounded-lg" />)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2"><Skeleton className="h-4 w-32" /><Skeleton className="h-11 w-full rounded-xl" /></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className={`min-w-0 ${!readOnly && !(hasUnsavedChanges && saveState !== 'success') ? 'hidden md:block' : ''}`}>
          <div className="hidden md:block">
            <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              <Settings className="h-4 w-4 text-brand-dark" aria-hidden="true" />
              <span>{resolvedTitle}</span>
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
              {resolvedSubtitle}
            </p>
          </div>
          {readOnly && <p className="text-xs font-medium text-sky-700 md:mt-1.5">{String(t('admin.config.readOnly'))}</p>}
          {!readOnly && hasUnsavedChanges && saveState !== 'success' && <p className="text-xs font-semibold text-red-600 md:mt-1.5 [animation:attention-blink_0.8s_ease-in-out_2]">{String(t('admin.config.unsaved'))}</p>}
        </div>
        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={handleCancel}
            disabled={readOnly || saveState === 'saving' || !hasUnsavedChanges}
            title={tr(readOnly ? 'Akun hanya-baca tidak dapat mengubah konfigurasi.' : !hasUnsavedChanges ? 'Tidak ada perubahan untuk dibatalkan.' : 'Batalkan perubahan yang belum disimpan')}
            className={[
              'inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5',
              'text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150',
              'hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
              'active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
              'sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100',
            ].join(' ')}
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{String(t('admin.config.cancel'))}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSaveConfig()}
            disabled={saveState === 'saving' || readOnly}
            aria-busy={saveState === 'saving' || saveState === 'slow' || undefined}
            title={readOnly ? tr('Akun hanya-baca tidak dapat menyimpan konfigurasi.') : undefined}
            className={[
              'inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5',
              'text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150',
              'focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60',
              'sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100',
              saveState === 'success' ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-700' : 'bg-brand-primary hover:bg-brand-dark focus-visible:outline-brand-primary',
            ].join(' ')}
          >
            {saveState === 'saving' || saveState === 'slow' ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : saveState === 'success' ? <Check key="success" className="h-4 w-4 shrink-0 animate-pop" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{saveState === 'slow' ? String(t('admin.config.savingSlow')) : saveState === 'saving' ? String(t('admin.config.saving')) : saveState === 'success' ? String(t('admin.config.saved')) : String(t('admin.config.save'))}</span>
          </button>
        </div>
      </div>

      <div aria-live="polite" className="space-y-2">
        {saveState === 'success' && (
          <div role="status" className="flex animate-fade items-start gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-200/70">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{String(t(dataMode === 'webhook' ? 'admin.common.savedWebhook' : dataMode === 'api' ? 'admin.common.savedApi' : 'admin.common.savedLocal'))}</span>
          </div>
        )}
        {saveState === 'slow' && (
          <div role="status" className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900 ring-1 ring-amber-200/70">
            {String(t('admin.config.savingSlow'))}
          </div>
        )}
        {saveState === 'offline' && (
          <div role="alert" className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-900 ring-1 ring-amber-200/70">
            {String(t('admin.common.offline'))}
          </div>
        )}
        {saveState === 'error' && (
          <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-800 ring-1 ring-red-200/70">
            {String(t('admin.common.saveError'))}
          </div>
        )}
      </div>

      <Tabs selectedKey={activeSubTab} onSelectionChange={(key) => setActiveSubTab(key as ConfigSubTab)}>
        <Tabs.ListContainer className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
          <Tabs.List
            aria-label={resolvedTitle}
            className="flex min-w-max flex-nowrap items-center gap-1"
            indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary"
          >
            {tabs.map(tab => {
              const isActive = activeSubTab === tab.id;
              const labelKeyMap: Record<string, string> = { 'security-display': 'admin.config.subtabs.security', 'special-events': 'admin.config.subtabs.specialEvents', 'blocked-dates': 'admin.config.subtabs.blockedDates', 'reservation-automation': 'admin.config.subtabs.reservationAutomation', 'admin-notifications': 'admin.config.subtabs.adminNotifications', 'calendar-settings': 'admin.config.subtabs.calendarSettings', 'public-whatsapp': 'admin.config.subtabs.publicWhatsapp', 'profile-contact': 'admin.config.subtabs.profileContact' };
              const labelKey = labelKeyMap[tab.id] || `admin.config.subtabs.${tab.id}`;
              return (
                <Tabs.Tab key={tab.id} id={tab.id} className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-[length:var(--text-13)] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}>
                  {String(t(labelKey))}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>


      <div key={activeSubTab} className="animate-enter pt-1">
        {activeSubTab === 'availability' && <AvailabilitySection localConfig={localConfig} setLocalConfig={setLocalConfig} onUpdateConfig={onUpdateConfig} />}
        {activeSubTab === 'special-events' && <SpecialEventDaysSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen />}
        {activeSubTab === 'blocked-dates' && <BlockedDatesSection localConfig={localConfig} setLocalConfig={setLocalConfig} onUpdateConfig={onUpdateConfig} />}
        {activeSubTab === 'reservation' && <ReservationFlowSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'reservation-automation' && <ReservationAutomationSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'quota' && <QuotaLimitsSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'identity' && <IdentityFormSection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'notifications' && <EmailNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} onTestCalendarConnection={onTestCalendarConnection} mode="visitor" />}
        {activeSubTab === 'admin-notifications' && <EmailNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} onTestCalendarConnection={onTestCalendarConnection} mode="admin" />}
        {activeSubTab === 'automation' && <EmailNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} onTestCalendarConnection={onTestCalendarConnection} mode="automation" />}
        {activeSubTab === 'calendar-settings' && <EmailNotificationsSection localConfig={localConfig} setLocalConfig={setLocalConfig} onTestCalendarConnection={onTestCalendarConnection} mode="calendar" />}
        {activeSubTab === 'emails' && <EmailsTab embedded localConfig={localConfig} setLocalConfig={setLocalConfig} onUpdateConfig={onUpdateConfig} onSendTestEmail={onSendTestEmail} hasUnsavedChanges={hasUnsavedChanges} dataMode={dataMode} readOnly={readOnly} canSendTest={canSendTestEmail} />}
        {activeSubTab === 'public' && <PublicContentSection localConfig={localConfig} setLocalConfig={setLocalConfig} mode="public" />}
        {activeSubTab === 'public-whatsapp' && <PublicContentSection localConfig={localConfig} setLocalConfig={setLocalConfig} mode="whatsapp" />}
        {activeSubTab === 'profile-contact' && (
          <div className="space-y-4 sm:space-y-5">
            <PublicContentSection localConfig={localConfig} setLocalConfig={setLocalConfig} mode="links" />
            <ProfileContactSection localConfig={localConfig} setLocalConfig={setLocalConfig} defaultOpen={false} />
          </div>
        )}
        {activeSubTab === 'security-display' && <SecurityDisplaySection localConfig={localConfig} setLocalConfig={setLocalConfig} />}
        {activeSubTab === 'sheets' && <SheetsTab localConfig={localConfig} setLocalConfig={setLocalConfig} onUpdateConfig={onUpdateConfig} hasUnsavedChanges={hasUnsavedChanges} isLoading={isLoading} readOnly={readOnly} />}
      </div>
    </div>
  );
};
