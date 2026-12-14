import React, { useMemo, useState } from 'react';
import { Ban, CalendarPlus, Check, Pencil, Trash2, X } from 'lucide-react';
import type { SpecialEventDay, SystemConfig } from '@/src/types/booking';
import { normalizeSpecialEventDays } from '@/src/data/specialEventDays';
import { normalizeVisitPurposes } from '@/src/data/visitPurposes';
import { formatDisplayDate } from '@/src/utils/date';
import { findRecurringBlockedDate } from '@/src/data/recurringBlockedDates';
import { normalizeDateSpecificTimeSlotBlockers } from '@/src/data/dateSpecificTimeSlotBlockers';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { buildConfigTimeOptions } from '@/src/components/admin/config/shared/timeOptions';
import {
  RECORD_ACTIONS_CLASS,
  RECORD_CARD_CLASS,
  RECORD_CARD_EDITING_CLASS,
  RECORD_CARD_ROW_CLASS,
  RECORD_DESC_CLASS,
  RECORD_EMPTY_BOX_CLASS,
  RECORD_ICON_ACTION_CLASS as ACTION_BTN,
  RECORD_LIST_CLASS,
  RECORD_META_CLASS,
  RECORD_TITLE_CLASS,
} from '@/src/components/admin/config/shared/recordCardStyles';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS, CONFIG_LABEL_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface Props {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

function newId(): string {
  return `event-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const SpecialEventDaysSection: React.FC<Props> = ({ localConfig, setLocalConfig, defaultOpen = false }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const events = useMemo(() => normalizeSpecialEventDays(localConfig.specialEventDays), [localConfig.specialEventDays]);
  const purposes = useMemo(() => normalizeVisitPurposes(localConfig.visitPurposes).filter((p) => p.isPublished !== false), [localConfig.visitPurposes]);
  const enabled = localConfig.specialEventDaysEnabled !== false;
  const [draft, setDraft] = useState<Partial<SpecialEventDay>>({ isPublished: true, coverage: 'full_day' });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const timeOptions = useMemo(() => {
    const base = buildConfigTimeOptions(localConfig);
    const extra = [String(draft.startTime || '').trim(), String(draft.endTime || '').trim()].filter((t) => /^\d{2}:\d{2}$/.test(t));
    const merged = Array.from(new Set([...base, ...extra]));
    merged.sort();
    return merged;
  }, [localConfig.operatingHoursStart, localConfig.operatingHoursEnd, localConfig.slotIntervalMinutes, draft.startTime, draft.endTime]);

  const updateEvents = (next: SpecialEventDay[]) => {
    setLocalConfig((prev) => ({ ...prev, specialEventDays: normalizeSpecialEventDays(next) }));
  };

  const resetDraft = () => {
    setDraft({ isPublished: true, coverage: 'full_day' });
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
      coverage: ev.coverage === 'time_window' ? 'time_window' : 'full_day',
      startTime: ev.startTime || '',
      endTime: ev.endTime || '',
    });
    setError('');
  };

  const saveEvent = () => {
    setError('');
    const date = String(draft.date || '').trim();
    const title = String(draft.title || '').trim();
    const purposeId = String(draft.purposeId || '').trim();
    const coverage = draft.coverage === 'time_window' ? 'time_window' : 'full_day';
    const startTime = String(draft.startTime || '').trim();
    const endTime = String(draft.endTime || '').trim();
    const hasValidWindow = /^\d{2}:\d{2}$/.test(startTime) && /^\d{2}:\d{2}$/.test(endTime) && startTime < endTime;
    if (!date) return setError('Tanggal acara wajib diisi.');
    if (!title) return setError('Nama acara wajib diisi.');
    if (!purposeId) return setError('Tujuan kunjungan acara wajib dipilih.');
    if (coverage === 'time_window' && !hasValidWindow) return setError('Periode waktu acara wajib diisi (jam mulai < jam selesai).');
    if (events.some((e) => e.date === date && e.id !== editingId)) return setError('Sudah ada acara khusus pada tanggal tersebut.');
    if ((localConfig.blockedDates || []).some((bd) => bd.date === date)) return setError('Tanggal ini sudah diblokir sebagai libur sehari penuh. Hapus tanggal libur tersebut dulu.');
    const recurringMatch = findRecurringBlockedDate(date, localConfig.recurringBlockedDates);
    if (recurringMatch) return setError(`Tanggal ini sudah tertutup oleh pola berulang: "${recurringMatch.reason}".`);
    const dateSpecificBlockers = normalizeDateSpecificTimeSlotBlockers((localConfig as any).dateSpecificTimeSlotBlockers);
    if (coverage === 'full_day' && dateSpecificBlockers.some((b) => b.date === date)) return setError('Tanggal ini sudah punya blokir waktu tertentu. Hapus blokir waktu di tanggal tersebut dulu.');

    const base: Partial<SpecialEventDay> & Pick<SpecialEventDay, 'date' | 'title' | 'purposeId' | 'isPublished' | 'coverage'> = {
      date,
      title: title.slice(0, 120),
      purposeId,
      isPublished: draft.isPublished !== false,
      coverage,
      description: String(draft.description || '').trim().slice(0, 500) || undefined,
      ...(hasValidWindow ? { startTime, endTime } : {}),
    };

    if (editingId) {
      updateEvents(events.map((e) => (e.id === editingId ? { ...e, ...base } : e)).sort((a, b) => a.date.localeCompare(b.date)));
      resetDraft();
      return;
    }

    const next: SpecialEventDay = {
      id: newId(),
      ...base,
    } as SpecialEventDay;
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
      title={String(t('admin.configSections.specialDaysTitle'))}
      description={String(t('admin.configSections.specialDaysDesc'))}
      hint="Contoh: HUT RAnS, Maulid Nabi, Lebaran. Mode sepenuh hari mengunci tujuan kunjungan ke acara. Mode periode waktu hanya memblokir jam acara."
      defaultOpen={defaultOpen}
      badge={<span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-semibold leading-none tabular-nums text-white">{events.length}</span>}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>{tr('Aktifkan Hari Acara Khusus')}</span>
                <InlineInfo label="Aktifkan Hari Acara Khusus" hint="Jika nonaktif, semua aturan hari acara khusus diabaikan dan tanggal diperlakukan seperti hari biasa (sesuai aturan lain)." />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Aktifkan/nonaktifkan seluruh aturan hari acara khusus.')}</span>
            </span>
            <Switch
              checked={enabled}
              onCheckedChange={(checked) => setLocalConfig((prev) => ({ ...prev, specialEventDaysEnabled: checked }))}
              aria-label={String(t('admin.a11y.activateSpecialDays'))}
            />
          </div>
        </div>

        <fieldset disabled={!enabled} className="space-y-4 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor="special-event-date" className={CONFIG_LABEL_CLASS}>{tr('Tanggal acara')}</label>
            <input id="special-event-date" type="date" value={String(draft.date || '')} onChange={(e) => {
              const v = e.target.value;
              setDraft((d) => ({ ...d, date: v }));
              if (!v) { setError(''); return; }
              if ((localConfig.blockedDates || []).some((bd) => bd.date === v)) { setError('Tanggal ini sudah diblokir sebagai libur sehari penuh. Hapus tanggal libur tersebut dulu.'); return; }
              const rm = findRecurringBlockedDate(v, localConfig.recurringBlockedDates);
              if (rm) { setError(`Tanggal ini sudah tertutup oleh pola berulang: "${rm.reason}".`); return; }
              if (events.some((ev) => ev.date === v && ev.id !== editingId)) { setError('Sudah ada acara khusus pada tanggal tersebut.'); return; }
              const ds = normalizeDateSpecificTimeSlotBlockers((localConfig as any).dateSpecificTimeSlotBlockers);
              if ((draft.coverage === 'full_day' || !draft.coverage) && ds.some((b) => b.date === v)) { setError('Tanggal ini sudah punya blokir waktu tertentu. Hapus blokir waktu di tanggal tersebut dulu.'); return; }
              setError('');
            }} className={CONFIG_INPUT_CLASS} />
          </div>
          <div className="min-w-0">
            <label htmlFor="special-event-title" className={CONFIG_LABEL_CLASS}>{tr('Nama acara')}</label>
            <input id="special-event-title" type="text" value={String(draft.title || '')} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} placeholder={String(t('admin.a11y.eventTitlePlaceholder'))} className={CONFIG_INPUT_CLASS} />
          </div>
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="special-event-coverage" className={`${CONFIG_LABEL_CLASS} flex items-center gap-1`}>
              <span>{tr('Cakupan acara')}</span>
              <InlineInfo label="Cakupan acara" hint="Sepenuh hari: kunjungan biasa ditutup seharian. Periode waktu: hanya jam acara yang dikhususkan, di luar itu kunjungan biasa tetap bisa." />
            </label>
            <NativeSelect
              id="special-event-coverage"
              value={String(draft.coverage || 'full_day')}
              onChange={(e) => setDraft((d) => ({ ...d, coverage: e.target.value === 'time_window' ? 'time_window' : 'full_day' }))}
              wrapperClassName="w-full"
              className={CONFIG_SELECT_ALIGN_CLASS}
            >
              <NativeSelectOption value="full_day">{tr('Sepenuh hari (blokir kunjungan biasa seharian)')}</NativeSelectOption>
              <NativeSelectOption value="time_window">{tr('Periode waktu tertentu (kunjungan biasa tetap bisa di luar periode)')}</NativeSelectOption>
            </NativeSelect>
          </div>
          {draft.coverage === 'time_window' && (
            <>
              <div className="min-w-0">
                <label htmlFor="special-event-start" className={CONFIG_LABEL_CLASS}>{tr('Jam mulai acara *')}</label>
                <NativeSelect id="special-event-start" value={String(draft.startTime || '')} onChange={(e) => setDraft((d) => ({ ...d, startTime: e.target.value }))} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                  <NativeSelectOption value="">{tr('Pilih...')}</NativeSelectOption>
                  {timeOptions.map((t) => <NativeSelectOption key={`ev-start-${t}`} value={t}>{t}</NativeSelectOption>)}
                </NativeSelect>
              </div>
              <div className="min-w-0">
                <label htmlFor="special-event-end" className={CONFIG_LABEL_CLASS}>{tr('Jam selesai acara *')}</label>
                <NativeSelect id="special-event-end" value={String(draft.endTime || '')} onChange={(e) => setDraft((d) => ({ ...d, endTime: e.target.value }))} wrapperClassName="w-full" className={CONFIG_SELECT_ALIGN_CLASS}>
                  <NativeSelectOption value="">{tr('Pilih...')}</NativeSelectOption>
                  {timeOptions.map((t) => <NativeSelectOption key={`ev-end-${t}`} value={t}>{t}</NativeSelectOption>)}
                </NativeSelect>
              </div>
            </>
          )}
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="special-event-purpose" className={`${CONFIG_LABEL_CLASS} flex items-center gap-1`}>
              <span>{tr('Tujuan kunjungan acara')}</span>
              <InlineInfo label="Tujuan kunjungan acara" hint="Tujuan kunjungan yang diizinkan/dikhususkan untuk acara ini. Pilih dari tujuan kunjungan yang sudah dipublikasikan." />
            </label>
            <NativeSelect
              id="special-event-purpose"
              value={String(draft.purposeId || '')}
              onChange={(e) => setDraft((d) => ({ ...d, purposeId: e.target.value }))}
              wrapperClassName="w-full"
              className={CONFIG_SELECT_ALIGN_CLASS}
            >
              <NativeSelectOption value="">{tr('Pilih tujuan...')}</NativeSelectOption>
              {purposes.map((p) => <NativeSelectOption key={p.id} value={p.id}>{p.label}</NativeSelectOption>)}
            </NativeSelect>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="special-event-description" className={CONFIG_LABEL_CLASS}>{tr('Deskripsi (opsional)')}</label>
            <input id="special-event-description" type="text" value={String(draft.description || '')} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} placeholder={String(t('admin.a11y.eventDescPlaceholder'))} className={CONFIG_INPUT_CLASS} />
          </div>
        </div>
        {error && <p className={CONFIG_ERROR_CLASS} role="status">{error}</p>}
        <div className="flex items-center gap-2">
          <button type="button" onClick={saveEvent} className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            <CalendarPlus className="h-4 w-4" /> {editingId ? 'Simpan' : 'Tambah Hari Acara'}
          </button>
          {editingId && (
            <button type="button" onClick={resetDraft} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <X className="h-4 w-4" /> {tr('Batal')}
            </button>
          )}
        </div>

        <div className={RECORD_LIST_CLASS}>
          {events.length === 0 ? (
            <p className={RECORD_EMPTY_BOX_CLASS}>{tr('Belum ada hari acara khusus.')}</p>
          ) : events.map((ev) => {
            const purposeLabel = purposes.find((p) => p.id === ev.purposeId)?.label || ev.purposeId;
            const isEditing = editingId === ev.id;
            return (
              <article key={ev.id} className={isEditing ? RECORD_CARD_EDITING_CLASS : RECORD_CARD_CLASS}>
                <div className={RECORD_CARD_ROW_CLASS}>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={RECORD_TITLE_CLASS}>{ev.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[length:var(--text-11)] font-medium ${ev.isPublished !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {ev.isPublished !== false ? 'Publik' : 'Draft'}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[length:var(--text-11)] font-medium ${ev.coverage === 'time_window' ? 'bg-amber-50 text-amber-700' : 'bg-sky-50 text-sky-700'}`}>
                        {ev.coverage === 'time_window' ? 'Periode waktu' : 'Sepenuh hari'}
                      </span>
                    </div>
                    <p className={RECORD_META_CLASS}>
                      {formatDisplayDate(ev.date, localConfig.dateFormat)}
                      {ev.coverage === 'time_window' && ev.startTime && ev.endTime ? ` · ${ev.startTime}–${ev.endTime}` : ''}
                      {' · '}Tujuan: {purposeLabel}
                    </p>
                    {ev.description ? <p className={RECORD_DESC_CLASS}>{ev.description}</p> : null}
                  </div>
                  <div className={RECORD_ACTIONS_CLASS}>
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
                      <TooltipContent showArrow>{tr(ev.isPublished !== false ? 'Status: Published. Klik untuk unpublish (sembunyikan dari wizard publik).' : 'Status: Unpublished. Klik untuk publish (tampilkan di wizard publik).')}</TooltipContent>
                    </Tooltip>
                    <button type="button" onClick={() => startEdit(ev)} className={ACTION_BTN} aria-label={`${String(t('admin.a11y.editEvent'))} ${ev.title}`} title={String(t('admin.a11y.editEvent'))}>
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" onClick={() => removeEvent(ev.id)} className={ACTION_BTN} aria-label={`${String(t('admin.a11y.deleteEvent'))} ${ev.title}`} title={String(t('admin.a11y.deleteEvent'))}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        </fieldset>
      </div>
    </SectionCard>
  );
};
