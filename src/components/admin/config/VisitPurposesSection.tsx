import React, { useId, useState } from 'react';
import { ChevronDown, Info, Plus, Trash2 } from 'lucide-react';
import type { SystemConfig, VisitPurposeOption } from '@/src/types/booking';
import { DEFAULT_VISIT_PURPOSES, normalizeVisitPurposes } from '@/src/data/mockDatabase';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useUndoAction } from '@/src/hooks/useUndoAction';

interface VisitPurposesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

function makeUniqueId(base: string, existing: Set<string>): string {
  let id = base || 'tujuan';
  let n = 2;
  let candidate = id;
  while (existing.has(candidate)) candidate = `${id}-${n++}`;
  return candidate;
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

export const VisitPurposesSection: React.FC<VisitPurposesSectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = true
}) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const [confirmRemoveIndex, setConfirmRemoveIndex] = useState<number | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();
  const purposes = normalizeVisitPurposes(localConfig.visitPurposes);

  const updatePurposes = (next: VisitPurposeOption[]) => {
    setLocalConfig((prev) => ({
      ...prev,
      visitPurposes: next.length > 0 ? next : DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p }))
    }));
  };

  const handleAdd = () => {
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      const existing = new Set(current.map((p) => p.id));
      const id = makeUniqueId('tujuan-baru', existing);
      return {
        ...prev,
        visitPurposes: [...current, { id, label: 'Tujuan Baru', description: '' }]
      };
    });
  };

  const handleChange = (index: number, patch: Partial<VisitPurposeOption>) => {
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      const next = current.map((p, i) => (i === index ? { ...p, ...patch } : p));
      return { ...prev, visitPurposes: next };
    });
  };

  const handleRemove = (index: number) => {
    const removed = purposes[index];
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      if (current.length <= 1) return prev;
      return { ...prev, visitPurposes: current.filter((_, i) => i !== index) };
    });
    if (removed) {
      showUndoAction(`Tujuan "${removed.label || removed.id}" dihapus.`, () => {
        setLocalConfig((prev) => {
          const current = normalizeVisitPurposes(prev.visitPurposes);
          if (current.some((p) => p.id === removed.id)) return prev;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, removed);
          return { ...prev, visitPurposes: restored };
        });
      });
    }
  };

  const requestRemove = (index: number) => {
    if (purposes.length <= 1) return;
    setConfirmRemoveIndex(index);
  };

  const confirmRemoveTarget = confirmRemoveIndex !== null ? purposes[confirmRemoveIndex] ?? null : null;

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Tujuan Utama Kunjungan</h3>
            <InlineInfo
              label="Tujuan Utama Kunjungan"
              hint="Daftar tujuan yang dapat dipilih pengunjung pada formulir reservasi publik dan reservasi manual admin. Anda juga dapat mengatur batas jumlah pengunjung, field wajib, dan instruksi per tujuan."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Atur pilihan tujuan, batas pengunjung, dan kebijakan field per tujuan. ID tujuan dipertahankan agar data reservasi lama tetap terbaca.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Tambah</span>
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>Tambah tujuan kunjungan</TooltipContent>
          </Tooltip>
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={open ? 'Sembunyikan Tujuan Utama Kunjungan' : 'Tampilkan Tujuan Utama Kunjungan'}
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
          <div className="space-y-2.5">
            {purposes.map((purpose, index) => (
              <div
                key={purpose.id || index}
                className="rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-start">
                  <div className="min-w-0">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Label Tujuan
                    </label>
                    <input
                      type="text"
                      value={purpose.label}
                      onChange={(e) => handleChange(index, { label: e.target.value })}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      placeholder="Contoh: Silaturahmi"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      ID: <span className="font-mono text-slate-700">{purpose.id}</span>
                    </p>
                  </div>
                  <div className="min-w-0">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Deskripsi (opsional)
                    </label>
                    <input
                      type="text"
                      value={purpose.description || ''}
                      onChange={(e) => handleChange(index, { description: e.target.value })}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      placeholder="Penjelasan singkat tujuan kunjungan"
                    />
                  </div>
                  <div className="flex items-end sm:pt-5">
                    <button
                      type="button"
                      onClick={() => requestRemove(index)}
                      disabled={purposes.length <= 1}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-500"
                      aria-label={`Hapus tujuan ${purpose.label || purpose.id}`}
                      title={purposes.length <= 1 ? 'Minimal satu tujuan harus tersedia' : 'Hapus tujuan'}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Min. Pengunjung</label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={purpose.minVisitors ?? ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        handleChange(index, { minVisitors: v === '' ? undefined : Math.max(1, Math.floor(Number(v) || 1)) });
                      }}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      placeholder="Opsional"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">Maks. Pengunjung</label>
                    <input
                      type="number"
                      min={1}
                      max={1000}
                      value={purpose.maxVisitors ?? ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        handleChange(index, { maxVisitors: v === '' ? undefined : Math.max(1, Math.floor(Number(v) || 1)) });
                      }}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      placeholder="Opsional"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-700">Mode Persetujuan Tujuan</label>
                    <NativeSelect
                      value={purpose.approvalMode || 'inherit'}
                      onChange={(e) => {
                        const v = e.target.value;
                        handleChange(index, { approvalMode: v === 'manual' || v === 'auto_confirm' ? v : undefined });
                      }}
                      className="min-h-10 h-10 rounded-xl border-slate-200 text-sm shadow-none"
                    >
                      <NativeSelectOption value="inherit">Ikuti mode global</NativeSelectOption>
                      <NativeSelectOption value="manual">Manual (wajib disetujui admin)</NativeSelectOption>
                      <NativeSelectOption value="auto_confirm">Otomatis disetujui</NativeSelectOption>
                    </NativeSelect>
                    <p className="mt-1 text-[11px] leading-snug text-slate-500">Aturan auto-approve kondisional global (jika aktif dan cocok) tetap dapat menyetujui reservasi secara otomatis.</p>
                  </div>
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-medium text-slate-700 sm:mt-5">
                    <input
                      type="checkbox"
                      checked={purpose.requiresOrganization === true}
                      onChange={(e) => handleChange(index, { requiresOrganization: e.target.checked ? true : undefined })}
                      className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
                    />
                    <span>Wajib isi organisasi/komunitas</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-medium text-slate-700 sm:mt-5">
                    <input
                      type="checkbox"
                      checked={purpose.requiresDonationNotes === true}
                      onChange={(e) => handleChange(index, { requiresDonationNotes: e.target.checked ? true : undefined })}
                      className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
                    />
                    <span>Wajib isi catatan/donasi</span>
                  </label>
                  <div className="sm:col-span-2 lg:col-span-4">
                    <label className="mb-1 block text-xs font-medium text-slate-700">Instruksi khusus tujuan (opsional)</label>
                    <textarea
                      rows={2}
                      value={purpose.extraInstructions || ''}
                      onChange={(e) => handleChange(index, { extraInstructions: e.target.value || undefined })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
                      placeholder="Contoh: Untuk syukuran, mohon cantumkan jumlah anak & rencana kegiatan singkat."
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs leading-snug text-slate-500">
            Batas pengunjung per tujuan akan divalidasi di form publik, form admin, server lokal, dan Google Apps Script. Field wajib per tujuan menimpa kebijakan umum form jika diaktifkan.
          </p>
        </div>
      ) : null}

      {confirmRemoveTarget && confirmRemoveIndex !== null && (
        <ConfirmDialog
          title="Hapus Tujuan Kunjungan"
          description={
            <>
              Hapus tujuan <strong>{confirmRemoveTarget.label || confirmRemoveTarget.id}</strong>? Perubahan diterapkan ke draf konfigurasi dan baru tersimpan saat Anda menyimpan konfigurasi. Reservasi lama tetap terbaca berdasarkan ID tujuan yang tersimpan.
            </>
          }
          confirmLabel="Hapus Tujuan"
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
