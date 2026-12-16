import React, { useMemo, useState } from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizeAutomationSettings, normalizeCalendarEventSettings, normalizeNotificationSettings } from '@/src/data/mockDatabase';
import { VisitorNotificationsCard } from '@/src/components/admin/config/email-notifications/VisitorNotificationsCard';
import { AutomationBehaviorCard } from '@/src/components/admin/config/email-notifications/AutomationBehaviorCard';
import { AdminNotificationsCard } from '@/src/components/admin/config/email-notifications/AdminNotificationsCard';
import { CalendarSettingsCard } from '@/src/components/admin/config/email-notifications/CalendarSettingsCard';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

type NotifMode = 'visitor' | 'admin' | 'automation' | 'calendar';

interface EmailNotificationsSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
  mode?: NotifMode;
}

export const EmailNotificationsSection: React.FC<EmailNotificationsSectionProps> = ({
  localConfig,
  setLocalConfig,
  onTestCalendarConnection,
  mode = 'visitor',
}) => {
  const tr = useAdminGlossary();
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
        emailNotificationAdmin: next.adminEnabled,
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
        message: tr('Tes koneksi kalender tersedia saat admin terhubung ke Google Apps Script webhook.'),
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
        message: err instanceof Error ? err.message : 'Gagal menguji koneksi kalender.',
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

  return (
    <div className="space-y-4 sm:space-y-5">
      {mode === 'visitor' && (
        <VisitorNotificationsCard notificationSettings={notificationSettings} updateNotification={updateNotification} />
      )}
      {mode === 'admin' && (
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
      {mode === 'automation' && (
        <AutomationBehaviorCard
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          automationSettings={automationSettings}
          updateAutomation={updateAutomation}
        />
      )}
      {mode === 'calendar' && (
        <CalendarSettingsCard
          localConfig={localConfig}
          calendarSettings={calendarSettings}
          updateCalendar={updateCalendar}
          calendarTest={calendarTest}
          onTestCalendarConnection={handleTestCalendarConnection}
        />
      )}
    </div>
  );
};
