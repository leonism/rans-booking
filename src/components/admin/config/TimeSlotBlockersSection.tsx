import React, { useId, useState } from 'react';
import { ChevronDown, Info, Plus, Trash2 } from 'lucide-react';
import type { SystemConfig, TimeSlotBlocker } from '@/src/types/booking';
import { DEFAULT_TIME_SLOT_BLOCKERS, normalizeTimeSlotBlockers } from '@/src/data/mockDatabase';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useUndoAction } from '@/src/hooks/useUndoAction';

interface TimeSlotBlockersSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

function makeUniqueId(base: string, existing: Set<string>): string {
  let id = base || 'blocker';
  let n = 2;
  let candidate = id;
  while (existing.has(candidate)) candidate = `${id}-${n++}`;
  return candidate;
}

function slugifyId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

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

export const TimeSlotBlockersSection: React.FC<TimeSlotBlockersSectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = true
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const [confirmRemoveIndex, setConfirmRemoveIndex] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const toMinutes = (t: string) => {
    const m = String(t || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return NaN;
    return Number(m[1]) * 60 + Number(m[2]);
  };
  const rangesOverlap = (aStart: string, aEnd: string, bStart: string, bEnd: string) => {
    const as = toMinutes(aStart), ae = toMinutes(aEnd), bs = toMinutes(bStart), be = toMinutes(bEnd);
    if (![as, ae, bs, be].every(Number.isFinite)) return false;
    return as < be && ae > bs;
  };
  const findOverlap = (candidate: { startTime: string; endTime: string }, items: TimeSlotBlocker[], skipIndex?: number) =>
    items.find((b, i) => i !== skipIndex && rangesOverlap(candidate.startTime, candidate.endTime, b.startTime, b.endTime));

  const blockers: TimeSlotBlocker[] = Array.isArray(localConfig.timeSlotBlockers)
    ? localConfig.timeSlotBlockers.map((item, i) => ({
        id: String(item?.id ?? `blocker-${i + 1}`),
        label: String(item?.label ?? ''),
        startTime: String(item?.startTime ?? ''),
        endTime: String(item?.endTime ?? '')
      }))
    : normalizeTimeSlotBlockers(undefined, localConfig.breakStartTime, localConfig.breakEndTime);

  const handleAdd = () => {
    const current = blockers;
    const existing = new Set(current.map((b) => b.id));
    const base = slugifyId('waktu-blokir') || 'waktu-blokir';
    const id = makeUniqueId(base, existing);
    const candidates = [
      { startTime: '12:00', endTime: '13:00' },
      { startTime: '13:00', endTime: '14:00' },
      { startTime: '11:00', endTime: '12:00' },
      { startTime: '14:00', endTime: '15:00' },
      { startTime: '10:00', endTime: '11:00' },
      { startTime: '15:00', endTime: '16:00' }
    ];
    const slot = candidates.find((c) => !findOverlap(c, current)) || null;
    if (!slot) {
      setActionError('Tidak dapat menambah waktu blokir baru karena semua kandidat waktu default bertumpang tindih dengan waktu blokir yang sudah ada. Ubah atau hapus waktu blokir existing terlebih dahulu.');
      return;
    }
    setActionError('');
    const next = [...current, { id, label: 'Waktu Blokir Baru', startTime: slot.startTime, endTime: slot.endTime }];
    const primary = next[0];
    setLocalConfig((prev) => ({
      ...prev,
      timeSlotBlockers: next,
      breakStartTime: primary?.startTime || prev.breakStartTime || DEFAULT_TIME_SLOT_BLOCKERS[0].startTime,
      breakEndTime: primary?.endTime || prev.breakEndTime || DEFAULT_TIME_SLOT_BLOCKERS[0].endTime
    }));
  };

  const handleChange = (index: number, patch: Partial<TimeSlotBlocker>) => {
    const current = blockers;
    const next = current.map((b, i) => (i === index ? { ...b, ...patch } : b));
    const candidate = next[index];
    const primary = next[0];
    const applyNext = () => setLocalConfig((prev) => ({
      ...prev,
      timeSlotBlockers: next,
      breakStartTime: primary?.startTime || prev.breakStartTime || DEFAULT_TIME_SLOT_BLOCKERS[0].startTime,
      breakEndTime: primary?.endTime || prev.breakEndTime || DEFAULT_TIME_SLOT_BLOCKERS[0].endTime
    }));
    if (candidate) {
      const sMin = toMinutes(candidate.startTime);
      const eMin = toMinutes(candidate.endTime);
      const hasStart = Number.isFinite(sMin);
      const hasEnd = Number.isFinite(eMin);
      if (hasStart && hasEnd && eMin <= sMin) {
        setActionError(`Waktu mulai harus lebih awal dari waktu selesai (${candidate.startTime}–${candidate.endTime}).`);
        applyNext(); // allow intermediate edits
        return;
      }
      const hasCompleteRange = hasStart && hasEnd && eMin > sMin;
      if (hasCompleteRange) {
        const overlapping = findOverlap(candidate, next, index);
        if (overlapping) {
          setActionError(`Waktu blokir "${candidate.label || candidate.id}" bertumpang tindih dengan "${overlapping.label || overlapping.id}".`);
          applyNext(); // allow intermediate edits
          return;
        }
      }
    }
    setActionError('');
    applyNext();
  };

  const handleRemove = (index: number) => {
    const removed = blockers[index];
    setLocalConfig((prev) => {
      const current: TimeSlotBlocker[] = Array.isArray(prev.timeSlotBlockers)
        ? prev.timeSlotBlockers.map((item, i) => ({
            id: String(item?.id ?? `blocker-${i + 1}`),
            label: String(item?.label ?? ''),
            startTime: String(item?.startTime ?? ''),
            endTime: String(item?.endTime ?? '')
          }))
        : normalizeTimeSlotBlockers(undefined, prev.breakStartTime, prev.breakEndTime);
      const next = current.filter((_, i) => i !== index);
      const primary = next[0];
      return {
        ...prev,
        timeSlotBlockers: next,
        breakStartTime: primary?.startTime || prev.breakStartTime || DEFAULT_TIME_SLOT_BLOCKERS[0].startTime,
        breakEndTime: primary?.endTime || prev.breakEndTime || DEFAULT_TIME_SLOT_BLOCKERS[0].endTime
      };
    });
    if (removed) {
      showUndoAction(`Waktu blokir "${removed.label || removed.id}" dihapus.`, () => {
        setLocalConfig((prev) => {
          const current: TimeSlotBlocker[] = Array.isArray(prev.timeSlotBlockers)
            ? prev.timeSlotBlockers.map((item, i) => ({
                id: String(item?.id ?? `blocker-${i + 1}`),
                label: String(item?.label ?? ''),
                startTime: String(item?.startTime ?? ''),
                endTime: String(item?.endTime ?? '')
              }))
            : normalizeTimeSlotBlockers(undefined, prev.breakStartTime, prev.breakEndTime);
          if (current.some((b) => b.id === removed.id)) return prev;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, removed);
          const primary = restored[0];
          return {
            ...prev,
            timeSlotBlockers: restored,
            breakStartTime: primary?.startTime || prev.breakStartTime || DEFAULT_TIME_SLOT_BLOCKERS[0].startTime,
            breakEndTime: primary?.endTime || prev.breakEndTime || DEFAULT_TIME_SLOT_BLOCKERS[0].endTime
          };
        });
      });
    }
  };

  const requestRemove = (index: number) => {
    setConfirmRemoveIndex(index);
  };

  const confirmRemoveTarget = confirmRemoveIndex !== null ? blockers[confirmRemoveIndex] ?? null : null;

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Waktu Blokir Slot Kunjungan</h3>
            <InlineInfo
              label="Waktu Blokir Slot Kunjungan"
              hint="Rentang waktu dalam jam operasional yang tidak tersedia untuk kunjungan (mis. istirahat balita, makan siang, agenda internal). Slot yang bertumpang tindih dengan rentang ini akan ditandai tidak tersedia."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Tambah, ubah, atau hapus waktu blokir (contoh: istirahat balita). Bisa lebih dari satu rentang.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={open ? 'Sembunyikan Waktu Blokir Slot Kunjungan' : 'Tampilkan Waktu Blokir Slot Kunjungan'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {open ? (
        <div id={contentId} className="space-y-3 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daftar Waktu Blokir</p>
              <p className="mt-0.5 text-xs text-slate-500">Kelola rentang waktu yang tidak tersedia untuk kunjungan.</p>
            </div>
          {blockers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">
              Belum ada waktu blokir. Slot kunjungan akan tersedia mengikuti jam operasional (selama kuota dan aturan lain terpenuhi).
            </div>
          ) : (
            <div className="space-y-2.5">
              {blockers.map((blocker, index) => (
                <div
                  key={blocker.id || index}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_auto] sm:items-start">
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Label
                      </label>
                      <input
                        type="text"
                        value={blocker.label}
                        onChange={(e) => handleChange(index, { label: e.target.value })}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                        placeholder="Contoh: Istirahat & Makan Siang Balita"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Mulai
                      </label>
                      <input
                        type="time"
                        value={blocker.startTime}
                        onChange={(e) => handleChange(index, { startTime: e.target.value })}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="mb-1 block text-xs font-medium text-slate-700">
                        Selesai
                      </label>
                      <input
                        type="time"
                        value={blocker.endTime}
                        onChange={(e) => handleChange(index, { endTime: e.target.value })}
                        className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      />
                    </div>
                    <div className="flex items-end sm:pt-5">
                      <button
                        type="button"
                        onClick={() => requestRemove(index)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-500"
                        aria-label={`Hapus waktu blokir ${blocker.label || blocker.id}`}
                        title="Hapus waktu blokir"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {actionError && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
              {actionError}
            </p>
          )}

          <p className="text-xs leading-snug text-slate-500">
            Slot yang tumpang tindih dengan waktu blokir akan ditandai tidak tersedia beserta labelnya. Waktu blokir tidak boleh bertumpang tindih dengan waktu blokir lain. Perubahan berlaku setelah konfigurasi disimpan.
          </p>
          </div>
          <div className="flex justify-end">
            <Tooltip placement="top">
              <TooltipTrigger>
                <button
                  type="button"
                  onClick={handleAdd}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah</span>
                </button>
              </TooltipTrigger>
              <TooltipContent showArrow>Tambah waktu blokir slot</TooltipContent>
            </Tooltip>
          </div>
        </div>
      ) : null}

      {confirmRemoveTarget && confirmRemoveIndex !== null && (
        <ConfirmDialog
          title="Hapus Waktu Blokir"
          description={
            <>
              Hapus waktu blokir <strong>{confirmRemoveTarget.label || confirmRemoveTarget.id}</strong>
              {confirmRemoveTarget.startTime && confirmRemoveTarget.endTime
                ? <> ({confirmRemoveTarget.startTime}–{confirmRemoveTarget.endTime})</>
                : null}
              ? Perubahan diterapkan ke draf konfigurasi dan baru tersimpan saat Anda menyimpan konfigurasi.
            </>
          }
          confirmLabel="Hapus"
          tone="danger"
          onCancel={() => setConfirmRemoveIndex(null)}
          onConfirm={() => {
            const index = confirmRemoveIndex;
            setConfirmRemoveIndex(null);
            handleRemove(index);
          }}
        />
      )}
      {undoAction && (
        <UndoToast
          message={undoAction.message}
          onUndo={handleUndoAction}
          onDismiss={dismissUndoAction}
        />
      )}
    </section>
  );
};
