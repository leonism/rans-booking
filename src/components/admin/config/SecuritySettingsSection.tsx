import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizeSecuritySettings } from '@/src/data/mockDatabase';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';

interface Props {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const SecuritySettingsSection: React.FC<Props> = ({ localConfig, setLocalConfig }) => {
  const security = normalizeSecuritySettings(localConfig.securitySettings);
  const update = (patch: Partial<typeof security>) => {
    setLocalConfig((prev) => ({
      ...prev,
      securitySettings: normalizeSecuritySettings({ ...(prev.securitySettings || {}), ...patch })
    }));
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard
        id="security-session"
        title="Sesi & Persetujuan"
        description="Atur sesi admin, versi persetujuan, dan retensi log audit."
        hint="Pengaturan keamanan dasar dan tata kelola data. Perubahan sesi berlaku untuk sesi admin baru setelah disimpan."
        defaultOpen
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sesi Admin</p>
              <p className="mt-0.5 text-xs text-slate-500">Kontrol durasi sesi portal admin setelah login Google untuk sesi yang baru dibuat.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <LabelHint
                  label="Batas waktu sesi admin (jam)"
                  hint="Durasi sesi portal admin setelah autentikasi Google Sign-In (1–168 jam). Google memverifikasi identitas saat login; pengaturan ini menentukan berapa lama sesi portal admin tetap aktif. Berlaku untuk sesi baru setelah konfigurasi disimpan; mode webhook/GAS dan Express mengikuti nilai ini."
                />
                <input
                  type="number"
                  min={1}
                  max={168}
                  value={security.sessionTimeoutHours}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ sessionTimeoutHours: Number(e.target.value) || 6 })}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
                />
                <p className="mt-1.5 text-xs leading-snug text-slate-500">Sesi yang sudah ada tetap berlaku sampai TTL-nya berakhir.</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Consent & Retensi Audit</p>
              <p className="mt-0.5 text-xs text-slate-500">Kelola versi persetujuan reservasi dan kebijakan penyimpanan log.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <LabelHint
                  label="Versi teks persetujuan (consent)"
                  hint="ID/versi persetujuan yang dicatat pada reservasi baru. Ubah nilai ini saat teks pedoman/persetujuan publik diperbarui secara material, mis. v2."
                />
                <input
                  type="text"
                  value={security.consentVersion}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ consentVersion: e.target.value })}
                  placeholder="v1"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
                />
                <p className="mt-1.5 text-xs leading-snug text-slate-500">Dicatat pada booking baru untuk jejak kepatuhan/persetujuan.</p>
              </div>
              <div>
                <LabelHint
                  label="Retensi log audit (hari)"
                  hint="Log aktivitas/error yang lebih lama dari nilai ini dihapus oleh otomasi harian. Isi 0 untuk menyimpan selamanya."
                />
                <input
                  type="number"
                  min={0}
                  max={3650}
                  value={security.auditRetentionDays}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ auditRetentionDays: Number(e.target.value) || 0 })}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
                />
                <p className="mt-1.5 text-xs leading-snug text-slate-500">0 = simpan selamanya. Pembersihan dijalankan oleh otomasi harian.</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs leading-snug text-slate-600 sm:p-4">
            Akses baca-saja dapat diberikan melalui kunci viewer terpisah di sisi backend. Log aktivitas dapat difilter dan diekspor ke CSV dari tab <strong>Log Aktivitas</strong>.
          </div>
        </div>
      </SectionCard>
    </div>
  );
};
