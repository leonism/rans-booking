import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DateSpecificTimeSlotBlocker, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';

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
          <input id={slotDateId} type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
        </div>
        <div>
          <LabelHint htmlFor={slotReasonId} label="Alasan (opsional)" hint="Contoh: Meeting internal, maintenance ruangan." />
          <input id={slotReasonId} type="text" value={slotReason} onChange={(e) => setSlotReason(e.target.value)} placeholder="Contoh: Agenda internal" className="min-h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition-[border-color,box-shadow] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20" />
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
      {dateSpecificBlockers.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">Belum ada blokir waktu untuk tanggal tertentu.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-slate-50 text-[length:var(--text-11)] uppercase tracking-[length:var(--tracking-label)] text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Tanggal</th>
                <th className="px-4 py-2.5 font-medium">Waktu</th>
                <th className="px-4 py-2.5 font-medium">Alasan</th>
                <th className="px-4 py-2.5 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dateSpecificBlockers
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
                .map((b) => (
                  <tr key={b.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-medium text-slate-800">{formatDisplayDate(b.date, localConfig.dateFormat)}</td>
                    <td className="px-4 py-2.5 tabular-nums text-slate-600">{b.startTime} - {b.endTime}</td>
                    <td className="px-4 py-2.5 text-slate-600">{b.reason}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button type="button" onClick={() => setPendingDeleteSlotId(b.id)} aria-label={`Hapus blokir waktu ${formatDisplayDate(b.date, localConfig.dateFormat)} ${b.startTime}-${b.endTime}`} title="Hapus" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>

    {pendingDeleteSlotId && (() => {
      const target = dateSpecificBlockers.find((b) => b.id === pendingDeleteSlotId);
      if (!target) return null;
      return <ConfirmDialog title="Hapus Blokir Waktu" description={<>Hapus blokir waktu <strong>{formatDisplayDate(target.date, localConfig.dateFormat)}</strong> pukul <strong>{target.startTime} - {target.endTime}</strong>?</>} confirmLabel="Hapus" tone="danger" onCancel={() => setPendingDeleteSlotId(null)} onConfirm={() => onRemove(target.id)} />;
    })()}
  </>
);
