import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { DateSpecificTimeSlotBlocker, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import {
  RECORD_ACTIONS_CLASS,
  RECORD_CARD_CLASS,
  RECORD_CARD_ROW_CLASS,
  RECORD_DESC_CLASS,
  RECORD_EMPTY_BOX_CLASS,
  RECORD_ICON_ACTION_CLASS as ACTION_BTN,
  RECORD_LIST_CLASS,
  RECORD_META_CLASS,
  RECORD_TITLE_CLASS,
} from '@/src/components/admin/config/shared/recordCardStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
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
  const { t } = useI18n();
  const tr = useAdminGlossary();
  return (
  <>
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Tambah Blokir Waktu Tertentu')}</span>
        <span className="hidden h-px flex-1 bg-slate-100 sm:block" />
      </div>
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
        <Plus className="h-4 w-4" aria-hidden="true" /> Tambah Blokir Waktu
      </button>
      {slotError ? <p className={CONFIG_ERROR_CLASS} role="status">{tr(slotError)}</p> : null}
    </div>

    <div>
      <p className="mb-2 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">{tr('Daftar Blokir Waktu Tanggal Tertentu')}</p>
      <div className={RECORD_LIST_CLASS}>
        {dateSpecificBlockers.length === 0 ? (
          <p className={RECORD_EMPTY_BOX_CLASS}>{tr('Belum ada blokir waktu untuk tanggal tertentu.')}</p>
        ) : dateSpecificBlockers
          .slice()
          .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
          .map((b) => {
            const dateLabel = formatDisplayDate(b.date, localConfig.dateFormat);
            return (
              <article key={b.id} className={RECORD_CARD_CLASS}>
                <div className={RECORD_CARD_ROW_CLASS}>
                  <div className="min-w-0 flex-1">
                    <p className={RECORD_TITLE_CLASS}>{dateLabel}</p>
                    <p className={RECORD_META_CLASS}>{b.startTime}–{b.endTime}</p>
                    {b.reason ? <p className={RECORD_DESC_CLASS}>{b.reason}</p> : null}
                  </div>
                  <div className={RECORD_ACTIONS_CLASS}>
                    <button type="button" onClick={() => setPendingDeleteSlotId(b.id)} className={ACTION_BTN} aria-label={`Hapus blokir waktu ${dateLabel} ${b.startTime}-${b.endTime}`} title="Hapus blokir waktu">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
      </div>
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
