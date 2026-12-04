import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DateSpecificTimeSlotBlocker, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';

const ACTION_BTN =
  'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-primary bg-brand-primary text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary';

interface DateSpecificSlotBlocksPanelProps {
  localConfig: SystemConfig;
  dateSpecificBlockers: DateSpecificTimeSlotBlocker[];
  slotDate: string; setSlotDate: (v: string) => void;
  slotStart: string; setSlotStart: (v: string) => void;
  slotEnd: string; setSlotEnd: (v: string) => void;
  slotReason: string; setSlotReason: (v: string) => void;
  slotError: string;
  pendingDeleteSlotId: string | null; setPendingDeleteSlotId: (v: string | null) => void;
  slotDateId: string; slotStartId: string; slotEndId: string; slotReasonId: string;
  timeOptions: string[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export const DateSpecificSlotBlocksPanel: React.FC<DateSpecificSlotBlocksPanelProps> = ({
  localConfig, dateSpecificBlockers, slotDate, setSlotDate, slotStart, setSlotStart, slotEnd, setSlotEnd,
  slotReason, setSlotReason, slotError, pendingDeleteSlotId, setPendingDeleteSlotId,
  slotDateId, slotStartId, slotEndId, slotReasonId, timeOptions, onAdd, onRemove
}) => (
  <>
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">Tambah Blokir Waktu Tertentu</span>
        <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <LabelHint htmlFor={slotDateId} label="Tanggal" hint="Tanggal spesifik yang ingin diblokir sebagian waktunya." />
          <input id={slotDateId} type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
        </div>
        <div>
          <LabelHint htmlFor={slotReasonId} label="Alasan (opsional)" hint="Contoh: Meeting internal, maintenance ruangan." />
          <input id={slotReasonId} type="text" value={slotReason} onChange={(e) => setSlotReason(e.target.value)} placeholder="Contoh: Agenda internal" className="min-h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
        </div>
        <div>
          <LabelHint htmlFor={slotStartId} label="Mulai" hint="Jam mulai blokir (sesuai interval & jam operasional)." />
          <NativeSelect
            id={slotStartId}
            value={slotStart}
            onChange={(e) => setSlotStart(e.target.value)}
          >
            <NativeSelectOption value="">Pilih...</NativeSelectOption>
            {timeOptions.map((t) => (
              <NativeSelectOption key={`start-${t}`} value={t}>{t}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div>
          <LabelHint htmlFor={slotEndId} label="Selesai" hint="Jam selesai blokir (sesuai interval & jam operasional)." />
          <NativeSelect
            id={slotEndId}
            value={slotEnd}
            onChange={(e) => setSlotEnd(e.target.value)}
          >
            <NativeSelectOption value="">Pilih...</NativeSelectOption>
            {timeOptions.map((t) => (
              <NativeSelectOption key={`end-${t}`} value={t}>{t}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <button type="button" onClick={onAdd} className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] sm:w-auto">
        <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Blokir Waktu
      </button>
      {slotError ? <p className="text-xs font-medium text-red-600">{slotError}</p> : null}
    </div>

    <div>
      <label className="mb-2 block text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">Daftar Blokir Waktu Tanggal Tertentu</label>
      <div className="space-y-2">
        {dateSpecificBlockers.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada blokir waktu untuk tanggal tertentu.</p>
        ) : dateSpecificBlockers
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
          .map((b) => {
            const dateLabel = formatDisplayDate(b.date, localConfig.dateFormat);
            return (
              <div key={b.id} className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{dateLabel}</p>
                    <p className="text-xs text-slate-600">{b.startTime}–{b.endTime}</p>
                    {b.reason ? <p className="mt-1 text-xs text-slate-500">{b.reason}</p> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setPendingDeleteSlotId(b.id)} className={ACTION_BTN} aria-label={`Hapus blokir waktu ${dateLabel} ${b.startTime}-${b.endTime}`} title="Hapus blokir waktu">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>

    {pendingDeleteSlotId && (() => {
      const target = dateSpecificBlockers.find((b) => b.id === pendingDeleteSlotId);
      if (!target) return null;
      return <ConfirmDialog title="Hapus Blokir Waktu" description={<>Hapus blokir waktu <strong>{formatDisplayDate(target.date, localConfig.dateFormat)}</strong> pukul <strong>{target.startTime} - {target.endTime}</strong>?</>} confirmLabel="Hapus" tone="danger" onCancel={() => setPendingDeleteSlotId(null)} onConfirm={() => onRemove(target.id)} />;
    })()}
  </>
);
