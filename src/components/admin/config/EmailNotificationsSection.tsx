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
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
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
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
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
  id?: string;
  title: string;
  description?: string;
  hint?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ id, title, description, hint, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  return (
    <section id={id} data-config-section={id} className="scroll-mt-24 rounded-xl border border-slate-200/80 bg-slate-50/40">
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

const visitorEventLabels: Array<{ key: keyof NonNullable<SystemConfig['notificationSettings']>['visitorEvents']; label: string; desc: string; hint: string }> = [
  { key: 'pendingRegistration', label: 'Registrasi diterima / menunggu', desc: 'Email saat reservasi dibuat dan masih menunggu.', hint: 'Dikirim saat pengunjung mengirim reservasi baru berstatus Menunggu/Pending. Cocok untuk memberi kepastian bahwa permohonan sudah diterima. Gunakan variabel template seperti {{bookingId}}, {{visitDate}}, {{timeSlot}}.' },
  { key: 'approval', label: 'Persetujuan', desc: 'Email saat reservasi disetujui.', hint: 'Dikirim saat admin menyetujui reservasi, atau saat reservasi langsung disetujui oleh auto-confirm. Pastikan isi template memuat jadwal final dan instruksi kedatangan.' },
  { key: 'scheduleChange', label: 'Perubahan jadwal', desc: 'Email saat jadwal reservasi diubah admin.', hint: 'Dikirim saat admin mengubah tanggal/jam reservasi. Jika jadwal tidak berubah (tanggal & jam sama), sistem tidak mengirim email ini. Token {{previousVisitDate}}/{{previousTimeSlot}} berguna untuk menjelaskan perubahan.' },
  { key: 'cancellation', label: 'Pembatalan oleh tamu', desc: 'Email saat pengunjung membatalkan reservasi melalui layanan mandiri.', hint: 'Dikirim saat pengunjung membatalkan reservasi sendiri melalui layanan mandiri publik. Gunakan {{adminNotes}} untuk menampilkan alasan pembatalan yang diisi tamu, serta {{bookingURL}} jika ingin mengajak mereka membuat reservasi baru.' },
  { key: 'rejection', label: 'Penolakan', desc: 'Email saat reservasi ditolak.', hint: 'Dikirim saat admin menolak reservasi. Sertakan {{adminNotes}} di template agar alasan penolakan tersampaikan dengan jelas dan sopan kepada pengunjung.' },
  { key: 'reminder', label: 'Pengingat kunjungan', desc: 'Email pengingat sebelum waktu kunjungan.', hint: 'Dikirim sebelum kunjungan sesuai "Pengingat Sebelum (Jam)" dan memerlukan "Kirim email pengingat kunjungan" aktif. Di mode webhook GAS, pengingat diproses oleh otomasi harian; pastikan lead time > 0.' },
  { key: 'thankYou', label: 'Ucapan terima kasih', desc: 'Email tindak lanjut setelah kunjungan selesai.', hint: 'Dikirim setelah kunjungan selesai/eligible sesuai aturan otomatisasi. Tidak dikirim untuk status yang dikecualikan atau jika sudah terkirim (thankYouSent). Gunakan untuk apresiasi, dokumentasi, atau ajakan donasi lanjutan.' }
];

const adminEventLabels: Array<{ key: keyof NonNullable<SystemConfig['notificationSettings']>['adminEvents']; label: string; desc: string; hint: string }> = [
  { key: 'newBooking', label: 'Reservasi baru', desc: 'Notifikasi ke admin saat ada reservasi baru.', hint: 'Dikirim ke email kontak utama dan penerima admin tambahan saat ada reservasi masuk. Berguna agar tim bisa merespons cepat, terutama saat mode persetujuan manual.' },
  { key: 'dailyDigest', label: 'Ringkasan harian', desc: 'Satu email ringkasan kunjungan hari ini dan reservasi menunggu (dikirim oleh otomasi harian).', hint: 'Mengirim satu ringkasan harian untuk operasional: kunjungan hari ini dan reservasi menunggu. Cocok untuk pimpinan/pengurus yang ingin pantauan cepat tanpa membuka dashboard. Diproses oleh otomasi harian GAS.' },
  { key: 'pendingSla', label: 'Pengingat SLA menunggu', desc: 'Notifikasi jika reservasi menunggu melewati ambang SLA.', hint: 'Memantau reservasi Pending yang belum ditindaklanjuti melewati ambang jam SLA. Membantu mencegah permohonan terlewat. Diproses saat otomasi harian Google Apps Script (mode webhook).' }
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
                  <span>Aktifkan email ke pengunjung</span>
                  <InlineInfo label="Aktifkan email ke pengunjung" hint="Saklar utama untuk semua email transaksi ke pengunjung. Jika dimatikan, tidak ada email pengunjung yang dikirim meskipun event individual aktif. Gunakan saat maintenance komunikasi atau saat channel email belum siap." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">Master toggle untuk semua email pengunjung.</span>
              </span>
              <Switch
                checked={notificationSettings.visitorEnabled}
                onCheckedChange={(checked) => updateNotification({ visitorEnabled: checked })}
                aria-label="Aktifkan email ke pengunjung"
              />
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Event notifikasi</p>
              <p className="mt-0.5 text-xs text-slate-500">Pilih email transaksi yang perlu dikirim ke pengunjung.</p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {visitorEventLabels.map((item) => (
                <label key={item.key} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[13px]">
                      <span>{item.label}</span>
                      <InlineInfo label={item.label} hint={item.hint} />
                    </span>
                    <span className="block text-xs leading-snug text-slate-500">{item.desc}</span>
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
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        id="automation-behavior"
        title="Perilaku otomatisasi"
        description="Atur perilaku pengingat dan ucapan terima kasih."
        hint="Kontrol perilaku pengingat dan ucapan terima kasih. Mode penyelesaian (manual/otomatis) diatur di Alur Reservasi; ambang SLA admin diatur di Notifikasi Admin."
        defaultOpen={false}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[13px]">
                    <span>Kirim pengingat kunjungan</span>
                    <InlineInfo label="Kirim pengingat kunjungan" hint="Mengaktifkan pengiriman pengingat sebelum kunjungan. Efektif hanya jika: (1) Pengingat Sebelum (Jam) > 0, (2) event Pengingat kunjungan di Notifikasi Pengunjung aktif, dan (3) otomasi harian GAS berjalan pada mode webhook." />
                  </span>
                  <span className="block text-xs leading-snug text-slate-500">Memerlukan lead time &gt; 0 dan event pengingat pengunjung aktif.</span>
                </span>
                <Switch
                  checked={automationSettings.reminderEnabled}
                  onCheckedChange={(checked) => {
                    setLocalConfig((prev) => {
                      const currentLead = Number(prev.reminderLeadHours ?? 0);
                      const nextLead = checked ? (currentLead > 0 ? currentLead : 24) : 0;
                      const nextAuto = normalizeAutomationSettings(
                        { ...(prev.automationSettings || {}), reminderEnabled: checked && nextLead > 0 },
                        { ...prev, reminderLeadHours: nextLead }
                      );
                      return { ...prev, reminderLeadHours: nextLead, automationSettings: nextAuto };
                    });
                  }}
                  aria-label="Kirim pengingat kunjungan"
                />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5">
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[13px]">
                    <span>Kirim email ucapan terima kasih</span>
                    <InlineInfo label="Kirim ucapan email terima kasih" hint="Mengontrol email ucapan terima kasih setelah kunjungan selesai. Sistem tetap mengecek eligibility: tidak dikirim untuk status yang dikecualikan, tidak dikirim ulang jika thankYouSent sudah true, dan mengikuti kebijakan otomasi/mode penyelesaian." />
                  </span>
                  <span className="block text-xs leading-snug text-slate-500">Dapat dimatikan untuk menonaktifkan tindak lanjut otomatis/manual.</span>
                </span>
                <Switch
                  checked={automationSettings.thankYouEnabled}
                  onCheckedChange={(checked) => updateAutomation({ thankYouEnabled: checked })}
                  aria-label="Kirim ucapan terima kasih"
                />
              </label>
            </div>
            <div className="mt-3 border-t border-slate-200/80 pt-3">
              <LabelHint label="Jangan kirim email terima kasih untuk status" hint="Centang status/outcome yang tidak boleh menerima email terima kasih. Contoh umum: cancelled atau no_show. Ini mencegah pesan terima kasih terkirim pada kunjungan yang batal/tidak hadir, sambil tetap mengizinkan status lain." />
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
            <div className="mt-4 border-t border-slate-200/80 pt-4">
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pengaturan waktu</p>
                <p className="mt-0.5 text-xs text-slate-500">Tentukan waktu pengingat dan jeda penyelesaian otomatis.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <LabelHint label="Pengingat Sebelum Kunjungan" hint="Berapa lama sebelum kunjungan pengingat dikirim. Pilih 0 untuk menonaktifkan. Pastikan toggle 'Kirim pengingat kunjungan' dan event 'Pengingat kunjungan' aktif." />
                <NativeSelect
                  value={String(localConfig.reminderLeadHours)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setLocalConfig((prev) => ({
                      ...prev,
                      reminderLeadHours: v,
                      automationSettings: normalizeAutomationSettings({ ...(prev.automationSettings || {}), reminderEnabled: v > 0 }, { ...prev, reminderLeadHours: v })
                    }));
                  }}
                >
                  {(() => {
                    const formatDuration = (hours: number) => {
                      if (hours === 0) return '0 (tidak aktif)';
                      const totalMinutes = Math.round(hours * 60);
                      const h = Math.floor(totalMinutes / 60);
                      const m = totalMinutes % 60;
                      if (h === 0) return `${m} menit sebelum kunjungan`;
                      if (m === 0) return `${h} jam sebelum kunjungan`;
                      return `${h} jam ${m} menit sebelum kunjungan`;
                    };
                    const base: number[] = [];
                    for (let m = 0; m <= 24 * 60; m += 15) base.push(m / 60);
                    [36, 48, 72, 168].forEach((h) => base.push(h));
                    const current = Number(localConfig.reminderLeadHours ?? 0);
                    if (Number.isFinite(current)) base.push(current);
                    return Array.from(new Set(base.map((v) => Math.round(v * 4) / 4)))
                      .filter((v) => v >= 0 && v <= 168)
                      .sort((a, b) => a - b)
                      .map((hours) => (
                        <NativeSelectOption key={String(hours)} value={String(hours)}>{formatDuration(hours)}</NativeSelectOption>
                      ));
                  })()}
                </NativeSelect>
              </div>
              <div>
                <LabelHint label="Jeda Penyelesaian Otomatis" hint="Jeda setelah kunjungan selesai sebelum reservasi otomatis ditandai Selesai. Jeda ini juga dipakai sebelum mengirim email ucapan terima kasih." />
                <NativeSelect
                  value={String(automationSettings.autoCompleteGraceHours)}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setLocalConfig((prev) => ({
                      ...prev,
                      thankYouDelayHours: v,
                      automationSettings: normalizeAutomationSettings({ ...(prev.automationSettings || getDefaultAutomationSettings(prev)), autoCompleteGraceHours: v }, prev)
                    }));
                  }}
                >
                  {(() => {
                    const formatDuration = (hours: number) => {
                      if (hours === 0) return '0 (langsung)';
                      const totalMinutes = Math.round(hours * 60);
                      const h = Math.floor(totalMinutes / 60);
                      const m = totalMinutes % 60;
                      if (h === 0) return `${m} menit setelah kunjungan`;
                      if (m === 0) return `${h} jam setelah kunjungan`;
                      return `${h} jam ${m} menit setelah kunjungan`;
                    };
                    const base: number[] = [];
                    for (let m = 0; m <= 24 * 60; m += 15) base.push(m / 60);
                    [36, 48, 72, 168].forEach((h) => base.push(h));
                    const current = Number(automationSettings.autoCompleteGraceHours ?? 0);
                    if (Number.isFinite(current)) base.push(current);
                    return Array.from(new Set(base.map((v) => Math.round(v * 4) / 4)))
                      .filter((v) => v >= 0 && v <= 720)
                      .sort((a, b) => a - b)
                      .map((hours) => (
                        <NativeSelectOption key={String(hours)} value={String(hours)}>{formatDuration(hours)}</NativeSelectOption>
                      ));
                  })()}
                </NativeSelect>
              </div>
            </div>
          </div>
        </div>
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        id="admin-notifications"
        title="Notifikasi Admin"
        description="Atur penerima dan event notifikasi untuk pengurus/admin."
        hint="Email kontak utama tetap digunakan; Anda dapat menambah penerima tambahan."
        defaultOpen={false}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Aktifkan email ke admin</span>
                  <InlineInfo label="Aktifkan email ke admin" hint="Saklar utama untuk notifikasi operasional ke pengurus. Jika dimatikan, alert reservasi baru/SLA/ringkasan harian tidak dikirim. Email kontak utama dan penerima tambahan tetap tersimpan untuk digunakan saat diaktifkan kembali." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">Master toggle untuk semua notifikasi admin.</span>
              </span>
              <Switch
                checked={notificationSettings.adminEnabled}
                onCheckedChange={(checked) => updateNotification({ adminEnabled: checked })}
                aria-label="Aktifkan email ke admin"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Event notifikasi</p>
                <p className="mt-0.5 text-xs text-slate-500">Pilih notifikasi operasional yang perlu dikirim ke tim pengurus.</p>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {adminEventLabels.map((item) => {
                  const isSla = item.key === 'pendingSla';
                  const slaHours = approvalWorkflow.pendingSlaNotifyHours || 0;
                  return (
                    <div key={item.key} className={`rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5${isSla ? ' sm:col-span-2' : ''}`}>
                      <label className="flex items-center justify-between gap-3">
                        <span className="min-w-0">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[13px]">
                            <span>{item.label}</span>
                            <InlineInfo label={item.label} hint={item.hint} />
                          </span>
                          <span className="block text-xs leading-snug text-slate-500">{item.desc}</span>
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
                              className="min-h-10 h-10 rounded-xl border-slate-200 bg-white text-sm shadow-none"
                            >
                              {[0, 1, 2, 4, 8, 12, 24, 48, 72, 96, 120, 168].map((h) => (
                                <NativeSelectOption key={h} value={h}>
                                  {h === 0 ? '0 Jam (nonaktif)' : `${h} jam`}
                                </NativeSelectOption>
                              ))}
                            </NativeSelect>
                          </div>
                          <p className="text-[11px] leading-snug text-slate-500 sm:pb-2">
                            Toggle di atas mengontrol event; ambang jam ini menentukan kapan pengingat SLA dikirim ke penerima admin.
                          </p>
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
                <p className="mt-0.5 text-xs text-slate-500">Tambahkan koordinator lain yang perlu menerima notifikasi admin.</p>
              </div>
              <LabelHint label="Penerima admin tambahan" hint="Email kontak utama organisasi (dari Formulir & Identitas) selalu menerima notifikasi admin. Tambahkan alamat lain di sini untuk koordinator/pengurus tambahan. Maks. 20 penerima; duplikat otomatis diabaikan." />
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
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah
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
      </CollapsibleCard>

      <CollapsibleCard
        id="calendar-settings"
        title="Pengaturan Kalender"
        description="Sinkronkan reservasi yang disetujui ke Google Calendar secara otomatis."
        hint="Sinkronisasi otomatis berjalan di mode Google Apps Script webhook. Mode lokal/browser tetap memakai tombol Google Calendar/ICS manual."
        defaultOpen={false}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Aktifkan sinkronisasi kalender</span>
                  <InlineInfo label="Aktifkan sinkronisasi kalender" hint="Mengaktifkan sinkronisasi Google Calendar untuk siklus hidup reservasi. Saat aktif (mode webhook GAS): approved/reschedule membuat/memperbarui event; declined/cancelled/no_show menghapus event; completed tetap menyimpan event. Gunakan Resync Kalender di detail booking jika perlu sinkron ulang manual." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">Saklar utama sinkronisasi Google Calendar.</span>
              </span>
              <Switch checked={calendarSettings.enabled} onCheckedChange={(checked) => updateCalendar({ enabled: checked })} aria-label="Aktifkan sinkronisasi kalender" />
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3 sm:p-4">
            <div className="mb-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Detail kalender</p>
              <p className="mt-0.5 text-xs text-slate-500">Atur kalender tujuan, template event, lokasi, dan pengingat popup.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <LabelHint label="ID Google Calendar (opsional)" hint="Kosongkan untuk memakai kalender default akun Apps Script. Isi jika ingin sinkron ke kalender khusus (mis. kalender operasional RAnS). Cara cari: Google Calendar > Settings > pilih kalender > Integrate calendar/Integrasikan kalender > salin Calendar ID (biasanya ...@group.calendar.google.com atau alamat email)." />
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
              <LabelHint label="Judul event" hint="Template judul event Google Calendar. Token tersedia: {{visitorName}}, {{bookingId}}, {{visitorCount}}, {{purpose}}, {{orgName}}. Contoh: 'Kunjungan {{visitorName}} ({{bookingId}})'." />
              <input
                type="text"
                value={calendarSettings.titleTemplate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCalendar({ titleTemplate: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
              <p className="mt-2 text-xs text-slate-500">
                Judul yang tampil di Google Calendar. Gunakan token seperti <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">{'{{visitorName}}'}</code> atau <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">{'{{bookingId}}'}</code> agar mudah dikenali.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <LabelHint label="Lokasi event (opsional)" hint="Lokasi yang ditulis ke event Google Calendar. Kosongkan untuk memakai alamat organisasi dari Formulir & Identitas. Isi jika lokasi kunjungan berbeda dari alamat kantor utama." />
              <input
                type="text"
                value={calendarSettings.location}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateCalendar({ location: e.target.value })}
                placeholder={localConfig.location}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
            </div>
            <div>
              <LabelHint label="Pengingat popup (menit)" hint="Popup reminder Google Calendar sebelum event dimulai. 0 = tanpa popup. Contoh: 60 untuk pengingat 1 jam sebelum kunjungan. Ini terpisah dari email pengingat kunjungan di sistem Rans Booking." />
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

          <div>
            <LabelHint label="Deskripsi event" hint="Template deskripsi event Google Calendar. Token tersedia: {{visitorName}}, {{bookingId}}, {{visitDate}}, {{timeSlot}}, {{visitorCount}}, {{purpose}}, {{donationNotes}}, {{adminNotes}}, {{orgName}}, {{orgAddress}}, {{orgPhone}}. Gunakan untuk memberi konteks lengkap kepada tim saat melihat kalender." />
            <textarea
              value={calendarSettings.descriptionTemplate}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => updateCalendar({ descriptionTemplate: e.target.value })}
              className="min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
            />
            <p className="mt-2 text-xs text-slate-500">
              Deskripsi tambahan yang tampil di detail event kalender. Gunakan token untuk menyertakan informasi reservasi secara otomatis.
            </p>
          </div>
        </div>
        </div>
      </CollapsibleCard>
    </div>
  );
};
