import React from 'react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { SectionGroup } from '@/src/components/admin/config/shared/SectionGroup';
import { Switch } from '@/src/components/ui/switch';
import { visitorEventLabels } from '@/src/components/admin/config/email-notifications/constants';
import type { SystemConfig } from '@/src/types/booking';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

type NotificationSettings = NonNullable<SystemConfig['notificationSettings']>;

interface VisitorNotificationsCardProps {
  notificationSettings: NotificationSettings;
  updateNotification: (patch: Partial<NotificationSettings>) => void;
}

export const VisitorNotificationsCard: React.FC<VisitorNotificationsCardProps> = ({ notificationSettings, updateNotification }) => {
  const tr = useAdminGlossary();
  return (
  <SectionCard
    id="visitor-notifications"
    title="Notifikasi Pengunjung"
    description="Pilih email apa saja yang dikirim ke pengunjung."
    hint="Saklar utama mematikan semua email pengunjung. Event di bawah bisa diatur satu per satu."
    defaultOpen
  >
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-3 dark:border-slate-700/80 dark:bg-slate-800/40">
        <span className="min-w-0">
          <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
            <span>{tr('Kirim email ke pengunjung')}</span>
            <InlineInfo label="Kirim email ke pengunjung" hint="Saklar utama untuk semua email pengunjung. Jika mati, tidak ada email pengunjung yang dikirim." />
          </span>
          <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{tr('Matikan untuk menghentikan semua email pengunjung.')}</span>
        </span>
        <Switch
          checked={notificationSettings.visitorEnabled}
          onCheckedChange={(checked) => updateNotification({ visitorEnabled: checked })}
          aria-label={tr('Kirim email ke pengunjung')}
        />
      </div>

      <SectionGroup label={tr('Jenis email pengunjung')} helper={tr('Aktifkan hanya notifikasi yang memang perlu diterima pengunjung.')}>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {visitorEventLabels.map((item) => (
          <div key={item.key} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
            <span className="min-w-0 pr-3">
              <span className="flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300">
                <span>{tr(item.label)}</span>
                <InlineInfo label={item.label} hint={item.hint} />
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{tr(item.desc)}</span>
            </span>
            <Switch
              checked={notificationSettings.visitorEvents[item.key] !== false}
              onCheckedChange={(checked) => updateNotification({
                visitorEvents: { ...notificationSettings.visitorEvents, [item.key]: checked }
              })}
              disabled={!notificationSettings.visitorEnabled}
              aria-label={tr(item.label)}
            />
          </div>
        ))}
      </div>
      </SectionGroup>
    </div>
  </SectionCard>
  );
};