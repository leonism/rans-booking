import React, { useId, useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Info, Loader2, PlugZap, Plus, X } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow';
import { getDefaultAutomationSettings, normalizeAutomationSettings, normalizeCalendarEventSettings, normalizeNotificationSettings } from '@/src/data/mockDatabase';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

const LabelHint: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <span>{label}</span>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${label}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

const InlineInfo: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
  <Tooltip placement="top">
    <TooltipTrigger>
      <button
        type="button"
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
        aria-label={`Info: ${label}`}
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </TooltipTrigger>
    <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
      {hint}
    </TooltipContent>
  </Tooltip>
);

const CollapsibleCard: React.FC<{
  title: string;
  description?: string;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, description, hint, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">{title}</h3>
            {hint ? <InlineInfo label={title} hint={hint} /> : null}
          </div>
          {description ? <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">{description}</p> : null}
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? `Sembunyikan ${title}` : `Tampilkan ${title}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>
      {open ? <div id={contentId} className="space-y-4 px-4 pb-4 sm:space-y-5 sm:px-5 sm:pb-5">{children}</div> : null}
    </section>
  );
};

interface EmailNotificationsSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onTestCalendarConnection?: (calendarId?: string) => Promise<{ ok: boolean; message: string; calendarName?: string }>;
}

const visitorEventLabels: Array<{ key: keyof NonNullable<SystemConfig['notificationSettings']>['visitorEvents']; label: string; desc: string }> = [
  { key: 'pendingRegistration', label: 'Registrasi diterima / menunggu', desc: 'Email saat reservasi dibuat dan masih menunggu.' },
  { key: 'approval', label: 'Persetujuan', desc: 'Email saat reservasi disetujui.' },
  { key: 'scheduleChange', label: 'Perubahan jadwal', desc: 'Email saat jadwal reservasi diubah admin.' },
  { key: 'rejection', label: 'Penolakan', desc: 'Email saat reservasi ditolak.' },
  { key: 'reminder', label: 'Pengingat kunjungan', desc: 'Email pengingat sebelum waktu kunjungan.' },
  { key: 'thankYou', label: 'Ucapan terima kasih', desc: 'Email tindak lanjut setelah kunjungan selesai.' }
];

const adminEventLabels: Array<{ key: keyof NonNullable<SystemConfig['notificationSettings']>['adminEvents']; label: string; desc: string }> = [
  { key: 'newBooking', label: 'Reservasi baru', desc: 'Notifikasi ke admin saat ada reservasi baru.' },
  { key: 'pendingSla', label: 'Pengingat SLA menunggu', desc: 'Notifikasi jika reservasi menunggu melewati ambang SLA.' },
  { key: 'dailyDigest', label: 'Ringkasan harian', desc: 'Satu email ringkasan kunjungan hari ini dan reservasi menunggu (dikirim oleh otomasi harian).' }
];

export const EmailNotificationsSection: React.FC<EmailNotificationsSectionProps> = ({
  localConfig,
  setLocalConfig,
  onTestCalendarConnection
}) => {
  const notificationSettings = useMemo(
    () => normalizeNotificationSettings(localConfig.notificationSettings, localConfig),
    [localConfig.notificationSettings, localConfig.emailNotificationVisitor, localConfig.emailNotificationAdmin]
  );
  const calendarSettings = useMemo(() => normalizeCalendarEventSettings(localConfig.calendarSettings, localConfig), [localConfig.calendarSettings, localConfig.location]);
  const automationSettings = useMemo(
    () => normalizeAutomationSettings(localConfig.automationSettings, localConfig),
    [localConfig.automationSettings, localConfig.thankYouDelayHours, localConfig.reminderLeadHours]
  );
  const approvalWorkflow = useMemo(
    () => normalizeApprovalWorkflow(localConfig.approvalWorkflow),
    [localConfig.approvalWorkflow]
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

  return (
    <div className="space-y-4 sm:space-y-5">
      <CollapsibleCard
        title="Notifikasi Pengunjung"
        description="Atur kanal/event email yang dikirim ke pengunjung."
        hint="Master toggle dan toggle per event untuk email pengunjung."
        defaultOpen
      >
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
          <div className="flex items-start justify-between gap-4">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900">Aktifkan email ke pengunjung</span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">Master toggle untuk semua email pengunjung.</span>
            </span>
            <Switch
              checked={notificationSettings.visitorEnabled}
              onCheckedChange={(checked) => updateNotification({ visitorEnabled: checked })}
              aria-label="Aktifkan email ke pengunjung"
            />
          </div>
          <div className="mt-3 space-y-2">
            {visitorEventLabels.map((item) => (
              <label key={item.key} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200/80 px-3 py-2">
                <span className="min-w-0">
                  <span className="block text-xs font-medium text-slate-800 sm:text-[13px]">{item.label}</span>
                  <span className="block text-xs text-slate-500">{item.desc}</span>
                </span>
                <Switch
                  checked={notificationSettings.visitorEvents[item.key] !== false}
                  onCheckedChange={(checked) =>
                    updateNotification({
                      visitorEvents: { ...notificationSettings.visitorEvents, [item.key]: checked }
                    })
                  }
                  aria-label={item.label}
                  disabled={!notificationSettings.visitorEnabled}
                />
              </label>
            ))}
          </div>
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Notifikasi Admin"
        description="Atur penerima dan event notifikasi untuk pengurus/admin."
        hint="Email kontak utama tetap digunakan; Anda dapat menambah penerima tambahan."
        defaultOpen={false}
      >
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900">Aktifkan email ke admin</span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">Master toggle untuk notifikasi admin.</span>
            </span>
            <Switch
              checked={notificationSettings.adminEnabled}
              onCheckedChange={(checked) => updateNotification({ adminEnabled: checked })}
              aria-label="Aktifkan email ke admin"
            />
          </div>
          <div className="space-y-2">
            {adminEventLabels.map((item) => {
              const isSla = item.key === 'pendingSla';
              const slaHours = approvalWorkflow.pendingSlaNotifyHours || 0;
              return (
                <div key={item.key} className="rounded-lg border border-slate-200/80 px-3 py-2">
                  <label className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block text-xs font-medium text-slate-800 sm:text-[13px]">{item.label}</span>
                      <span className="block text-xs text-slate-500">{item.desc}</span>
                    </span>
                    <Switch
                      checked={notificationSettings.adminEvents[item.key] !== false}
                      onCheckedChange={(checked) =>
                        updateNotification({
                          adminEvents: { ...notificationSettings.adminEvents, [item.key]: checked }
                        })
                      }
                      aria-label={item.label}
                      disabled={!notificationSettings.adminEnabled}
                    />
                  </label>
                  {isSla ? (
                    <div className="mt-2 border-t border-slate-100 pt-2">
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
                        className="min-h-10 h-10 rounded-xl border-slate-200 text-sm shadow-none"
                      >
                        {[0, 1, 2, 4, 8, 12, 24, 48, 72, 96, 120, 168].map((h) => (
                          <NativeSelectOption key={h} value={h}>
                            {h === 0 ? '0 Jam (nonaktif)' : `${h} jam`}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                      <p className="mt-1 text-[11px] leading-snug text-slate-500">
                        Toggle di atas mengontrol event; ambang jam ini menentukan kapan pengingat SLA dikirim ke penerima admin.
                      </p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
          <div>
            <LabelHint label="Penerima admin tambahan" hint="Email kontak utama (Identitas) otomatis disertakan. Tambahkan alamat lain untuk menerima notifikasi admin." />
            <div className="flex gap-2">
              <input
                type="email"
                value={recipientDraft}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setRecipientDraft(e.target.value)}
                placeholder="admin@contoh.org"
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
              <button
                type="button"
                onClick={addRecipient}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            </div>
            {notificationSettings.adminRecipients.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {notificationSettings.adminRecipients.map((email) => (
                  <span key={email} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                    {email}
                    <button
                      type="button"
                      onClick={() => updateNotification({ adminRecipients: notificationSettings.adminRecipients.filter((e) => e !== email) })}
                      className="rounded-full p-0.5 hover:bg-slate-200"
                      aria-label={`Hapus ${email}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">Belum ada penerima tambahan. Email kontak utama tetap dipakai.</p>
            )}
          </div>
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Otomasi & Waktu"
        description="Atur pengingat, jeda penyelesaian otomatis, dan perilaku ucapan terima kasih."
        hint="Pengaturan waktu otomasi. Mode penyelesaian (manual/otomatis) diatur di Alur Reservasi; ambang SLA admin diatur di Notifikasi Admin."
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
          <div>
            <LabelHint label="Pengingat Sebelum (Jam)" hint="Waktu kirim pengingat sebelum kunjungan (legacy lead hours)." />
            <NativeSelect
              value={localConfig.reminderLeadHours}
              onChange={(e) => {
                const v = Number(e.target.value);
                setLocalConfig((prev) => ({
                  ...prev,
                  reminderLeadHours: v,
                  automationSettings: normalizeAutomationSettings({ ...(prev.automationSettings || {}), reminderEnabled: v > 0 }, { ...prev, reminderLeadHours: v })
                }));
              }}
            >
              {Array.from(new Set([0, 1, 2, 3, 6, 12, 24, 48, 72, 168, localConfig.reminderLeadHours ?? 0]))
                .filter((v) => v >= 0 && v <= 168)
                .sort((a, b) => a - b)
                .map((hours) => (
                  <NativeSelectOption key={hours} value={hours}>{hours === 0 ? '0 Jam (tidak aktif)' : `${hours} Jam sebelum kunjungan`}</NativeSelectOption>
                ))}
            </NativeSelect>
          </div>
          <div>
            <LabelHint label="Jeda Penyelesaian Otomatis (Jam)" hint="Waktu setelah kunjungan berakhir sebelum reservasi disetujui otomatis menjadi Selesai (mode otomatis)." />
            <NativeSelect
              value={automationSettings.autoCompleteGraceHours}
              onChange={(e) => {
                const v = Number(e.target.value);
                setLocalConfig((prev) => ({
                  ...prev,
                  thankYouDelayHours: v,
                  automationSettings: normalizeAutomationSettings({ ...(prev.automationSettings || getDefaultAutomationSettings(prev)), autoCompleteGraceHours: v }, prev)
                }));
              }}
            >
              {Array.from(new Set([0, 1, 2, 3, 4, 6, 12, 24, 48, 72, 168, automationSettings.autoCompleteGraceHours]))
                .filter((v) => v >= 0 && v <= 720)
                .sort((a, b) => a - b)
                .map((hours) => (
                  <NativeSelectOption key={hours} value={hours}>{hours === 0 ? '0 Jam' : `${hours} Jam setelah kunjungan`}</NativeSelectOption>
                ))}
            </NativeSelect>
          </div>
        </div>

        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3">
          <label className="flex items-start justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-900">Kirim pengingat kunjungan</span>
              <span className="block text-xs text-slate-500">Memerlukan lead time &gt; 0 dan event pengingat pengunjung aktif.</span>
            </span>
            <Switch
              checked={automationSettings.reminderEnabled}
              onCheckedChange={(checked) => updateAutomation({ reminderEnabled: checked })}
              aria-label="Kirim pengingat kunjungan"
            />
          </label>
          <label className="flex items-start justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-900">Kirim ucapan terima kasih</span>
              <span className="block text-xs text-slate-500">Dapat dimatikan untuk menonaktifkan tindak lanjut otomatis/manual.</span>
            </span>
            <Switch
              checked={automationSettings.thankYouEnabled}
              onCheckedChange={(checked) => updateAutomation({ thankYouEnabled: checked })}
              aria-label="Kirim ucapan terima kasih"
            />
          </label>
          <div>
            <LabelHint label="Jangan kirim terima kasih untuk status" hint="Pilih status/outcome yang tidak boleh menerima email terima kasih." />
            <div className="flex flex-wrap gap-2">
              {(['pending', 'approved', 'declined', 'completed', 'cancelled', 'no_show'] as const).map((status) => {
                const checked = automationSettings.thankYouDisabledStatuses.includes(status);
                return (
                  <label key={status} className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${checked ? 'border-slate-300 bg-slate-100 text-slate-800' : 'border-slate-200 bg-white text-slate-600'}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...automationSettings.thankYouDisabledStatuses, status]
                          : automationSettings.thankYouDisabledStatuses.filter((s) => s !== status);
                        updateAutomation({ thankYouDisabledStatuses: next });
                      }}
                    />
                    {status}
                  </label>
                );
              })}
            </div>
          </div>
        </div>
        <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
          Beberapa otomasi (pengingat/SLA/penyelesaian otomatis backend) dijalankan oleh Google Apps Script terjadwal saat mode webhook.
        </p>
      </CollapsibleCard>

      <CollapsibleCard
        title="Pengaturan Kalender"
        description="Sinkronkan reservasi yang disetujui ke Google Calendar secara otomatis."
        hint="Sinkronisasi otomatis berjalan di mode Google Apps Script webhook. Mode lokal/browser tetap memakai tombol Google Calendar/ICS manual."
        defaultOpen={false}
      >
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3">
          <label className="flex items-start justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-900">Aktifkan sinkronisasi kalender</span>
              <span className="block text-xs text-slate-500">Siklus disetujui: buat/perbarui saat disetujui atau dijadwal ulang; hapus saat ditolak/dibatalkan/tidak hadir. Status selesai tetap menyimpan event.</span>
            </span>
            <Switch checked={calendarSettings.enabled} onCheckedChange={(checked) => updateCalendar({ enabled: checked })} aria-label="Aktifkan sinkronisasi kalender" />
          </label>

          <div>
            <LabelHint label="ID Google Calendar (opsional)" hint="Kosongkan untuk kalender default akun Apps Script. Cara cari ID: Google Calendar > Settings > pilih kalender > Integrate calendar/Integrasikan kalender > salin Calendar ID (biasanya berakhiran @group.calendar.google.com atau email)." />
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={calendarSettings.calendarId || ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCalendar({ calendarId: e.target.value })}
                placeholder="contoh: abc123@group.calendar.google.com"
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
              <button
                type="button"
                onClick={handleTestCalendarConnection}
                disabled={calendarTest.testing}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {calendarTest.testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <PlugZap className="h-3.5 w-3.5" aria-hidden="true" />}
                Tes Koneksi
              </button>
            </div>
            {calendarTest.message ? (
              <p className={`mt-2 flex items-start gap-1.5 text-xs ${calendarTest.ok ? 'text-emerald-700' : 'text-red-700'}`}>
                {calendarTest.ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                <span>{calendarTest.message}</span>
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-500">
                Otomatis hanya pada mode Google Apps Script webhook. Akun Apps Script harus memiliki akses ke kalender target. ID kalender bisa dilihat di Google Calendar &gt; Settings &gt; kalender terkait &gt; Integrasikan kalender &gt; Calendar ID.
              </p>
            )}
          </div>
          <div>
            <LabelHint label="Judul event" hint="Token: {{visitorName}}, {{bookingId}}, {{visitorCount}}, {{purpose}}, {{orgName}}" />
            <input
              type="text"
              value={calendarSettings.titleTemplate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCalendar({ titleTemplate: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <div>
            <LabelHint label="Deskripsi event" hint="Token: {{visitorName}}, {{bookingId}}, {{visitDate}}, {{timeSlot}}, {{visitorCount}}, {{purpose}}, {{donationNotes}}, {{adminNotes}}, {{orgName}}, {{orgAddress}}, {{orgPhone}}" />
            <textarea
              value={calendarSettings.descriptionTemplate}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateCalendar({ descriptionTemplate: e.target.value })}
              className="min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <LabelHint label="Lokasi event (opsional)" hint="Kosongkan untuk memakai alamat organisasi." />
              <input
                type="text"
                value={calendarSettings.location}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCalendar({ location: e.target.value })}
                placeholder={localConfig.location}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>
            <div>
              <LabelHint label="Pengingat popup (menit)" hint="0 untuk tanpa popup reminder kalender." />
              <input
                type="number"
                min={0}
                max={10080}
                value={calendarSettings.reminderMinutes}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCalendar({ reminderMinutes: Number(e.target.value) || 0 })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>
          </div>
        </div>
      </CollapsibleCard>
    </div>
  );
};
