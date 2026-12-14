import React from 'react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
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
    description="Atur kanal/event email yang dikirim ke pengunjung."
    hint="Master toggle dan toggle per event untuk email pengunjung."
    defaultOpen
  >
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
        <div className="flex items-center justify-between gap-4">
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
              <span>{tr('Aktifkan email ke pengunjung')}</span>
              <InlineInfo label="Aktifkan email ke pengunjung" hint="Saklar utama untuk semua email transaksi ke pengunjung. Jika dimatikan, tidak ada email pengunjung yang dikirim meskipun event individual aktif. Gunakan saat maintenance komunikasi atau saat channel email belum siap." />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Master toggle untuk semua email pengunjung.')}</span>
          </span>
          <Switch
            checked={notificationSettings.visitorEnabled}
            onCheckedChange={(checked) => updateNotification({ visitorEnabled: checked })}
            aria-label={tr('Aktifkan email ke pengunjung')}
          />
        </div>
      </div>

      <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Event notifikasi</p>
          <p className="mt-0.5 text-xs text-slate-500">{tr('Pilih email transaksi yang perlu dikirim ke pengunjung.')}</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {visitorEventLabels.map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr(item.label)}</span>
                  <InlineInfo label={item.label} hint={item.hint} />
                </span>
                <span className="block text-xs leading-snug text-slate-500">{tr(item.desc)}</span>
              </span>
              <Switch
                checked={notificationSettings.visitorEvents[item.key] !== false}
                onCheckedChange={(checked) =>
                  updateNotification({
                    visitorEvents: { ...notificationSettings.visitorEvents, [item.key]: checked }
                  })
                }
                aria-label={tr(item.label)}
                disabled={!notificationSettings.visitorEnabled}
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  </SectionCard>
  );
};
