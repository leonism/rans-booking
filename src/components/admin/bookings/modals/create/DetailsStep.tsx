import React from 'react';
import type { BookingPurpose, SystemConfig } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { todayString } from '@/src/utils/date';
import { FieldLabel } from '@/src/components/admin/bookings/modals/create/FieldLabel';
import { CREATE_BOOKING_INPUT_CLASS, type CreateBookingForm } from '@/src/components/admin/bookings/modals/create/useCreateBookingForm';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface DetailsStepProps {
  form: CreateBookingForm;
  config: SystemConfig;
}

export const DetailsStep: React.FC<DetailsStepProps> = ({ form, config }) => {
  const tr = useAdminGlossary();
  const slotMax = Math.max(1, Number(config.maxVisitorsPerSlot) || 1);
  const countMin = Math.min(slotMax, Math.max(1, Number(form.effectiveVisitorMin) || 1));
  const countMax = Math.max(countMin, Math.min(slotMax, Number(form.effectiveVisitorMax) || slotMax));
  const countOptions = Array.from({ length: countMax - countMin + 1 }, (_, i) => i + countMin);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <FieldLabel label="Tanggal Kunjungan *" hint="Tanggal rencana kunjungan. Slot waktu yang tersedia akan menyesuaikan tanggal ini." htmlFor="create-visit-date" />
        <input
          id="create-visit-date"
          type="date"
          value={form.visitDate}
          min={todayString()}
          onChange={e => form.setVisitDate(e.target.value)}
          className={CREATE_BOOKING_INPUT_CLASS}
          data-vaul-no-drag
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.(); }}
        />
        {form.errors.visitDate && <p className="mt-1 text-xs text-red-600">{form.errors.visitDate}</p>}
      </div>
      {form.selectedEventDay && (
        <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-brand-primary px-2.5 py-1 text-[length:var(--text-11)] font-semibold uppercase tracking-wide text-white">
              {tr('Hari Acara Khusus')}
            </span>
            <span className="font-semibold">{form.selectedEventDay.title}</span>
            {form.selectedEventDay.coverage === 'time_window' && form.selectedEventDay.startTime && form.selectedEventDay.endTime ? (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[length:var(--text-11)] font-medium text-amber-800">{form.selectedEventDay.startTime}–{form.selectedEventDay.endTime}</span>
            ) : null}
          </div>
          {form.selectedEventDay.description ? (
            <p className="mt-1.5 leading-relaxed text-emerald-800">{form.selectedEventDay.description}</p>
          ) : null}
          <p className="mt-1.5 text-emerald-800">
            {form.selectedEventDay.coverage === 'time_window' && form.selectedEventDay.startTime && form.selectedEventDay.endTime
              ? `Periode ${form.selectedEventDay.startTime}–${form.selectedEventDay.endTime} dikhususkan untuk tujuan acara. Di luar periode tersebut, kunjungan biasa tetap dapat dipesan.`
              : 'Tujuan kunjungan dikunci sesuai acara khusus pada tanggal ini.'}
          </p>
        </div>
      )}
      <div>
        <FieldLabel label="Jumlah Pengunjung *" hint={`Batas tujuan ini ${countMin}-${countMax} orang (maks. sistem ${config.maxVisitorsPerSlot} per slot).`} htmlFor="create-visitor-count" />
        <NativeSelect
          id="create-visitor-count"
          value={form.visitorCount}
          onChange={e => form.setVisitorCount(e.target.value)}
        >
          {countOptions.map((count) => (
            <NativeSelectOption key={count} value={count}>
              {count} orang
            </NativeSelectOption>
          ))}
        </NativeSelect>
        {form.errors.visitorCount && <p className="mt-1 text-xs text-red-600">{form.errors.visitorCount}</p>}
      </div>
      <div className="sm:col-span-2">
        <FieldLabel
          label="Tujuan Kunjungan *"
          hint={form.isPurposeLocked ? 'Tujuan dikunci karena tanggal yang dipilih adalah Hari Acara Khusus.' : 'Pilih tujuan utama kunjungan agar pengurus dapat menyiapkan kebutuhan yang sesuai.'}
          htmlFor="create-purpose"
        />
        <NativeSelect
          id="create-purpose"
          value={form.purpose}
          onChange={e => form.setPurpose(e.target.value as BookingPurpose)}
          disabled={form.isPurposeLocked}
        >
          {form.isPurposeLocked && form.selectedPurpose && !form.purposeOptions.some((opt) => opt.id === form.selectedPurpose?.id) ? (
            <NativeSelectOption value={form.selectedPurpose.id}>{form.selectedPurpose.label}</NativeSelectOption>
          ) : null}
          {form.purposeOptions.map(opt => (
            <NativeSelectOption key={opt.id} value={opt.id}>{opt.label}</NativeSelectOption>
          ))}
        </NativeSelect>
        {form.isPurposeLocked ? (
          <p className="mt-1 text-xs text-emerald-700">{tr('Tujuan ini mengikuti pengaturan Hari Acara Khusus dan tidak dapat diubah.')}</p>
        ) : null}
        {form.selectedPurpose?.extraInstructions ? (
          <p className="mt-2 rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 text-xs text-blue-900 whitespace-pre-wrap">
            {form.selectedPurpose.extraInstructions}
          </p>
        ) : null}
      </div>
      <div className="sm:col-span-2">
        <FieldLabel
          label={form.donationNotesRequiredByPurpose ? 'Catatan / Donasi *' : 'Catatan / Donasi'}
          hint={form.donationNotesRequiredByPurpose ? 'Wajib diisi untuk tujuan kunjungan yang dipilih.' : 'Opsional. Tambahkan catatan khusus, rencana donasi, atau informasi lain yang perlu diketahui pengurus.'}
          htmlFor="create-notes"
        />
        <textarea id="create-notes" rows={3} value={form.donationNotes} onChange={e => form.setDonationNotes(e.target.value)} className={`${CREATE_BOOKING_INPUT_CLASS} h-auto min-h-[84px]`} placeholder={form.donationNotesRequiredByPurpose ? 'Wajib untuk tujuan ini' : 'Opsional'} />
        {form.errors.donationNotes && <p className="mt-1 text-xs text-red-600">{form.errors.donationNotes}</p>}
      </div>
    </div>
  );
};
