import React from 'react';
import { CheckCircle2, Info, Loader2, PlugZap } from 'lucide-react';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { Switch } from '@/src/components/ui/switch';
import type { SystemConfig } from '@/src/types/booking';

type CalendarSettings = NonNullable<SystemConfig['calendarSettings']>;

interface CalendarSettingsCardProps {
  localConfig: SystemConfig;
  calendarSettings: CalendarSettings;
  updateCalendar: (patch: Partial<CalendarSettings>) => void;
  calendarTest: { testing: boolean; ok?: boolean; message?: string };
  onTestCalendarConnection: () => Promise<void>;
}

export const CalendarSettingsCard: React.FC<CalendarSettingsCardProps> = ({
  localConfig, calendarSettings, updateCalendar, calendarTest, onTestCalendarConnection
}) => (
  <SectionCard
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
            <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">Saklar utama sinkronisasi Google Calendar.</span>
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
                onClick={() => void onTestCalendarConnection()}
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
              Judul yang tampil di Google Calendar. Gunakan token seperti <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[length:var(--text-11)]">{'{{visitorName}}'}</code> atau <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[length:var(--text-11)]">{'{{bookingId}}'}</code> agar mudah dikenali.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <LabelHint label="Lokasi event (opsional)" hint="Lokasi yang ditulis ke event Google Calendar. Kosongkan untuk memakai alamat organisasi dari Konten Publik > Profil & Kontak. Isi jika lokasi kunjungan berbeda dari alamat kantor utama." />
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
  </SectionCard>
);
