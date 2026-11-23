import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { FieldRequirement, SystemConfig, VisitorFormPolicy } from '@/src/types/booking';
import { normalizeVisitorFormPolicy } from '@/src/data/visitorFormPolicy';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';

interface VisitorFormPolicySectionProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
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
            <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">Kebijakan Formulir Kunjungan</h3>
            <InlineInfo
              label="Kebijakan Formulir Kunjungan"
              hint="Mengatur field organisasi/catatan donasi dan pencegahan duplikasi pada formulir reservasi publik. Tujuan kunjungan tertentu dapat tetap mewajibkan field meskipun diatur opsional/tersembunyi secara umum."
            />
          </div>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
            Atur kewajiban field dan pencegahan reservasi ganda untuk form publik.
          </p>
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
          <TooltipContent showArrow>{open ? 'Sembunyikan bagian ini' : 'Tampilkan bagian ini'}</TooltipContent>
        </Tooltip>
      </div>

      {open ? (
        <div id={contentId} className="space-y-4 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
                Field Organisasi / Komunitas (Form Publik)
              </label>
              <NativeSelect
                value={policy.organization}
                onChange={(e) => updatePolicy({ organization: e.target.value as FieldRequirement })}
                className="min-h-11 h-11 rounded-xl border-slate-200 text-sm shadow-none"
              >
                {FIELD_OPTIONS.map((opt) => (
                  <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>
                ))}
              </NativeSelect>
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                Jika tujuan kunjungan tertentu mewajibkan organisasi, field tetap wajib untuk tujuan tersebut.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
                Field Catatan / Donasi (Form Publik)
              </label>
              <NativeSelect
                value={policy.donationNotes}
                onChange={(e) => updatePolicy({ donationNotes: e.target.value as FieldRequirement })}
                className="min-h-11 h-11 rounded-xl border-slate-200 text-sm shadow-none"
              >
                {FIELD_OPTIONS.map((opt) => (
                  <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>
                ))}
              </NativeSelect>
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                Jika tujuan kunjungan tertentu mewajibkan catatan/donasi, field tetap wajib untuk tujuan tersebut.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={policy.preventDuplicateSubmissions}
                onChange={(e) => updatePolicy({ preventDuplicateSubmissions: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary/30"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-900">Cegah pengajuan reservasi ganda (publik)</span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">
                  Menolak reservasi publik baru yang masih aktif (pending/approved) sesuai cakupan duplikasi yang dipilih.
                </span>
              </span>
            </label>

            <div className={policy.preventDuplicateSubmissions ? '' : 'opacity-60'}>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 sm:text-[13px]">
                Cakupan Deteksi Duplikasi
              </label>
              <NativeSelect
                value={policy.duplicateSubmissionScope}
                onChange={(e) => updatePolicy({ duplicateSubmissionScope: e.target.value as VisitorFormPolicy['duplicateSubmissionScope'] })}
                disabled={!policy.preventDuplicateSubmissions}
                className="min-h-11 h-11 rounded-xl border-slate-200 text-sm shadow-none"
              >
                <NativeSelectOption value="email_date">Email + tanggal yang sama</NativeSelectOption>
                <NativeSelectOption value="email_slot">Email + tanggal + slot waktu yang sama</NativeSelectOption>
                <NativeSelectOption value="whatsapp_date">Nomor WhatsApp + tanggal yang sama</NativeSelectOption>
              </NativeSelect>
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                Gunakan cakupan yang sesuai untuk mencegah pengajuan berulang tanpa menghambat kebutuhan operasional yang sah.
              </p>
            </div>
          </div>

          <p className="text-xs leading-snug text-slate-500">
            Kebijakan ini divalidasi di form publik dan pada backend (server lokal & Google Apps Script). Form tambah reservasi admin tetap dapat digunakan untuk kebutuhan operasional, namun batas/field wajib per tujuan tetap berlaku.
          </p>
        </div>
      ) : null}
    </section>
  );
};
