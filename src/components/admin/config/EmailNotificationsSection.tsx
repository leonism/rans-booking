import React, { useMemo, useState } from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizeAutomationSettings, normalizeCalendarEventSettings, normalizeNotificationSettings } from '@/src/data/mockDatabase';
import { VisitorNotificationsCard } from '@/src/components/admin/config/email-notifications/VisitorNotificationsCard';
import { AutomationBehaviorCard } from '@/src/components/admin/config/email-notifications/AutomationBehaviorCard';
import { AdminNotificationsCard } from '@/src/components/admin/config/email-notifications/AdminNotificationsCard';
import { CalendarSettingsCard } from '@/src/components/admin/config/email-notifications/CalendarSettingsCard';
import { Tabs } from '@/src/components/ui/Tabs';
import { useI18n } from '@/src/i18n/LanguageContext';

interface EmailNotificationsSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
}

type NotifSubTab = 'visitor' | 'admin' | 'automation' | 'calendar';

export const EmailNotificationsSection: React.FC<EmailNotificationsSectionProps> = ({
  localConfig,
  setLocalConfig,
  onTestCalendarConnection
}) => {
  const { t } = useI18n();
  const [activeSubTab, setActiveSubTab] = useState<NotifSubTab>('visitor');
  const notificationSettings = useMemo(
    () => normalizeNotificationSettings(localConfig.notificationSettings, localConfig),
    [localConfig.notificationSettings, localConfig.emailNotificationVisitor, localConfig.emailNotificationAdmin]
  );
  const calendarSettings = useMemo(
    () => normalizeCalendarEventSettings(localConfig.calendarSettings, localConfig),
    [localConfig.calendarSettings, localConfig.location]
  );
  const automationSettings = useMemo(
    () => normalizeAutomationSettings(localConfig.automationSettings, localConfig),
    [localConfig.automationSettings, localConfig.thankYouDelayHours, localConfig.reminderLeadHours]
  );
  const [recipientDraft, setRecipientDraft] = useState('');
  const [calendarTest, setCalendarTest] = useState<{ testing: boolean; ok?: boolean; message?: string }>({ testing: false });

  const updateNotification = (patch: Partial<typeof notificationSettings>) => {
    setLocalConfig((prev) => {
      const current = normalizeNotificationSettings(prev.notificationSettings, prev);
      const next = normalizeNotificationSettings({ ...current, ...patch }, { ...prev, ...patch });
      return {
        ...prev,
        notificationSettings: next,
        emailNotificationVisitor: next.visitorEnabled,
        emailNotificationAdmin: next.adminEnabled
      };
    });
  };

  const updateAutomation = (patch: Partial<typeof automationSettings>) => {
    setLocalConfig((prev) => {
      const current = normalizeAutomationSettings(prev.automationSettings, prev);
      const next = normalizeAutomationSettings({ ...current, ...patch }, prev);
      return { ...prev, automationSettings: next };
    });
  };

  const updateCalendar = (patch: Partial<typeof calendarSettings>) => {
    setLocalConfig((prev) => {
      const current = normalizeCalendarEventSettings(prev.calendarSettings, prev);
      return { ...prev, calendarSettings: normalizeCalendarEventSettings({ ...current, ...patch }, prev) };
    });
  };

  const handleTestCalendarConnection = async () => {
    if (!onTestCalendarConnection) {
      setCalendarTest({
        testing: false,
        ok: false,
        message: 'Tes koneksi kalender tersedia saat admin terhubung ke Google Apps Script webhook.'
      });
      return;
    }
    setCalendarTest({ testing: true });
    try {
      const result = await onTestCalendarConnection(calendarSettings.calendarId);
      setCalendarTest({ testing: false, ok: result.ok, message: result.message });
    } catch (err) {
      setCalendarTest({
        testing: false,
        ok: false,
        message: err instanceof Error ? err.message : 'Gagal menguji koneksi kalender.'
      });
    }
  };

  const addRecipient = () => {
    const email = recipientDraft.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    if (notificationSettings.adminRecipients.includes(email)) {
      setRecipientDraft('');
      return;
    }
    updateNotification({ adminRecipients: [...notificationSettings.adminRecipients, email].slice(0, 20) });
    setRecipientDraft('');
  };

  const tabs: Array<{ id: NotifSubTab; label: string }> = [
    { id: 'visitor', label: String(t('admin.configSections.visitorNotificationsTitle')) },
    { id: 'admin', label: String(t('admin.configSections.adminNotificationsTitle')) },
    { id: 'automation', label: String(t('admin.configSections.automationTitle')) },
    { id: 'calendar', label: String(t('admin.configSections.calendarSettingsTitle')) },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      <Tabs selectedKey={activeSubTab} onSelectionChange={(key) => setActiveSubTab(key as NotifSubTab)}>
        <Tabs.ListContainer className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
          <Tabs.List aria-label={String(t('admin.nav.notifications'))} className="flex min-w-max flex-nowrap items-center gap-1" indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary">
            {tabs.map((tab) => {
              const isActive = activeSubTab === tab.id;
              return (
                <Tabs.Tab key={tab.id} id={tab.id} className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-[length:var(--text-13)] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}>
                  {tab.label}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>

      <div key={activeSubTab} className="animate-enter space-y-4 sm:space-y-5">
        {activeSubTab === 'visitor' && (
          <VisitorNotificationsCard notificationSettings={notificationSettings} updateNotification={updateNotification} />
        )}
        {activeSubTab === 'admin' && (
          <AdminNotificationsCard
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            notificationSettings={notificationSettings}
            updateNotification={updateNotification}
            recipientDraft={recipientDraft}
            setRecipientDraft={setRecipientDraft}
            addRecipient={addRecipient}
          />
        )}
        {activeSubTab === 'automation' && (
          <AutomationBehaviorCard
            localConfig={localConfig}
            setLocalConfig={setLocalConfig}
            automationSettings={automationSettings}
            updateAutomation={updateAutomation}
          />
        )}
        {activeSubTab === 'calendar' && (
          <CalendarSettingsCard
            localConfig={localConfig}
            calendarSettings={calendarSettings}
            updateCalendar={updateCalendar}
            calendarTest={calendarTest}
            onTestCalendarConnection={handleTestCalendarConnection}
          />
        )}
      </div>
    </div>
  );
};
