import React from 'react';
import { Plus, X } from 'lucide-react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { adminEventLabels } from '@/src/components/admin/config/email-notifications/constants';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow';
import type { SystemConfig } from '@/src/types/booking';
import { CONFIG_CONTROL_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

type NotificationSettings = NonNullable<SystemConfig['notificationSettings']>;

interface AdminNotificationsCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  notificationSettings: NotificationSettings;
  updateNotification: (patch: Partial<NotificationSettings>) => void;
  recipientDraft: string;
  setRecipientDraft: React.Dispatch<React.SetStateAction<string>>;
  addRecipient: () => void;
}

export const AdminNotificationsCard: React.FC<AdminNotificationsCardProps> = ({
  localConfig, setLocalConfig, notificationSettings, updateNotification, recipientDraft, setRecipientDraft, addRecipient
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const approvalWorkflow = normalizeApprovalWorkflow(localConfig.approvalWorkflow);
  return (
    <SectionCard
      id="admin-notifications"
      title={String(t('admin.configSections.adminNotificationsTitle'))}
      description={String(t('admin.configSections.adminNotificationsDesc'))}
      hint="Email kontak utama tetap digunakan; Anda dapat menambah penerima tambahan."
      defaultOpen
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>{tr('Aktifkan email ke admin')}</span>
                <InlineInfo label="Aktifkan email ke admin" hint="Saklar utama untuk notifikasi operasional ke pengurus. Jika dimatikan, alert reservasi baru/SLA/ringkasan harian tidak dikirim. Email kontak utama dan penerima tambahan tetap tersimpan untuk digunakan saat diaktifkan kembali." />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Master toggle untuk semua notifikasi admin.')}</span>
            </span>
            <Switch
              checked={notificationSettings.adminEnabled}
              onCheckedChange={(checked) => updateNotification({ adminEnabled: checked })}
              aria-label={tr('Aktifkan email ke admin')}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Event notifikasi</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Pilih notifikasi operasional yang perlu dikirim ke tim pengurus.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {adminEventLabels.map((item) => {
                const isSla = item.key === 'pendingSla';
                const slaHours = approvalWorkflow.pendingSlaNotifyHours || 0;
                return (
                  <div key={item.key} className={`rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5${isSla ? ' sm:col-span-2' : ''}`}>
                    <label className="flex items-center justify-between gap-3">
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                          <span>{tr(item.label)}</span>
                          <InlineInfo label={item.label} hint={item.hint} />
                        </span>
                        <span className="block text-xs leading-snug text-slate-500">{tr(item.desc)}</span>
                      </span>
                      <Switch
                        checked={notificationSettings.adminEvents[item.key] !== false}
                        onCheckedChange={(checked) =>
                          updateNotification({
                            adminEvents: { ...notificationSettings.adminEvents, [item.key]: checked }
                          })
                        }
                        aria-label={tr(item.label)}
                        disabled={!notificationSettings.adminEnabled}
                      />
                    </label>
                    {isSla ? (
                      <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-200/80 pt-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:items-end">
                        <div>
                          <LabelHint
                            label="Ambang SLA (Jam)"
                            hint="Kirim notifikasi jika reservasi Menunggu melebihi ambang jam ini. 0 = nonaktif. Diproses saat otomasi harian Google Apps Script (mode webhook)."
                          />
                          <NativeSelect
                            value={String(slaHours)}
                            onChange={(e) => {
                              const nextHours = Math.max(0, Math.floor(Number(e.target.value) || 0));
                              setLocalConfig((prev) => {
                                const current = normalizeApprovalWorkflow(prev.approvalWorkflow);
                                return {
                                  ...prev,
                                  approvalWorkflow: { ...current, pendingSlaNotifyHours: nextHours }
                                };
                              });
                            }}
                            disabled={!notificationSettings.adminEnabled || notificationSettings.adminEvents.pendingSla === false}
                            className={CONFIG_SELECT_ALIGN_CLASS}
                          >
                            {[0, 1, 2, 4, 8, 12, 24, 48, 72, 96, 120, 168].map((h) => (
                              <NativeSelectOption key={h} value={h}>
                                {h === 0 ? '0 Jam (nonaktif)' : `${h} jam`}
                              </NativeSelectOption>
                            ))}
                          </NativeSelect>
                        </div>
                        <p className="text-[length:var(--text-11)] leading-snug text-slate-500 sm:pb-2">{tr('Toggle di atas mengontrol event; ambang jam ini menentukan kapan pengingat SLA dikirim ke penerima admin.')}</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Penerima</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Tambahkan koordinator lain yang perlu menerima notifikasi admin.')}</p>
            </div>
            <LabelHint label="Penerima admin tambahan" hint="Email kontak utama organisasi (dari Konten Publik > Profil & Kontak) selalu menerima notifikasi admin. Tambahkan alamat lain di sini untuk koordinator/pengurus tambahan. Maks. 20 penerima; duplikat otomatis diabaikan." />
            <div className="flex gap-2">
              <input
                type="email"
                value={recipientDraft}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRecipientDraft(e.target.value)}
                placeholder={tr('admin@contoh.org')}
                className={`${CONFIG_CONTROL_CLASS} min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={addRecipient}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                <Plus className="h-3.5 w-3.5" /> {tr('Tambah')}
              </button>
            </div>
            {notificationSettings.adminRecipients.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {notificationSettings.adminRecipients.map((email) => (
                  <span key={email} className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                    <span className="truncate">{email}</span>
                    <button
                      type="button"
                      onClick={() => updateNotification({ adminRecipients: notificationSettings.adminRecipients.filter((e) => e !== email) })}
                      className="shrink-0 rounded-full p-0.5 hover:bg-slate-200"
                      aria-label={`Hapus ${email}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-3 py-3 text-xs leading-snug text-slate-500">
                Belum ada penerima tambahan. Email kontak utama tetap dipakai.
              </div>
            )}
          </div>
        </div>
      </div>
    </SectionCard>
  );
};
