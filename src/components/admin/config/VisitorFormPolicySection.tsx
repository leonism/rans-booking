import React, { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FieldRequirement, SystemConfig, VisitorFormPolicy } from '@/src/types/booking';
import { normalizeVisitorFormPolicy } from '@/src/data/visitorFormPolicy';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_HELP_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface VisitorFormPolicySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

const FIELD_OPTIONS: Array<{ value: FieldRequirement; label: string }> = [
  { value: 'optional', label: 'Opsional (ditampilkan)' },
  { value: 'required', label: 'Wajib diisi' },
  { value: 'hidden', label: 'Disembunyikan' }
];

export const VisitorFormPolicySection: React.FC<VisitorFormPolicySectionProps> = ({
  localConfig,
  setLocalConfig,
  defaultOpen = true
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  const policy = normalizeVisitorFormPolicy(localConfig.visitorFormPolicy);

  const updatePolicy = (patch: Partial<VisitorFormPolicy>) => {
    setLocalConfig((prev) => ({
      ...prev,
      visitorFormPolicy: {
        ...normalizeVisitorFormPolicy(prev.visitorFormPolicy),
        ...patch
      }
    }));
  };

  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[length:var(--text-15)]">Kebijakan Formulir Kunjungan</h3>
            <InlineInfo
              label="Kebijakan Formulir Kunjungan"
              hint="Mengatur field organisasi/catatan donasi dan pencegahan duplikasi pada formulir reservasi publik. Tujuan kunjungan tertentu dapat tetap mewajibkan field meskipun diatur opsional/tersembunyi secara umum."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Atur kewajiban field dan pencegahan reservasi ganda untuk form publik.')}</p>
        </div>
        <Tooltip placement="top">
          <TooltipTrigger>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={contentId}
              aria-label={open ? 'Sembunyikan Kebijakan Formulir Kunjungan' : 'Tampilkan Kebijakan Formulir Kunjungan'}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent showArrow>{String(t(open ? 'admin.common.hideSection' : 'admin.common.showSection'))}</TooltipContent>
        </Tooltip>
      </div>

      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Kewajiban Field Publik</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Tentukan apakah field organisasi dan catatan/donasi ditampilkan, wajib, atau disembunyikan.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <LabelHint
                  label="Field Organisasi / Komunitas (Form Publik)"
                  hint="Atur apakah field organisasi/komunitas ditampilkan sebagai opsional, wajib, atau disembunyikan pada form publik."
                />
                <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                  value={policy.organization}
                  onChange={(e) => updatePolicy({ organization: e.target.value as FieldRequirement })}
                >
                  {FIELD_OPTIONS.map((opt) => (
                    <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>
                  ))}
                </NativeSelect>
                <p className={CONFIG_HELP_CLASS}>{tr('Jika tujuan kunjungan tertentu mewajibkan organisasi, field tetap wajib untuk tujuan tersebut.')}</p>
              </div>

              <div>
                <LabelHint
                  label="Field Catatan / Donasi (Form Publik)"
                  hint="Atur apakah field catatan/donasi ditampilkan sebagai opsional, wajib, atau disembunyikan pada form publik."
                />
                <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                  value={policy.donationNotes}
                  onChange={(e) => updatePolicy({ donationNotes: e.target.value as FieldRequirement })}
                >
                  {FIELD_OPTIONS.map((opt) => (
                    <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>
                  ))}
                </NativeSelect>
                <p className={CONFIG_HELP_CLASS}>{tr('Jika tujuan kunjungan tertentu mewajibkan catatan/donasi, field tetap wajib untuk tujuan tersebut.')}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Cegah pengajuan reservasi ganda (publik)</span>
                  <InlineInfo label="Cegah pengajuan reservasi ganda" hint="Menolak reservasi publik baru yang masih aktif (pending/approved) sesuai cakupan duplikasi yang dipilih." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Menolak reservasi publik baru yang masih aktif sesuai cakupan deteksi duplikasi.')}</span>
              </span>
              <Switch
                checked={policy.preventDuplicateSubmissions}
                onCheckedChange={(checked) => updatePolicy({ preventDuplicateSubmissions: checked })}
                aria-label={String(t('admin.a11y.preventDuplicatePublic'))}
              />
            </div>

            <div className={policy.preventDuplicateSubmissions ? '' : 'opacity-60'}>
              <LabelHint
                label="Cakupan Deteksi Duplikasi"
                hint="Tentukan kriteria apa yang dianggap duplikat saat pencegahan reservasi ganda aktif."
              />
              <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                value={policy.duplicateSubmissionScope}
                onChange={(e) => updatePolicy({ duplicateSubmissionScope: e.target.value as VisitorFormPolicy['duplicateSubmissionScope'] })}
                disabled={!policy.preventDuplicateSubmissions}
              >
                <NativeSelectOption value="email_date">{tr('Email + tanggal yang sama')}</NativeSelectOption>
                <NativeSelectOption value="email_slot">{tr('Email + tanggal + slot waktu yang sama')}</NativeSelectOption>
                <NativeSelectOption value="whatsapp_date">{tr('Nomor WhatsApp + tanggal yang sama')}</NativeSelectOption>
              </NativeSelect>
              <p className={CONFIG_HELP_CLASS}>{tr('Gunakan cakupan yang sesuai untuk mencegah pengajuan berulang tanpa menghambat kebutuhan operasional yang sah.')}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs leading-snug text-slate-600 sm:p-4">{tr('Kebijakan ini divalidasi di form publik dan pada backend (server lokal & Google Apps Script). Form tambah reservasi admin tetap dapat digunakan untuk kebutuhan operasional, namun batas/field wajib per tujuan tetap berlaku.')}</div>
        </div>
      ) : null}
    </section>
  );
};
