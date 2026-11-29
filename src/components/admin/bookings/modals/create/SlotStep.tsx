import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '@/src/utils/date';
import { FieldLabel } from '@/src/components/admin/bookings/modals/create/FieldLabel';
import type { CreateBookingForm } from '@/src/components/admin/bookings/modals/create/useCreateBookingForm';

interface SlotStepProps {
  form: CreateBookingForm;
  config: SystemConfig;
}

export const SlotStep: React.FC<SlotStepProps> = ({ form, config }) => (
  <div className="space-y-4">
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-700">
      <div className="font-medium text-slate-900">{form.visitorName || '—'}</div>
      <div className="mt-0.5 text-xs text-slate-600">
        {form.visitDate ? formatDisplayDate(form.visitDate) : 'Tanggal belum dipilih'} · {Number.isFinite(form.visitorCountNum) && form.visitorCountNum > 0 ? form.visitorCountNum : 0} orang · {form.purposeLabel}
      </div>
    </div>

    <div>
      <FieldLabel label="Pilih Slot Waktu *" hint="Pilih salah satu slot waktu yang tersedia pada tanggal kunjungan. Slot tidak tersedia berarti penuh, tutup, atau melewati batas waktu." />
      {form.slots.length === 0 ? (
        <p className="text-sm text-slate-500">Tidak ada slot untuk tanggal ini.</p>
      ) : (
        <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
          {form.slots.map(slot => {
            const isSelected = form.selectedSlot?.start === slot.start && form.selectedSlot?.end === slot.end;
            return (
              <button
                key={`${slot.start}-${slot.end}`}
                type="button"
                disabled={!slot.isAvailable}
                onClick={() => form.setSelectedSlot(slot)}
                className={`min-h-[52px] rounded-xl border p-2.5 text-left transition-all ${
                  isSelected
                    ? 'border-brand-primary bg-rose-50 ring-1 ring-brand-primary/25'
                    : slot.isAvailable
                      ? slot.warning
                        ? 'border-amber-200 bg-amber-50/40 hover:border-amber-300 hover:bg-amber-50/60'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                }`}
              >
                <div className="font-mono text-xs font-semibold text-slate-900">
                  {formatDisplayTimeRange(slot.start, slot.end, config.timeFormat)}
                </div>
                <div className={`mt-0.5 text-[length:var(--text-11)] leading-snug ${slot.warning && slot.isAvailable ? 'text-amber-700' : 'text-slate-500'}`}>
                  {slot.isAvailable
                    ? slot.warning || `Sisa ${slot.remainingCapacity} org`
                    : slot.reason || 'Tidak tersedia'}
                </div>
              </button>
            );
          })}
        </div>
      )}
      {form.selectedSlot?.warning && (
        <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
          <span className="font-medium">Peringatan override:</span> {form.selectedSlot.warning}
        </div>
      )}
      {form.errors.selectedSlot && <p className="mt-1 text-xs text-red-600">{form.errors.selectedSlot}</p>}
      {form.errors.visitDate && <p className="mt-1 text-xs text-red-600">{form.errors.visitDate}</p>}
      {form.errors.visitorCount && <p className="mt-1 text-xs text-red-600">{form.errors.visitorCount}</p>}
    </div>
  </div>
);
