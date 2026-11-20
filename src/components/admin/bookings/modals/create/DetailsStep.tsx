import React from 'react';
import type { BookingPurpose, SystemConfig } from '../../../../../types/booking';
import { NativeSelect, NativeSelectOption } from '../../../../../components/ui/native-select';
import { todayString } from '../../../../../utils/date';
import { FieldLabel } from './FieldLabel';
import { CREATE_BOOKING_INPUT_CLASS, type CreateBookingForm } from './useCreateBookingForm';

interface DetailsStepProps {
  form: CreateBookingForm;
  config: SystemConfig;
}

export const DetailsStep: React.FC<DetailsStepProps> = ({ form, config }) => (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    <div>
      <FieldLabel label="Tanggal Kunjungan *" hint="Tanggal rencana kunjungan. Slot waktu yang tersedia akan menyesuaikan tanggal ini." htmlFor="create-visit-date" />
      <input id="create-visit-date" type="date" value={form.visitDate} min={todayString()} onChange={e => form.setVisitDate(e.target.value)} className={CREATE_BOOKING_INPUT_CLASS} />
      {form.errors.visitDate && <p className="mt-1 text-xs text-red-600">{form.errors.visitDate}</p>}
    </div>
    <div>
      <FieldLabel label="Jumlah Pengunjung *" hint={`Total orang yang akan hadir. Maksimal ${config.maxVisitorsPerSlot} orang per slot.`} htmlFor="create-visitor-count" />
      <NativeSelect
        id="create-visitor-count"
        value={form.visitorCount}
        onChange={e => form.setVisitorCount(e.target.value)}
      >
        {Array.from({ length: Math.max(1, config.maxVisitorsPerSlot) }, (_, i) => i + 1).map((count) => (
          <NativeSelectOption key={count} value={count}>
            {count} orang
          </NativeSelectOption>
        ))}
      </NativeSelect>
      {form.errors.visitorCount && <p className="mt-1 text-xs text-red-600">{form.errors.visitorCount}</p>}
    </div>
    <div className="sm:col-span-2">
      <FieldLabel label="Tujuan Kunjungan *" hint="Pilih tujuan utama kunjungan agar pengurus dapat menyiapkan kebutuhan yang sesuai." htmlFor="create-purpose" />
      <NativeSelect id="create-purpose" value={form.purpose} onChange={e => form.setPurpose(e.target.value as BookingPurpose)}>
        {form.purposeOptions.map(opt => (
          <NativeSelectOption key={opt.id} value={opt.id}>{opt.label}</NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
    <div className="sm:col-span-2">
      <FieldLabel label="Catatan / Donasi" hint="Opsional. Tambahkan catatan khusus, rencana donasi, atau informasi lain yang perlu diketahui pengurus." htmlFor="create-notes" />
      <textarea id="create-notes" rows={3} value={form.donationNotes} onChange={e => form.setDonationNotes(e.target.value)} className={`${CREATE_BOOKING_INPUT_CLASS} h-auto min-h-[84px]`} placeholder="Opsional" />
    </div>
  </div>
);
