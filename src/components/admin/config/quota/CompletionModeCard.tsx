import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface CompletionModeCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const CompletionModeCard: React.FC<CompletionModeCardProps> = ({ localConfig, setLocalConfig }) => {
  const tr = useAdminGlossary();
  return (
  <SectionCard
    id="completion-mode"
    title="Penyelesaian Reservasi"
    description="Tentukan kapan reservasi yang disetujui berubah menjadi Selesai dan kapan ucapan terima kasih dikirim."
    hint="Pengaturan penyelesaian kunjungan disetujui. Reservasi pending/ditolak/dibatalkan tidak akan diselesaikan otomatis."
    defaultOpen={false}
  >
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
        <div className="mb-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Mode Penyelesaian</p>
          <p className="mt-0.5 text-xs text-slate-500">{tr('Pilih apakah penyelesaian kunjungan dilakukan manual oleh admin atau otomatis oleh sistem.')}</p>
        </div>
        <LabelHint
          label="Mode Penyelesaian Kunjungan"
          hint="Manual: admin menandai Selesai. Otomatis: reservasi disetujui berubah menjadi Selesai setelah waktu kunjungan berakhir + jeda terima kasih."
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setLocalConfig((prev) => ({ ...prev, completionMode: 'manual' }))}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.completionMode === 'manual'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              <span>{tr('Penyelesaian Manual')}</span>
              <InlineInfo
                label="Penyelesaian Manual"
                hint="Admin harus mengubah status menjadi Selesai dari antarmuka. Email ucapan terima kasih dikirim saat status diubah menjadi Selesai (jika eligible)."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">{tr('Admin klik Selesai, lalu email terima kasih dikirim')}</span>
          </button>
          <button
            type="button"
            onClick={() => setLocalConfig((prev) => ({ ...prev, completionMode: 'automatic' }))}
            className={`min-h-[4.5rem] rounded-xl border p-3 text-left transition-colors ${
              localConfig.completionMode === 'automatic'
                ? 'border-brand-primary/40 bg-rose-50/60 text-brand-dark ring-1 ring-brand-primary/20'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="flex items-center gap-1.5 text-sm font-semibold">
              <span>{tr('Penyelesaian Otomatis')}</span>
              <InlineInfo
                label="Penyelesaian Otomatis"
                hint="Reservasi berstatus Disetujui otomatis menjadi Selesai setelah waktu kunjungan berakhir ditambah jeda 'Terima Kasih Setelah (Jam)'. Email ucapan terima kasih dikirim saat itu."
              />
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-slate-500">{tr('Otomatis setelah kunjungan + jeda terima kasih')}</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white p-3 text-xs leading-snug text-slate-600 ring-1 ring-slate-200/70 sm:p-4">
        {tr('Only bookings ')}<span className="font-medium text-slate-700">{tr('Disetujui')}</span>{tr('that can be completed automatically. Bookings ')}<span className="font-medium text-slate-700">{tr('Menunggu')}</span>, <span className="font-medium text-slate-700">{tr('Ditolak')}</span>{tr(', or ')}<span className="font-medium text-slate-700">{tr('Dibatalkan')}</span>{tr('will not change. Admins can still mark Completed earlier in any mode. The auto delay and thank-you email policy are set in ')}<span className="font-medium text-slate-700">{tr('Notifikasi & Otomasi')}</span>.
      </div>
    </div>
  </SectionCard>
  );
};
