import React, { useId, useState } from 'react';
import { ChevronDown, Loader2, Plus, Trash2 } from 'lucide-react';
import type { BlockedDate, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate } from '@/src/utils/date';
import { findRecurringBlockedDate } from '@/src/data/recurringBlockedDates';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { useUndoAction } from '@/src/hooks/useUndoAction';

interface BlockedDatesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onUpdateConfig: (newConfig: SystemConfig) => Promise<SystemConfig | null>;
  defaultOpen?: boolean;
}

export const BlockedDatesSection: React.FC<BlockedDatesSectionProps> = ({
  localConfig,
  setLocalConfig,
  onUpdateConfig,
  defaultOpen = true
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const [newBlockDate, setNewBlockDate] = useState<string>('');
  const [newBlockReason, setNewBlockReason] = useState<string>('');
  const [pendingAction, setPendingAction] = useState<'add' | string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string>('');
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();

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
    const updated = {
      ...localConfig,
      blockedDates: [...(localConfig.blockedDates || []), newBlocked]
    };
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
    const updated = {
      ...localConfig,
      blockedDates: (localConfig.blockedDates || []).filter((b) => b.id !== id)
    };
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
          const restoredConfig = {
            ...saved,
            blockedDates: [...(saved.blockedDates || []).filter((b) => b.id !== removed.id), removed]
          };
          const restored = await onUpdateConfig(restoredConfig);
          setPendingAction(null);
          if (restored) {
            setLocalConfig(restored);
          } else {
            setActionError('Gagal mengurungkan penghapusan tanggal libur. Coba lagi.');
          }
        });
      }
    } else {
      setActionError('Tanggal libur gagal diperbarui. Coba lagi.');
    }
  };

  const requestRemoveBlockedDate = (id: string) => {
    if (pendingAction) return;
    setConfirmRemoveId(id);
  };

  const confirmRemoveTarget = confirmRemoveId
    ? (localConfig.blockedDates || []).find((b) => b.id === confirmRemoveId) ?? null
    : null;

  const isAdding = pendingAction === 'add';
  const blockedDates = Array.isArray(localConfig.blockedDates) ? localConfig.blockedDates : [];

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Tanggal Diblokir / Ditutup</h3>
            <InlineInfo
              label="Tanggal Diblokir / Ditutup"
              hint="Kelola tanggal yang tidak menerima kunjungan karena libur atau agenda internal. Perubahan tanggal blokir disimpan langsung."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Tambah atau hapus tanggal libur/agenda internal yang menutup jadwal kunjungan.
          </p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? 'Sembunyikan Tanggal Diblokir / Ditutup' : 'Tampilkan Tanggal Diblokir / Ditutup'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>

      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tambah Tanggal Blokir</p>
              <p className="mt-0.5 text-xs text-slate-500">Pilih tanggal dan beri alasan singkat. Perubahan disimpan langsung.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="sm:w-[12rem]">
                <LabelHint
                  htmlFor="blocked-date"
                  label="Tanggal Ditutup"
                  hint="Pilih tanggal yang tidak menerima kunjungan (libur/agenda internal)."
                />
                <input
                  id="blocked-date"
                  type="date"
                  value={newBlockDate}
                  onChange={e => setNewBlockDate(e.target.value)}
                  disabled={pendingAction !== null}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 disabled:opacity-60 sm:text-[13px]"
                />
              </div>
              <div className="flex-1">
                <LabelHint
                  htmlFor="blocked-reason"
                  label="Alasan Penutupan"
                  hint="Keterangan singkat alasan penutupan (mis. vaksinasi, renovasi, agenda internal)."
                />
                <input
                  id="blocked-reason"
                  type="text"
                  value={newBlockReason}
                  onChange={e => setNewBlockReason(e.target.value)}
                  disabled={pendingAction !== null}
                  placeholder="Alasan (misal: Vaksinasi / Renovasi)"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 disabled:opacity-60 sm:text-[13px]"
                />
              </div>
              <button
                type="button"
                onClick={handleAddBlockedDate}
                disabled={!newBlockDate || pendingAction !== null}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:text-[13px]"
              >
                {isAdding ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                {isAdding ? 'Menyimpan…' : 'Tambah Blokir'}
              </button>
            </div>
          </div>

          {actionError && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
              {actionError}
            </p>
          )}

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daftar Tanggal Blokir</p>
              <p className="mt-0.5 text-xs text-slate-500">Tanggal yang sudah diblokir. Hapus item untuk membuka kembali tanggal tersebut.</p>
            </div>
            {blockedDates.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-500">
                Belum ada tanggal blokir. Tambahkan tanggal libur atau agenda internal jika diperlukan.
              </div>
            ) : (
              <div className="space-y-2">
                {blockedDates.map(b => {
                  const isRemoving = pendingAction === b.id;
                  return (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 p-3"
                    >
                      <div className="min-w-0">
                        <span className="mr-2 font-mono text-sm font-semibold text-slate-900">
                          {formatDisplayDate(b.date, localConfig.dateFormat)}
                        </span>
                        <span className="text-sm text-slate-600">{b.reason}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => requestRemoveBlockedDate(b.id)}
                        disabled={pendingAction !== null}
                        aria-label={`Hapus blokir tanggal ${formatDisplayDate(b.date, localConfig.dateFormat)}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRemoving ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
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
