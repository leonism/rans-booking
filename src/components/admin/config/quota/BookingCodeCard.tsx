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
    title="Kode Reservasi"
    description="Awalan yang digunakan pada ID/kode booking."
    hint="Prefiks identitas kode reservasi. Diubah jarang; pastikan konsisten bila perlu membedakan periode."
    defaultOpen={false}
  >
    <div className="max-w-xs">
      <LabelHint
        label="Awalan Kode Reservasi"
        hint="Prefiks pada ID booking, mis. RANS2026000001. Ubah hanya jika perlu membedakan periode."
      />
      <input
        type="text"
        maxLength={6}
        value={localConfig.bookingCodePrefix || ''}
        onChange={(e) =>
          setLocalConfig((prev) => ({ ...prev, bookingCodePrefix: e.target.value.toUpperCase() }))
        }
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm uppercase text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
      />
    </div>
  </SectionCard>
);
