import React from 'react';
import { Ban, Check, ChevronDown, GripVertical, Plus, Trash2 } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { UndoToast } from '@/src/components/admin/shared/UndoToast';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { useVisitPurposesSection } from '@/src/components/admin/config/useVisitPurposesSection';
import { CONFIG_CONTROL_CLASS, CONFIG_INPUT_CLASS, CONFIG_TEXTAREA_CLASS, CONFIG_SELECT_ALIGN_CLASS, CONFIG_HELP_CLASS, CONFIG_LABEL_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { RECORD_ICON_ACTION_CLASS as ACTION_BTN } from '@/src/components/admin/config/shared/recordCardStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface VisitPurposesSectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

export const VisitPurposesSection: React.FC<VisitPurposesSectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = true
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const vm = useVisitPurposesSection({ localConfig, setLocalConfig, defaultOpen });
  const { open, setOpen, contentId, purposes, confirmRemoveIndex } = vm;
  const confirmRemoveTarget = confirmRemoveIndex !== null ? purposes[confirmRemoveIndex] ?? null : null;
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[length:var(--text-15)]">Tujuan Utama Kunjungan</h3>
            <InlineInfo
              label="Tujuan Utama Kunjungan"
              hint="Daftar tujuan yang dapat dipilih pengunjung pada formulir reservasi publik dan reservasi manual admin. Anda juga dapat mengatur batas jumlah pengunjung, field wajib, dan instruksi per tujuan."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Atur pilihan tujuan, batas pengunjung, dan kebijakan field per tujuan. ID tujuan dipertahankan agar data reservasi lama tetap terbaca.')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Tooltip placement="top">
            <TooltipTrigger>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={contentId}
                aria-label={open ? 'Sembunyikan Tujuan Utama Kunjungan' : 'Tampilkan Tujuan Utama Kunjungan'}
                className={[
                  'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500',
                  'transition-colors hover:bg-slate-50 hover:text-slate-700',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary',
                ].join(' ')}
              >
                <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent showArrow>{String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Daftar Tujuan Kunjungan</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Kelola label, deskripsi, batas pengunjung, dan aturan per tujuan. Perubahan diterapkan setelah konfigurasi disimpan.')}</p>
            </div>
          <div className="space-y-2.5">
            {purposes.map((purpose, index) => {
              const collapsed = vm.collapsedIds.has(purpose.id);
              const isPublished = purpose.isPublished !== false;
              return (
                <div
                  key={purpose.id || index}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverIndex !== index) setDragOverIndex(index);
                  }}
                  onDragLeave={() => setDragOverIndex((curr) => (curr === index ? null : curr))}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = dragIndex ?? Number(e.dataTransfer.getData('text/plain'));
                    if (Number.isFinite(from) && from !== index) vm.movePurpose(from, index);
                    setDragIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`rounded-xl border bg-white p-3 transition-[border-color,box-shadow,opacity] ${
                    isPublished ? 'border-slate-200' : 'border-amber-200/80 bg-amber-50/20'
                  } ${dragIndex === index ? 'opacity-60' : ''} ${dragOverIndex === index && dragIndex !== index ? 'ring-2 ring-brand-primary/30' : ''}`}
                >
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-start">
                    <div className="sm:pt-5">
                      <label className={`${CONFIG_LABEL_CLASS} sm:hidden`}>Urutan</label>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          draggable
                          onDragStart={(e) => {
                            setDragIndex(index);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', String(index));
                          }}
                          onDragEnd={() => {
                            setDragIndex(null);
                            setDragOverIndex(null);
                          }}
                          className={[
                            'inline-flex h-10 w-10 cursor-grab items-center justify-center rounded-xl border border-slate-200',
                            'bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700',
                            'active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary',
                          ].join(' ')}
                          aria-label={`Geser urutan tujuan ${purpose.label || purpose.id}`}
                          title={String(t('admin.a11y.dragReorderItem'))}
                          onClick={(e) => e.preventDefault()}
                        >
                          <GripVertical className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={Math.max(0, purposes.length - 1)}
                          value={index}
                          onChange={(e) => {
                            const next = Math.max(0, Math.min(purposes.length - 1, Math.floor(Number(e.target.value) || 0)));
                            if (next !== index) vm.movePurpose(index, next);
                          }}
                          className={`${CONFIG_CONTROL_CLASS} w-16 text-center font-semibold`}
                          aria-label={`Urutan tujuan ${purpose.label || purpose.id} (0 = pertama)`}
                          title={String(t('admin.a11y.displayOrder'))}
                        />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-2">
                        <label className="block text-xs font-medium text-slate-700">
                          Label Tujuan
                        </label>
                        {!isPublished && (
                          <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[length:var(--text-10)] font-semibold text-amber-800 ring-1 ring-amber-200/70">
                            Unpublished
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={purpose.label}
                        onChange={(e) => vm.handleChange(index, { label: e.target.value })}
                        className={CONFIG_INPUT_CLASS}
                        placeholder={String(t('admin.a11y.purposeLabelPlaceholder'))}
                      />
                      <p className={CONFIG_HELP_CLASS}>
                        ID: <span className="font-mono text-slate-700">{purpose.id}</span>
                      </p>
                    </div>
                    <div className="min-w-0">
                      <label className={CONFIG_LABEL_CLASS}>
                        Deskripsi (opsional)
                      </label>
                      <input
                        type="text"
                        value={purpose.description || ''}
                        onChange={(e) => vm.handleChange(index, { description: e.target.value })}
                        className={`h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 sm:text-[length:var(--text-13)] ${
                          (purpose.description || '').trim().length > 0 && (purpose.description || '').trim().length < 10
                            ? 'border-amber-300 focus:border-amber-400 focus:ring-amber-200/50'
                            : 'border-slate-200 focus:border-brand-primary focus:ring-brand-primary/15'
                        }`}
                        placeholder={String(t('admin.a11y.purposeDescPlaceholder'))}
                      />
                      {(purpose.description || '').trim().length > 0 && (purpose.description || '').trim().length < 10 && (
                        <p className="mt-1 text-[length:var(--text-11)] text-amber-700">{tr('Deskripsi minimal 10 karakter agar kartu tujuan tampil informatif di sisi publik.')}</p>
                      )}
                    </div>
                    <div className="flex items-end gap-1.5 sm:pt-5">
                      <Tooltip placement="top">
                        <TooltipTrigger>
                          <button
                            type="button"
                            onClick={() => vm.toggleCollapsed(purpose.id)}
                            aria-expanded={!collapsed}
                            aria-label={collapsed ? `Tampilkan detail tujuan ${purpose.label || purpose.id}` : `Sembunyikan detail tujuan ${purpose.label || purpose.id}`}
                            className={ACTION_BTN}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${collapsed ? '' : 'rotate-180'}`} aria-hidden="true" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent showArrow>{collapsed ? 'Tampilkan detail' : 'Sembunyikan detail'}</TooltipContent>
                      </Tooltip>
                      <Tooltip placement="top">
                        <TooltipTrigger>
                          <button
                            type="button"
                            onClick={() => vm.togglePublished(index)}
                            aria-label={isPublished ? `Unpublish tujuan ${purpose.label || purpose.id}` : `Publish tujuan ${purpose.label || purpose.id}`}
                            className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                              isPublished
                                ? 'border-brand-primary bg-brand-primary text-white hover:bg-brand-dark'
                                : 'border-brand-dark bg-brand-dark text-white hover:bg-brand-primary'
                            }`}
                          >
                            {isPublished ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />}
                            <span>{isPublished ? 'Published' : 'Unpublished'}</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent showArrow>{isPublished ? 'Status: Published. Klik untuk unpublish (sembunyikan dari form publik).' : 'Status: Unpublished. Klik untuk publish (tampilkan di form publik).'}</TooltipContent>
                      </Tooltip>
                      <button
                        type="button"
                        onClick={() => vm.requestRemove(index)}
                        disabled={purposes.length <= 1}
                        className={ACTION_BTN}
                        aria-label={`Hapus tujuan ${purpose.label || purpose.id}`}
                        title={purposes.length <= 1 ? 'Minimal satu tujuan harus tersedia' : 'Hapus tujuan'}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {!collapsed && (
                    <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className={CONFIG_LABEL_CLASS}>Min. Pengunjung</label>
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={purpose.minVisitors ?? ''}
                          onChange={(e) => {
                            const v = e.target.value;
                            vm.handleChange(index, { minVisitors: v === '' ? undefined : Math.max(1, Math.floor(Number(v) || 1)) });
                          }}
                          className={CONFIG_INPUT_CLASS}
                          placeholder={String(t('admin.a11y.optionalPlaceholder'))}
                        />
                      </div>
                      <div>
                        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <span>Maks. Pengunjung</span>
                          <InlineInfo label="Maks. Pengunjung" hint="Batas maksimum jumlah pengunjung untuk tujuan ini. Kosongkan jika tidak ada batas maksimum khusus." />
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={1000}
                          value={purpose.maxVisitors ?? ''}
                          onChange={(e) => {
                            const v = e.target.value;
                            vm.handleChange(index, { maxVisitors: v === '' ? undefined : Math.max(1, Math.floor(Number(v) || 1)) });
                          }}
                          className={CONFIG_INPUT_CLASS}
                          placeholder={String(t('admin.a11y.optionalPlaceholder'))}
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-2">
                        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <span>Mode Persetujuan Tujuan</span>
                          <InlineInfo label="Mode Persetujuan Tujuan" hint="Override mode persetujuan untuk tujuan ini. Ikuti mode global, wajib manual, atau otomatis disetujui." />
                        </label>
                        <NativeSelect
                          value={purpose.approvalMode || 'inherit'}
                          onChange={(e) => {
                            const v = e.target.value;
                            vm.handleChange(index, { approvalMode: v === 'manual' || v === 'auto_confirm' ? v : undefined });
                          }}
                          className={CONFIG_SELECT_ALIGN_CLASS}
                        >
                          <NativeSelectOption value="inherit">Ikuti mode global</NativeSelectOption>
                          <NativeSelectOption value="manual">Manual (wajib disetujui admin)</NativeSelectOption>
                          <NativeSelectOption value="auto_confirm">Otomatis disetujui</NativeSelectOption>
                        </NativeSelect>
                        <p className={CONFIG_HELP_CLASS}>{tr('Aturan auto-approve kondisional global (jika aktif dan cocok) tetap dapat menyetujui reservasi secara otomatis.')}</p>
                      </div>

                      <label className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 sm:col-span-1 lg:col-span-2">
                        <input
                          type="checkbox"
                          checked={purpose.requiresOrganization === true}
                          onChange={(e) => vm.handleChange(index, { requiresOrganization: e.target.checked ? true : undefined })}
                          className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
                        />
                        <span className="inline-flex items-center gap-1.5"><span>Wajib isi organisasi/komunitas</span><InlineInfo label="Wajib isi organisasi/komunitas" hint="Jika aktif, pengunjung yang memilih tujuan ini harus mengisi field organisasi/komunitas." /></span>
                      </label>
                      <label className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 sm:col-span-1 lg:col-span-2">
                        <input
                          type="checkbox"
                          checked={purpose.requiresDonationNotes === true}
                          onChange={(e) => vm.handleChange(index, { requiresDonationNotes: e.target.checked ? true : undefined })}
                          className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
                        />
                        <span className="inline-flex items-center gap-1.5"><span>Wajib isi catatan/donasi</span><InlineInfo label="Wajib isi catatan/donasi" hint="Jika aktif, pengunjung yang memilih tujuan ini harus mengisi field catatan/donasi." /></span>
                      </label>

                      <div className="sm:col-span-2 lg:col-span-4">
                        <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <span>Instruksi khusus tujuan (opsional)</span>
                          <InlineInfo label="Instruksi khusus tujuan" hint="Teks bantuan tambahan yang ditampilkan ke pengunjung saat memilih tujuan ini." />
                        </label>
                        <textarea
                          rows={2}
                          value={purpose.extraInstructions || ''}
                          onChange={(e) => vm.handleChange(index, { extraInstructions: e.target.value || undefined })}
                          className={CONFIG_TEXTAREA_CLASS}
                          placeholder={String(t('admin.a11y.purposeInstructionsPlaceholder'))}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-xs leading-snug text-slate-500">{tr('Batas pengunjung per tujuan akan divalidasi di form publik, form admin, server lokal, dan Google Apps Script. Field wajib per tujuan menimpa kebijakan umum form jika diaktifkan.')}</p>
          </div>
          <div className="flex justify-end">
            <Tooltip placement="top">
              <TooltipTrigger>
                <button
                  type="button"
                  onClick={vm.handleAdd}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-primary px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah</span>
                </button>
              </TooltipTrigger>
              <TooltipContent showArrow>Tambah tujuan kunjungan</TooltipContent>
            </Tooltip>
          </div>
        </div>
      ) : null}

      {confirmRemoveTarget && confirmRemoveIndex !== null && (
        <ConfirmDialog
          title={String(t('admin.a11y.deleteVisitPurpose'))}
          description={
            <>
              Hapus tujuan <strong>{confirmRemoveTarget.label || confirmRemoveTarget.id}</strong>{tr('? Perubahan diterapkan ke draf konfigurasi dan baru tersimpan saat Anda menyimpan konfigurasi. Reservasi lama tetap terbaca berdasarkan ID tujuan yang tersimpan.')}</>
          }
          confirmLabel="Hapus Tujuan"
          tone="danger"
          onCancel={() => vm.setConfirmRemoveIndex(null)}
          onConfirm={() => {
            const index = confirmRemoveIndex;
            vm.setConfirmRemoveIndex(null);
            vm.handleRemove(index);
          }}
        />
      )}
      {vm.undoAction && (
        <UndoToast
          message={vm.undoAction.message}
          onUndo={() => void vm.handleUndoAction()}
          onDismiss={vm.dismissUndoAction}
        />
      )}
    </section>
  );
};
