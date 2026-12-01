import React, { useMemo, useState } from 'react';
import { Ban, CalendarPlus, Check, Pencil, Trash2, X } from 'lucide-react';
import type { SpecialEventDay, SystemConfig } from '@/src/types/booking';
import { normalizeSpecialEventDays } from '@/src/data/specialEventDays';
import { normalizeVisitPurposes } from '@/src/data/visitPurposes';
import { formatDisplayDate } from '@/src/utils/date';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

interface Props {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

function newId(): string {
  return `event-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const ACTION_BTN =
  'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-primary bg-brand-primary text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary';

export const SpecialEventDaysSection: React.FC<Props> = ({ localConfig, setLocalConfig, defaultOpen = false }) => {
  const events = useMemo(() => normalizeSpecialEventDays(localConfig.specialEventDays), [localConfig.specialEventDays]);
  const purposes = useMemo(() => normalizeVisitPurposes(localConfig.visitPurposes).filter((p) => p.isPublished !== false), [localConfig.visitPurposes]);
  const [draft, setDraft] = useState<Partial<SpecialEventDay>>({ isPublished: true });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const updateEvents = (next: SpecialEventDay[]) => {
    setLocalConfig((prev) => ({ ...prev, specialEventDays: normalizeSpecialEventDays(next) }));
  };

  const resetDraft = () => {
    setDraft({ isPublished: true });
    setEditingId(null);
    setError('');
  };

  const startEdit = (ev: SpecialEventDay) => {
    setEditingId(ev.id);
    setDraft({
      date: ev.date,
      title: ev.title,
      purposeId: ev.purposeId,
      description: ev.description || '',
      isPublished: ev.isPublished !== false,
    });
    setError('');
  };

  const saveEvent = () => {
    setError('');
    const date = String(draft.date || '').trim();
    const title = String(draft.title || '').trim();
    const purposeId = String(draft.purposeId || '').trim();
    if (!date) return setError('Tanggal acara wajib diisi.');
    if (!title) return setError('Nama acara wajib diisi.');
    if (!purposeId) return setError('Tujuan kunjungan acara wajib dipilih.');
    if (events.some((e) => e.date === date && e.id !== editingId)) return setError('Sudah ada acara khusus pada tanggal tersebut.');

    if (editingId) {
      updateEvents(events.map((e) => (e.id === editingId ? {
        ...e,
        date,
        title: title.slice(0, 120),
        purposeId,
        isPublished: draft.isPublished !== false,
        description: String(draft.description || '').trim().slice(0, 500) || undefined,
      } : e)).sort((a, b) => a.date.localeCompare(b.date)));
      resetDraft();
      return;
    }

    const next: SpecialEventDay = {
      id: newId(),
      date,
      title: title.slice(0, 120),
      purposeId,
      isPublished: draft.isPublished !== false,
      ...(String(draft.description || '').trim() ? { description: String(draft.description).trim().slice(0, 500) } : {}),
    };
    updateEvents([...events, next].sort((a, b) => a.date.localeCompare(b.date)));
    resetDraft();
  };

  const removeEvent = (id: string) => {
    updateEvents(events.filter((e) => e.id !== id));
    if (editingId === id) resetDraft();
  };

  const patchEvent = (id: string, patch: Partial<SpecialEventDay>) => {
    updateEvents(events.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  return (
    <SectionCard
      id="special-event-days"
      title="Hari Acara Khusus"
      description="Tanggal yang ditutup untuk kunjungan biasa, tetapi dibuka untuk pendaftaran acara/festif dengan tujuan kunjungan tertentu."
      hint="Contoh: HUT RAnS, Maulid Nabi, Lebaran. Pada tanggal ini, wizard publik akan mengunci tujuan kunjungan ke acara yang dipilih."
      defaultOpen={defaultOpen}
      badge={<span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[length:var(--text-11)] font-semibold tabular-nums text-slate-600">{events.length}</span>}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">Tanggal acara</span>
            <input type="date" value={String(draft.date || '')} onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-slate-700">Nama acara</span>
            <input type="text" value={String(draft.title || '')} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} placeholder="Contoh: Maulid Nabi" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </label>
          <label className="block sm:col-span-2" htmlFor="special-event-purpose">
            <span className="mb-1 block text-xs font-medium text-slate-700">Tujuan kunjungan acara</span>
            <NativeSelect
              id="special-event-purpose"
              value={String(draft.purposeId || '')}
              onChange={(e) => setDraft((d) => ({ ...d, purposeId: e.target.value }))}
              wrapperClassName="w-full"
              className="min-h-10 rounded-xl border-slate-200 bg-slate-50"
            >
              <NativeSelectOption value="">Pilih tujuan...</NativeSelectOption>
              {purposes.map((p) => <NativeSelectOption key={p.id} value={p.id}>{p.label}</NativeSelectOption>)}
            </NativeSelect>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-slate-700">Deskripsi (opsional)</span>
            <input type="text" value={String(draft.description || '')} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} placeholder="Info singkat untuk pengunjung" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          </label>
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="flex items-center gap-2">
          <button type="button" onClick={saveEvent} className="inline-flex items-center gap-2 rounded-lg bg-brand-primary px-3 py-2 text-sm font-medium text-white hover:bg-brand-dark">
            <CalendarPlus className="h-4 w-4" /> {editingId ? 'Simpan' : 'Tambah Hari Acara'}
          </button>
          {editingId && (
            <button type="button" onClick={resetDraft} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <X className="h-4 w-4" /> Batal
            </button>
          )}
        </div>

        <div className="space-y-2">
          {events.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada hari acara khusus.</p>
          ) : events.map((ev) => {
            const purposeLabel = purposes.find((p) => p.id === ev.purposeId)?.label || ev.purposeId;
            const isEditing = editingId === ev.id;
            return (
              <div key={ev.id} className={`rounded-xl border bg-white p-3 ${isEditing ? 'border-brand-primary/40 ring-1 ring-brand-primary/20' : 'border-slate-200'}`}>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{ev.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${ev.isPublished !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {ev.isPublished !== false ? 'Publik' : 'Draft'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{formatDisplayDate(ev.date, localConfig.dateFormat)} · Tujuan: {purposeLabel}</p>
                    {ev.description ? <p className="mt-1 text-xs text-slate-500">{ev.description}</p> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <Tooltip placement="top">
                      <TooltipTrigger>
                        <button
                          type="button"
                          onClick={() => patchEvent(ev.id, { isPublished: ev.isPublished === false })}
                          aria-label={ev.isPublished !== false ? `Unpublish acara ${ev.title}` : `Publish acara ${ev.title}`}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
                            ev.isPublished !== false
                              ? 'border-brand-primary bg-brand-primary text-white hover:bg-brand-dark'
                              : 'border-brand-dark bg-brand-dark text-white hover:bg-brand-primary'
                          }`}
                        >
                          {ev.isPublished !== false ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />}
                          <span>{ev.isPublished !== false ? 'Published' : 'Unpublished'}</span>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent showArrow>{ev.isPublished !== false ? 'Status: Published. Klik untuk unpublish (sembunyikan dari wizard publik).' : 'Status: Unpublished. Klik untuk publish (tampilkan di wizard publik).'}</TooltipContent>
                    </Tooltip>
                    <button type="button" onClick={() => startEdit(ev)} className={ACTION_BTN} aria-label={`Edit acara ${ev.title}`} title="Edit acara">
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => removeEvent(ev.id)} className={ACTION_BTN} aria-label={`Hapus acara ${ev.title}`} title="Hapus acara">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </SectionCard>
  );
};
