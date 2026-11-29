import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface BookingCodeCardProps {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const BookingCodeCard: React.FC<BookingCodeCardProps> = ({ localConfig, setLocalConfig }) => (
  <SectionCard
    id="booking-code"
    title="Kode Reservasi & Konfirmasi"
    description="Awalan yang digunakan pada ID booking dan kode konfirmasi."
    hint="Prefiks identitas kode reservasi dan kode konfirmasi. Diubah jarang; pastikan konsisten bila perlu membedakan periode."
    defaultOpen={false}
  >
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
      <div className="min-w-0">
        <LabelHint
          label="Awalan Kode Reservasi"
          hint="Prefiks pada ID booking, mis. RANS-202611-123. Ubah hanya jika perlu membedakan periode."
        />
        <input
          type="text"
          maxLength={6}
          value={localConfig.bookingCodePrefix || ''}
          onChange={(e) =>
            setLocalConfig((prev) => ({ ...prev, bookingCodePrefix: e.target.value.toUpperCase() }))
          }
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm uppercase text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
        />
      </div>
      <div className="min-w-0">
        <LabelHint
          label="Awalan Kode Konfirmasi"
          hint="Prefiks pada kode konfirmasi, mis. KNF-48213. Kode ini digunakan pengunjung untuk mengelola reservasi secara mandiri."
        />
        <input
          type="text"
          maxLength={6}
          value={localConfig.confirmationCodePrefix || ''}
          onChange={(e) =>
            setLocalConfig((prev) => ({ ...prev, confirmationCodePrefix: e.target.value.toUpperCase() }))
          }
          className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm uppercase text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
        />
      </div>
    </div>
  </SectionCard>
);
