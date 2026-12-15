import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DateSpecificTimeSlotBlocker, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { RECORD_ICON_ACTION_CLASS as ACTION_BTN } from '@/src/components/admin/config/shared/recordCardStyles';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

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
}) => {
  const tr = useAdminGlossary();
  return (
  <>
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <LabelHint htmlFor={slotDateId} label="Tanggal" hint="Tanggal spesifik yang ingin diblokir sebagian waktunya." />
          <input id={slotDateId} type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className={CONFIG_INPUT_CLASS} />
        </div>
        <div>
          <LabelHint htmlFor={slotReasonId} label="Alasan (opsional)" hint="Contoh: Meeting internal, maintenance ruangan." />
          <input id={slotReasonId} type="text" value={slotReason} onChange={(e) => setSlotReason(e.target.value)} placeholder={tr('Contoh: Agenda internal')} className={CONFIG_INPUT_CLASS} />
        </div>
        <div>
          <LabelHint htmlFor={slotStartId} label="Mulai" hint="Jam mulai blokir (sesuai interval & jam operasional)." />
          <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
            id={slotStartId}
            value={slotStart}
            onChange={(e) => setSlotStart(e.target.value)}
          >
            <NativeSelectOption value="">{tr('Pilih...')}</NativeSelectOption>
            {timeOptions.map((t) => (
              <NativeSelectOption key={`start-${t}`} value={t}>{t}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div>
          <LabelHint htmlFor={slotEndId} label="Selesai" hint="Jam selesai blokir (sesuai interval & jam operasional)." />
          <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
            id={slotEndId}
            value={slotEnd}
            onChange={(e) => setSlotEnd(e.target.value)}
          >
            <NativeSelectOption value="">{tr('Pilih...')}</NativeSelectOption>
            {timeOptions.map((t) => (
              <NativeSelectOption key={`end-${t}`} value={t}>{t}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>
      <button type="button" onClick={onAdd} className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[var(--scale-press-xs)] sm:w-auto">
        <Plus className="h-4 w-4" aria-hidden="true" /> {tr('Tambah Blokir Waktu')}
      </button>
      {slotError ? <p className={CONFIG_ERROR_CLASS} role="status">{tr(slotError)}</p> : null}
    </div>

    <div className="mt-4">
      <p className="mb-2 text-xs font-medium text-slate-500">{tr('Daftar Blokir Waktu Tanggal Tertentu')}</p>
      {dateSpecificBlockers.length === 0 ? (
        <p className="text-sm text-slate-500">{tr('Belum ada blokir waktu untuk tanggal tertentu.')}</p>
      ) : (
        <div className="divide-y divide-slate-200/80 dark:divide-slate-700/80">
          {dateSpecificBlockers
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
            .map((b) => {
              const dateLabel = formatDisplayDate(b.date, localConfig.dateFormat);
              return (
                <div key={b.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{dateLabel}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {b.startTime}–{b.endTime}{b.reason ? <span className="text-slate-400 dark:text-slate-500"> · {b.reason}</span> : null}
                    </p>
                  </div>
                  <button type="button" onClick={() => setPendingDeleteSlotId(b.id)} className={ACTION_BTN} aria-label={`Hapus blokir waktu ${dateLabel} ${b.startTime}-${b.endTime}`} title={tr('Hapus blokir waktu')}>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
        </div>
      )}
    </div>

    {pendingDeleteSlotId && (() => {
      const target = dateSpecificBlockers.find((b) => b.id === pendingDeleteSlotId);
      if (!target) return null;
      return (
        <ConfirmDialog
          title="Hapus Blokir Waktu"
          description={<>{tr('Hapus blokir waktu')} <strong>{formatDisplayDate(target.date, localConfig.dateFormat)}</strong> pukul <strong>{target.startTime} - {target.endTime}</strong>?</>}
          confirmLabel="Hapus"
          tone="danger"
          onCancel={() => setPendingDeleteSlotId(null)}
          onConfirm={() => onRemove(target.id)}
        />
      );
    })()}
  </>
  );
};
