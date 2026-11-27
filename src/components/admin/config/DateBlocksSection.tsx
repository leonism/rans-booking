import React, { useId, useState } from 'react';
import { ChevronDown, Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, DateSpecificTimeSlotBlocker, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { findRecurringBlockedDate } from '@/src/data/recurringBlockedDates';
import { normalizeDateSpecificTimeSlotBlockers } from '@/src/data/dateSpecificTimeSlotBlockers';
import { normalizeTimeSlotBlockers } from '@/src/data/timeSlotBlockers';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { useUndoAction } from '@/src/hooks/useUndoAction';

interface DateBlocksSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  defaultOpen?: boolean;
}

function toMinutes(t: string) {
  const m = String(t || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return NaN;
  return Number(m[1]) * 60 + Number(m[2]);
}
function rangesOverlap(aS: string, aE: string, bS: string, bE: string) {
  const as = toMinutes(aS), ae = toMinutes(aE), bs = toMinutes(bS), be = toMinutes(bE);
  if (![as, ae, bs, be].every(Number.isFinite)) return false;
  return as < be && ae > bs;
}
function slugifyId(value: string): string {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}
function makeUniqueId(base: string, existing: Set<string>): string {
  let id = base || 'date-blocker';
  let n = 2;
  let candidate = id;
  while (existing.has(candidate)) candidate = `${id}-${n++}`;
  return candidate;
}

export const DateBlocksSection: React.FC<DateBlocksSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  defaultOpen = false
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  // Full-day blocked dates (immediate save)
  const [newBlockDate, setNewBlockDate] = useState('');
  const [newBlockReason, setNewBlockReason] = useState('');
  const [pendingAction, setPendingAction] = useState<'add' | string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  // Date-specific time-slot blockers (draft, saved with global config save)
  const [confirmRemoveSlotIndex, setConfirmRemoveSlotIndex] = useState<number | null>(null);
  const [slotActionError, setSlotActionError] = useState('');

  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

  const blockedDates = Array.isArray(localConfig.blockedDates) ? localConfig.blockedDates : [];
  const slotBlockers: DateSpecificTimeSlotBlocker[] = Array.isArray(localConfig.dateSpecificTimeSlotBlockers)
    ? localConfig.dateSpecificTimeSlotBlockers.map((b, i) => ({
        id: String(b?.id || `date-blocker-${i + 1}`),
        date: String(b?.date || '').slice(0, 10),
        startTime: String(b?.startTime || ''),
        endTime: String(b?.endTime || ''),
        reason: String(b?.reason || '')
      }))
    : normalizeDateSpecificTimeSlotBlockers(localConfig.dateSpecificTimeSlotBlockers);

  /* ---------- Full-day blocked dates (immediate save) ---------- */
  const handleAddBlockedDate = async () => {
    if (!newBlockDate || pendingAction) return;
    setActionError('');
    const normalizedDate = String(newBlockDate).slice(0, 10);
    const existing = (localConfig.blockedDates || []).find((b) => String(b?.date || '').slice(0, 10) === normalizedDate);
    if (existing) {
      setActionError(`Tanggal ${formatDisplayDate(normalizedDate, localConfig.dateFormat)} sudah diblokir${existing.reason ? ` (${existing.reason})` : ''}. Pilih tanggal lain.`);
      return;
    }
    const recurring = findRecurringBlockedDate(normalizedDate, localConfig.recurringBlockedDates);
    if (recurring) {
      setActionError(`Tanggal ${formatDisplayDate(normalizedDate, localConfig.dateFormat)} sudah diblokir oleh pola berulang "${recurring.reason}". Pilih tanggal lain.`);
      return;
    }
    const newBlocked: BlockedDate = {
      id: 'block-' + Date.now(),
      date: normalizedDate,
      reason: newBlockReason || 'Agenda Internal Panti'
    };
    const updated = { ...localConfig, blockedDates: [...(localConfig.blockedDates || []), newBlocked] };
    setLocalConfig(updated);
    setPendingAction('add');
    const saved = await onUpdateConfig(updated);
    setPendingAction(null);
    if (saved) {
      setLocalConfig(saved);
      setNewBlockDate('');
      setNewBlockReason('');
    } else {
      setActionError('Tanggal libur gagal disimpan. Coba lagi.');
    }
  };

  const handleRemoveBlockedDate = async (id: string) => {
    if (pendingAction) return;
    setActionError('');
    const removed = (localConfig.blockedDates || []).find((b) => b.id === id);
    const updated = { ...localConfig, blockedDates: (localConfig.blockedDates || []).filter((b) => b.id !== id) };
    setLocalConfig(updated);
    setPendingAction(id);
    const saved = await onUpdateConfig(updated);
    setPendingAction(null);
    if (saved) {
      setLocalConfig(saved);
      if (removed) {
        showUndoAction(`Tanggal libur ${formatDisplayDate(removed.date, localConfig.dateFormat)} dihapus.`, async () => {
          setActionError('');
          setLocalConfig((prev) => {
            const exists = (prev.blockedDates || []).some((b) => b.id === removed.id);
            if (exists) return prev;
            return { ...prev, blockedDates: [...(prev.blockedDates || []), removed] };
          });
          setPendingAction(`undo-${removed.id}`);
          const restoredConfig = { ...saved, blockedDates: [...(saved.blockedDates || []).filter((b) => b.id !== removed.id), removed] };
          const restored = await onUpdateConfig(restoredConfig);
          setPendingAction(null);
          if (restored) setLocalConfig(restored);
          else setActionError('Gagal mengurungkan penghapusan tanggal libur. Coba lagi.');
        });
      }
    } else {
      setActionError('Tanggal libur gagal diperbarui. Coba lagi.');
    }
  };

  const confirmRemoveTarget = confirmRemoveId ? blockedDates.find((b) => b.id === confirmRemoveId) ?? null : null;
  const isAdding = pendingAction === 'add';

  /* ---------- Date-specific time-slot blockers (draft) ---------- */
  const updateSlotBlockers = (next: DateSpecificTimeSlotBlocker[]) => {
    setLocalConfig((prev) => ({ ...prev, dateSpecificTimeSlotBlockers: next }));
  };

  const getSlotBlockerConflict = (candidate: DateSpecificTimeSlotBlocker, skipId?: string): string => {
    const date = String(candidate.date || '').slice(0, 10);
    const startMin = toMinutes(candidate.startTime);
    const endMin = toMinutes(candidate.endTime);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(startMin) || !Number.isFinite(endMin)) return '';
    if (endMin <= startMin) return `Waktu mulai harus lebih awal dari waktu selesai (${candidate.startTime}–${candidate.endTime}).`;

    const fullDay = (localConfig.blockedDates || []).find((b) => String(b?.date || '').slice(0, 10) === date);
    if (fullDay) {
      return `Tanggal ${formatDisplayDate(date, localConfig.dateFormat)} sudah diblokir penuh hari${fullDay.reason ? ` (${fullDay.reason})` : ''}. Hapus/ubah tanggal blokir penuh hari terlebih dahulu, atau pilih tanggal lain.`;
    }
    const recurringDay = findRecurringBlockedDate(date, localConfig.recurringBlockedDates);
    if (recurringDay) {
      return `Tanggal ${formatDisplayDate(date, localConfig.dateFormat)} sudah ditutup oleh pola berulang "${recurringDay.reason}". Pilih tanggal lain.`;
    }

    const recurringBlockers = normalizeTimeSlotBlockers(localConfig.timeSlotBlockers, localConfig.breakStartTime, localConfig.breakEndTime);
    const recurringOverlap = recurringBlockers.find((b) => rangesOverlap(candidate.startTime, candidate.endTime, b.startTime, b.endTime));
    if (recurringOverlap) {
      return `Rentang waktu bertumpang tindih dengan "Waktu Blokir Slot Kunjungan" harian: "${recurringOverlap.label || recurringOverlap.id}" (${recurringOverlap.startTime}–${recurringOverlap.endTime}). Pilih rentang lain.`;
    }

    const sameDateOverlap = slotBlockers.find((b) => b.id !== skipId && b.date === date && rangesOverlap(candidate.startTime, candidate.endTime, b.startTime, b.endTime));
    if (sameDateOverlap) {
      return `Blokir "${candidate.reason || candidate.id}" bertumpang tindih dengan "${sameDateOverlap.reason || sameDateOverlap.id}" pada tanggal yang sama.`;
    }
    return '';
  };

  const handleAddSlotBlocker = () => {
    const existing = new Set(slotBlockers.map((b) => b.id));
    const today = new Date().toISOString().slice(0, 10);
    const id = makeUniqueId(slugifyId(`date-blocker-${today}`) || 'date-blocker', existing);
    const baseCandidate = { id, date: today, startTime: '12:00', endTime: '13:00', reason: 'Blokir waktu khusus' };
    const candidates = [
      { startTime: '12:00', endTime: '13:00' },
      { startTime: '13:00', endTime: '14:00' },
      { startTime: '14:00', endTime: '15:00' },
      { startTime: '10:00', endTime: '11:00' },
      { startTime: '15:00', endTime: '16:00' }
    ];
    const picked = candidates.find((c) => !getSlotBlockerConflict({ ...baseCandidate, ...c }));
    if (!picked) {
      const reason = getSlotBlockerConflict(baseCandidate);
      setSlotActionError(reason || 'Tidak dapat menambah blokir default pada tanggal hari ini. Pilih tanggal/waktu lain secara manual setelah menambah entri.');
      // still add a default entry so user can edit it? No, better give clear error; but user can't add if all conflict. Add with today's date but no conflicting time by trying wider? Better: add entry with a safe fallback - if full day blocked, don't add. If only time conflicts, find any non-conflicting slot is hard. Just report.
      return;
    }
    setSlotActionError('');
    updateSlotBlockers([...slotBlockers, { ...baseCandidate, ...picked }]);
  };

  const handleChangeSlotBlocker = (index: number, patch: Partial<DateSpecificTimeSlotBlocker>) => {
    const next = slotBlockers.map((b, i) => (i === index ? { ...b, ...patch } : b));
    const c = next[index];
    if (c) {
      const conflict = getSlotBlockerConflict(c, c.id);
      if (conflict) {
        setSlotActionError(conflict);
        updateSlotBlockers(next); // allow intermediate edits; user can fix the range
        return;
      }
    }
    setSlotActionError('');
    updateSlotBlockers(next);
  };

  const handleRemoveSlotBlocker = (index: number) => {
    const removed = slotBlockers[index];
    const next = slotBlockers.filter((_, i) => i !== index);
    updateSlotBlockers(next);
    if (removed) {
      showUndoAction(`Blokir waktu ${removed.date} ${removed.startTime}-${removed.endTime} dihapus.`, () => {
        setLocalConfig((prev) => {
          const cur = Array.isArray(prev.dateSpecificTimeSlotBlockers) ? [...prev.dateSpecificTimeSlotBlockers] : [];
          if (cur.some((b) => b.id === removed.id)) return prev;
          cur.splice(Math.min(index, cur.length), 0, removed);
          return { ...prev, dateSpecificTimeSlotBlockers: cur };
        });
      });
    }
  };

  const confirmRemoveSlotTarget = confirmRemoveSlotIndex !== null ? slotBlockers[confirmRemoveSlotIndex] ?? null : null;

  return (
    <section id="blocked-dates" data-config-section="blocked-dates" className="scroll-mt-24 rounded-xl border border-slate-200/80 bg-slate-50/40">

      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Penutupan & Blokir Tanggal</h3>
            <InlineInfo
              label="Penutupan & Blokir Tanggal"
              hint="Kelola penutupan penuh hari dan blokir rentang jam pada tanggal tertentu. Penutupan penuh hari disimpan langsung; blokir rentang jam disimpan saat Simpan Konfigurasi."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Atur tanggal yang ditutup penuh atau blokir jam tertentu pada tanggal spesifik.
          </p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? 'Sembunyikan Penutupan & Blokir Tanggal' : 'Tampilkan Penutupan & Blokir Tanggal'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>

      {open ? (
        <div id={contentId} className="space-y-5 px-4 pb-4 sm:px-5 sm:pb-5">
          {/* ===== Full-day blocked dates ===== */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">Tanggal Diblokir / Ditutup Penuh Hari</h4>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 ring-1 ring-amber-200/70">Simpan langsung</span>
            </div>

            <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tambah Tanggal Blokir</p>
                <p className="mt-0.5 text-xs text-slate-500">Pilih tanggal dan beri alasan singkat. Perubahan disimpan langsung.</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="sm:w-[12rem]">
                  <LabelHint htmlFor="blocked-date" label="Tanggal Ditutup" hint="Pilih tanggal yang tidak menerima kunjungan (libur/agenda internal)." />
                  <input id="blocked-date" type="date" value={newBlockDate} onChange={(e) => setNewBlockDate(e.target.value)} disabled={pendingAction !== null} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 disabled:opacity-60 sm:text-[13px]" />
                </div>
                <div className="flex-1">
                  <LabelHint htmlFor="blocked-reason" label="Alasan Penutupan" hint="Keterangan singkat alasan penutupan (mis. vaksinasi, renovasi, agenda internal)." />
                  <input id="blocked-reason" type="text" value={newBlockReason} onChange={(e) => setNewBlockReason(e.target.value)} disabled={pendingAction !== null} placeholder="Alasan (misal: Vaksinasi / Renovasi)" className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 disabled:opacity-60 sm:text-[13px]" />
                </div>
                <button type="button" onClick={handleAddBlockedDate} disabled={!newBlockDate || pendingAction !== null} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]">
                  {isAdding ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                  {isAdding ? 'Menyimpan…' : 'Tambah Blokir'}
                </button>
              </div>
            </div>

            {actionError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">{actionError}</p>}

            <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
              <div className="mb-3">
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daftar Tanggal Blokir</p>
                  <InlineInfo
                    label="Daftar Tanggal Blokir"
                    hint="Daftar tanggal yang ditutup penuh hari. Pengunjung tidak dapat memilih tanggal ini. Penghapusan disimpan langsung dan dapat diurungkan."
                  />
                </div>
                <p className="mt-0.5 text-xs text-slate-500">Tanggal yang sudah diblokir. Hapus item untuk membuka kembali tanggal tersebut.</p>
              </div>
              {blockedDates.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-500">Belum ada tanggal blokir. Tambahkan tanggal libur atau agenda internal jika diperlukan.</div>
              ) : (
                <div className="space-y-2">
                  {blockedDates.map((b) => {
                    const isRemoving = pendingAction === b.id;
                    return (
                      <div key={b.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 p-3">
                        <div className="min-w-0">
                          <span className="mr-2 font-mono text-sm font-semibold text-slate-900">{formatDisplayDate(b.date, localConfig.dateFormat)}</span>
                          <span className="text-sm text-slate-600">{b.reason}</span>
                        </div>
                        <button type="button" onClick={() => { if (!pendingAction) setConfirmRemoveId(b.id); }} disabled={pendingAction !== null} aria-label={`Hapus blokir tanggal ${formatDisplayDate(b.date, localConfig.dateFormat)}`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50">
                          {isRemoving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Trash2 className="h-4 w-4" aria-hidden="true" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <hr className="border-slate-200/80" />

          {/* ===== Date-specific time-slot blockers ===== */}
          <div id="date-specific-time-slot-blockers" data-config-section="date-specific-time-slot-blockers" className="scroll-mt-24 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-600">Blokir Slot Waktu pada Tanggal Tertentu</h4>
                  <InlineInfo
                    label="Blokir Slot Waktu pada Tanggal Tertentu"
                    hint="Blokir rentang jam tertentu hanya pada tanggal spesifik (mis. acara internal atau penutupan sebagian hari). Tidak memengaruhi tanggal lain. Perubahan disimpan saat Simpan Konfigurasi."
                  />
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/70">Draft config</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">Blokir rentang jam tertentu hanya pada tanggal spesifik. Perubahan disimpan saat Anda klik Simpan Konfigurasi.</p>
              </div>
              <button type="button" onClick={handleAddSlotBlocker} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-lg bg-brand-primary px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah Blokir Jam</span>
              </button>
            </div>

            {slotActionError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">{slotActionError}</p>}

            {slotBlockers.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-500">Belum ada blokir waktu untuk tanggal tertentu.</div>
            ) : (
              <div className="space-y-3">
                {slotBlockers.map((b, index) => (
                  <div key={b.id} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,1fr)_140px_140px_140px_auto] sm:items-end">
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600">Alasan / label</span>
                      <input value={b.reason} onChange={(e) => handleChangeSlotBlocker(index, { reason: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" placeholder="Contoh: Acara internal" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600">Tanggal</span>
                      <input type="date" value={b.date} onChange={(e) => handleChangeSlotBlocker(index, { date: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600">Mulai</span>
                      <input type="time" value={b.startTime} onChange={(e) => handleChangeSlotBlocker(index, { startTime: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-medium text-slate-600">Selesai</span>
                      <input type="time" value={b.endTime} onChange={(e) => handleChangeSlotBlocker(index, { endTime: e.target.value })} className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
                    </label>
                    <div className="flex justify-end sm:pb-0.5">
                      <button type="button" onClick={() => setConfirmRemoveSlotIndex(index)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-500" aria-label={`Hapus blokir ${b.reason || b.date}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {confirmRemoveTarget && (
        <ConfirmDialog
          title="Hapus Tanggal Libur"
          description={
            <>
              Hapus tanggal libur <strong>{formatDisplayDate(confirmRemoveTarget.date, localConfig.dateFormat)}</strong>
              {confirmRemoveTarget.reason ? <> ({confirmRemoveTarget.reason})</> : null}? Perubahan akan langsung disimpan.
            </>
          }
          confirmLabel="Hapus"
          tone="danger"
          busy={pendingAction === confirmRemoveTarget.id}
          onCancel={() => setConfirmRemoveId(null)}
          onConfirm={() => {
            const id = confirmRemoveTarget.id;
            setConfirmRemoveId(null);
            void handleRemoveBlockedDate(id);
          }}
        />
      )}

      {confirmRemoveSlotTarget && (
        <ConfirmDialog
          title="Hapus blokir waktu?"
          description={`Blokir "${confirmRemoveSlotTarget.reason || 'Waktu Tidak Tersedia'}" pada ${confirmRemoveSlotTarget.date} ${confirmRemoveSlotTarget.startTime}-${confirmRemoveSlotTarget.endTime} akan dihapus.`}
          confirmLabel="Hapus"
          tone="danger"
          onCancel={() => setConfirmRemoveSlotIndex(null)}
          onConfirm={() => { handleRemoveSlotBlocker(confirmRemoveSlotIndex!); setConfirmRemoveSlotIndex(null); }}
        />
      )}

      {undoAction && (
        <UndoToast
          message={undoAction.message}
          onUndo={handleUndoAction}
          onDismiss={dismissUndoAction}
          disabled={pendingAction !== null}
        />
      )}
    </section>
  );
};
