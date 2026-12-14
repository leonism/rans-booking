import React from 'react';
import type { OperationPolicies } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { CONFIG_HELP_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface BlockedSlotPolicyCardProps {
  policies: OperationPolicies;
  updatePolicies: (patch: Partial<OperationPolicies>) => void;
}

export const BlockedSlotPolicyCard: React.FC<BlockedSlotPolicyCardProps> = ({ policies, updatePolicies }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const blocked = policies.blockedSlotOverride;

  return (
    <SectionCard
      id="blocked-slot-policy"
      title={String(t('admin.configSections.blockedSlotPolicyTitle'))}
      description={String(t('admin.configSections.blockedSlotPolicyDesc'))}
      hint="Pengecualian untuk waktu blokir slot. Tanggal diblokir, hari non-operasional, dan slot yang sudah lewat tetap tidak dapat dioverride."
      defaultOpen={false}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="flex items-center justify-between gap-4">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                <span>{tr('Izinkan reservasi pada waktu blokir slot')}</span>
                <InlineInfo
                  label="Izinkan reservasi pada waktu blokir slot"
                  hint="Jika aktif, slot yang tumpang tindih dengan Waktu Blokir Slot Kunjungan dapat dipilih sesuai pengaturan aktor. Tidak berlaku untuk tanggal diblokir, hari non-operasional, atau slot yang sudah lewat."
                />
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Izinkan pemilihan slot yang tumpang tindih dengan waktu blokir (bukan tanggal/hari tutup/slot lewat).')}</span>
            </span>
            <Switch
              checked={!!blocked.enabled}
              onCheckedChange={(checked) =>
                updatePolicies({ blockedSlotOverride: { ...blocked, enabled: checked } })
              }
              aria-label={tr('Izinkan reservasi pada waktu blokir slot')}
            />
          </div>
        </div>

        <fieldset disabled={!blocked.enabled} className="space-y-4 border-0 p-0 m-0 min-w-0 disabled:opacity-60">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Aturan Override</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Tentukan siapa yang boleh override dan bagaimana peringatan ditampilkan.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div className="min-w-0">
                <LabelHint
                  label="Siapa yang boleh override waktu blokir"
                  hint="Menentukan aktor yang dapat memilih slot pada waktu blokir saat opsi di atas aktif. Hanya admin (/buna) terautentikasi yang dapat melakukan override sisi admin."
                />
                <NativeSelect className={CONFIG_SELECT_ALIGN_CLASS}
                  value={blocked.allow}
                  disabled={!blocked.enabled}
                  onChange={(e) =>
                    updatePolicies({
                      blockedSlotOverride: {
                        ...blocked,
                        allow: e.target.value as typeof blocked.allow
                      }
                    })
                  }
                >
                  <NativeSelectOption value="none">{tr('Tidak ada')}</NativeSelectOption>
                  <NativeSelectOption value="public">Publik saja</NativeSelectOption>
                  <NativeSelectOption value="admin">{tr('Admin (/buna) saja')}</NativeSelectOption>
                  <NativeSelectOption value="both">{tr('Publik & Admin')}</NativeSelectOption>
                </NativeSelect>
                <p className={CONFIG_HELP_CLASS}>{tr('Hanya berlaku jika override waktu blokir aktif.')}</p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3">
                <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                  <span>{tr('Peringatan slot waktu blokir')}</span>
                  <InlineInfo
                    label="Peringatan slot waktu blokir"
                    hint="Saat slot waktu blokir dapat dipilih karena override, peringatan kontekstual selalu ditampilkan agar pengguna/admin tetap mengetahui kondisinya."
                  />
                </span>
                <p className="mt-1 text-xs leading-snug text-slate-500">
                  Peringatan selalu ditampilkan saat slot waktu blokir dipilih karena override (mis. "Masuk waktu blokir: &lt;nama blokir&gt;").
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{tr('Perilaku Kuota Saat Override')}</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Pilih apakah kuota tetap ditegakkan saat slot blokir dioverride.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 ${!blocked.enabled ? 'pointer-events-none' : ''}`}
                onClick={(e) => {
                  if (!blocked.enabled) return;
                  if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                  updatePolicies({ blockedSlotOverride: { ...blocked, enforceSlotCapacity: !blocked.enforceSlotCapacity } });
                }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                    <span>{tr('Tetap terapkan kuota per slot')}</span>
                    <InlineInfo label="Kuota per slot saat override waktu blokir" hint="Jika nonaktif (default), pemeriksaan kuota per slot diabaikan saat reservasi dibuat pada slot waktu blokir yang dioverride. Jika aktif, kuota per slot tetap diperiksa." />
                  </span>
                  <span className="block text-xs leading-snug text-slate-500">{tr('Kuota per slot tetap diperiksa saat override.')}</span>
                </span>
                <Switch
                  checked={!!blocked.enforceSlotCapacity}
                  disabled={!blocked.enabled}
                  onCheckedChange={(checked) => updatePolicies({ blockedSlotOverride: { ...blocked, enforceSlotCapacity: checked } })}
                  aria-label={tr('Tetap terapkan kuota per slot saat override waktu blokir')}
                />
              </div>

              <div
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/40 px-3 py-2.5 ${!blocked.enabled ? 'pointer-events-none' : ''}`}
                onClick={(e) => {
                  if (!blocked.enabled) return;
                  if ((e.target as HTMLElement).closest('button[role="switch"]')) return;
                  updatePolicies({ blockedSlotOverride: { ...blocked, enforceDailyCapacity: !blocked.enforceDailyCapacity } });
                }}
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-slate-800 sm:text-[length:var(--text-13)]">
                    <span>{tr('Tetap terapkan kuota harian')}</span>
                    <InlineInfo label="Kuota harian saat override waktu blokir" hint="Jika nonaktif (default), pemeriksaan kuota harian diabaikan saat reservasi dibuat pada slot waktu blokir yang dioverride. Jika aktif, kuota harian tetap diperiksa." />
                  </span>
                  <span className="block text-xs leading-snug text-slate-500">{tr('Kuota harian tetap diperiksa saat override.')}</span>
                </span>
                <Switch
                  checked={!!blocked.enforceDailyCapacity}
                  disabled={!blocked.enabled}
                  onCheckedChange={(checked) => updatePolicies({ blockedSlotOverride: { ...blocked, enforceDailyCapacity: checked } })}
                  aria-label={tr('Tetap terapkan kuota harian saat override waktu blokir')}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs leading-snug text-slate-600 sm:p-4">{tr('Tanggal diblokir, hari non-operasional, dan slot yang sudah lewat tetap tidak dapat dioverride.')}</div>
        </fieldset>
      </div>
    </SectionCard>
  );
};
