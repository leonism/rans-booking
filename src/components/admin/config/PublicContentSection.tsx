import React from 'react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizePublicContent } from '@/src/data/mockDatabase';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Switch } from '@/src/components/ui/switch';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { SectionCard } from '@/src/components/admin/config/shared/SectionCard';
import { CONFIG_INPUT_CLASS, CONFIG_TEXTAREA_CLASS, CONFIG_TEXTAREA_SHORT_CLASS, CONFIG_TEXTAREA_LONG_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface Props {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const PublicContentSection: React.FC<Props> = ({ localConfig, setLocalConfig }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const publicContent = normalizePublicContent(localConfig.publicContent);
  const update = (patch: Partial<typeof publicContent>) => {
    setLocalConfig((prev) => ({
      ...prev,
      publicContent: normalizePublicContent({ ...(prev.publicContent || {}), ...patch })
    }));
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard id="public-banner" title={String(t('admin.configSections.publicBannerTitle'))} description={String(t('admin.configSections.publicBannerDesc'))} defaultOpen>
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                  <span>Tampilkan banner informasi/maintenance</span>
                  <InlineInfo label="Tampilkan banner informasi/maintenance" hint="Tampilkan banner pengumuman di bagian atas halaman publik. Gunakan untuk libur operasional, maintenance, atau informasi penting lainnya." />
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Banner muncul di bagian atas halaman publik.')}</span>
              </span>
              <Switch checked={publicContent.maintenanceBannerEnabled} onCheckedChange={(checked) => update({ maintenanceBannerEnabled: checked })} aria-label={String(t('admin.a11y.showMaintenanceBanner'))} />
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Pesan Publik</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Atur pesan banner dan pesan sukses reservasi.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <LabelHint label="Pesan banner" hint="Teks singkat untuk pengumuman atau informasi operasional. Ditampilkan saat banner diaktifkan." />
                <textarea value={publicContent.maintenanceBannerMessage} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ maintenanceBannerMessage: e.target.value })} className={CONFIG_TEXTAREA_CLASS} />
              </div>
              <div>
                <LabelHint label="Pesan sukses reservasi (opsional)" hint="Jika diisi, menggantikan pesan sukses default pada halaman konfirmasi setelah reservasi terkirim." />
                <textarea value={publicContent.successMessage} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ successMessage: e.target.value })} className={CONFIG_TEXTAREA_CLASS} />
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between gap-4">
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                    <span>Tampilkan konfeti perayaan</span>
                    <InlineInfo label="Tampilkan konfeti perayaan" hint="Menampilkan efek konfeti saat pengunjung berhasil menyelesaikan reservasi dan sampai di halaman terima kasih." />
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Efek perayaan singkat di layar sukses reservasi publik.')}</span>
                </span>
                <Switch checked={publicContent.successConfettiEnabled} onCheckedChange={(checked) => update({ successConfettiEnabled: checked })} aria-label={String(t('admin.a11y.showSuccessConfetti'))} />
              </div>
              <div className="mt-3 max-w-xs">
                <LabelHint label="Gaya konfeti" hint="Pilih gaya animasi konfeti pada halaman sukses. Efek otomatis dinonaktifkan jika pengunjung mengaktifkan preferensi reduced motion." />
                <NativeSelect
                  className={CONFIG_SELECT_ALIGN_CLASS}
                  value={publicContent.successConfettiStyle}
                  onChange={(e) => update({ successConfettiStyle: e.target.value as 'fireworks' | 'cannon' | 'side' })}
                  disabled={!publicContent.successConfettiEnabled}
                >
                  <NativeSelectOption value="fireworks">Kembang api (fireworks)</NativeSelectOption>
                  <NativeSelectOption value="cannon">Meriam kiri-kanan (cannon)</NativeSelectOption>
                  <NativeSelectOption value="side">Semburan samping (side)</NativeSelectOption>
                </NativeSelect>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard id="public-whatsapp" title={String(t('admin.configSections.publicWhatsappTitle'))} description={String(t('admin.configSections.publicWhatsappDesc'))} defaultOpen={false}>
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Hero Halaman Publik</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Sesuaikan judul dan subjudul utama di halaman reservasi.')}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
              <div>
                <LabelHint label="Judul hero publik (opsional)" hint="Menggantikan judul bawaan pada halaman wizard. Kosongkan untuk memakai teks bawaan." />
                <input type="text" value={publicContent.heroTitle} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ heroTitle: e.target.value })} placeholder="Contoh: Mari Berbagi Kasih di Rumah Anak Surga" className={CONFIG_INPUT_CLASS} />
              </div>
              <div>
                <LabelHint label="Subjudul hero publik (opsional)" hint="Penjelasan singkat di bawah judul hero. Kosongkan untuk memakai teks bawaan." />
                <textarea value={publicContent.heroSubtitle} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ heroSubtitle: e.target.value })} className={CONFIG_TEXTAREA_SHORT_CLASS} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Template WhatsApp</p>
              <p className="mt-0.5 text-xs text-slate-500">{tr('Pesan yang terisi otomatis saat pengunjung menekan tombol WhatsApp di layar sukses.')}</p>
            </div>
            <LabelHint
              label="Template pesan WhatsApp (opsional)"
              hint="Pesan yang sudah terisi saat pengunjung membagikan bukti reservasi. Token: {{bookingId}}, {{visitorName}}, {{visitDate}}, {{timeSlot}}, {{visitorCount}}, {{purpose}}, {{orgName}}, {{orgPhone}}."
            />
            <textarea
              value={publicContent.whatsappShareTemplate}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ whatsappShareTemplate: e.target.value })}
              placeholder="Halo {{orgName}}, saya ingin mengonfirmasi reservasi {{bookingId}}..."
              className={CONFIG_TEXTAREA_LONG_CLASS}
            />
            <p className="mt-2 text-xs text-slate-500">{tr('Kosongkan untuk memakai template bawaan. Token akan diganti otomatis saat pesan dibuat.')}</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard id="public-links" title={String(t('admin.configSections.publicLinksTitle'))} description={String(t('admin.configSections.publicLinksDesc'))} defaultOpen={false}>
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tautan & Kontak</p>
            <p className="mt-0.5 text-xs text-slate-500">{tr('Informasi publik yang membantu pengunjung menemukan lokasi dan kontak.')}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <div>
              <LabelHint label="URL Peta (opsional)" hint="Tautan Google Maps atau peta lokasi. Ditampilkan sebagai akses cepat lokasi publik." />
              <input type="text" value={publicContent.mapUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ mapUrl: e.target.value })} placeholder="https://maps.google.com/..." className={CONFIG_INPUT_CLASS} />
            </div>
            <div>
              <LabelHint label="URL Donasi / Wishlist (opsional)" hint="Tautan halaman donasi atau daftar kebutuhan yang ingin dibagikan ke pengunjung." />
              <input type="text" value={publicContent.donationLinkUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ donationLinkUrl: e.target.value })} placeholder="https://..." className={CONFIG_INPUT_CLASS} />
            </div>
            <div>
              <LabelHint label="Jam kontak / respons (opsional)" hint="Ditampilkan di info publik sebagai panduan kapan admin/pengurus biasanya merespons." />
              <input type="text" value={publicContent.contactHoursText} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ contactHoursText: e.target.value })} placeholder="Senin–Jumat 09.00–16.00 WIB" className={CONFIG_INPUT_CLASS} />
            </div>
            <div>
              <LabelHint label="URL Booking Publik (Produksi)" hint="URL halaman booking publik yang digunakan di template email melalui variabel {{bookingURL}} (contoh: tautan kelola/ubah jadwal reservasi)." />
              <input type="text" value={publicContent.bookingUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ bookingUrl: e.target.value })} placeholder="https://rans-booking.example.com/" className={CONFIG_INPUT_CLASS} />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard id="public-guides" title={String(t('admin.configSections.publicGuidesTitle'))} description={String(t('admin.configSections.publicGuidesDesc'))} defaultOpen={false}>
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 sm:p-4">
          <div className="mb-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Konten Referensi</p>
            <p className="mt-0.5 text-xs text-slate-500">{tr('Kelola teks panduan yang membantu pengunjung memahami aturan dan kebutuhan kunjungan.')}</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <div>
              <LabelHint label="Panduan kunjungan" hint="Konten panduan umum untuk pengunjung sebelum datang." />
              <textarea value={publicContent.guidelinesText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ guidelinesText: e.target.value })} className={CONFIG_TEXTAREA_LONG_CLASS} />
            </div>
            <div>
              <LabelHint label="FAQ" hint="Pertanyaan umum dan jawaban untuk mengurangi pertanyaan berulang." />
              <textarea value={publicContent.faqText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ faqText: e.target.value })} className={CONFIG_TEXTAREA_LONG_CLASS} />
            </div>
            <div>
              <LabelHint label="Wishlist donasi" hint="Daftar kebutuhan/donasi yang diinginkan saat ini." />
              <textarea value={publicContent.donationWishlistText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ donationWishlistText: e.target.value })} className={CONFIG_TEXTAREA_LONG_CLASS} />
            </div>
            <div>
              <LabelHint label="Etika kunjungan" hint="Aturan/etika selama berkunjung agar pengalaman nyaman dan aman." />
              <textarea value={publicContent.visitEtiquetteText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ visitEtiquetteText: e.target.value })} className={CONFIG_TEXTAREA_LONG_CLASS} />
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="profile-contact"
        title={String(t('admin.configSections.profileContactTitle'))}
        description={String(t('admin.configSections.profileContactDesc'))}
        hint="Identitas panti/yayasan serta kontak (WhatsApp dan email pengurus) yang digunakan dalam informasi dan notifikasi."
        defaultOpen={false}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <div>
              <LabelHint
                label="Nama Yayasan / Panti"
                hint="Nama resmi organisasi yang ditampilkan kepada pengunjung dan di dokumen/komunikasi."
              />
              <input
                type="text"
                value={localConfig.organizationName || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, organizationName: e.target.value }))
                }
                className={CONFIG_INPUT_CLASS}
              />
            </div>
            <div>
              <LabelHint
                label="Alamat Lengkap"
                hint="Alamat lokasi kunjungan yang ditampilkan ke pengunjung sebagai informasi dan panduan."
              />
              <textarea
                rows={4}
                value={localConfig.location || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, location: e.target.value }))
                }
                className={CONFIG_TEXTAREA_CLASS}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <LabelHint
                label="WhatsApp Pengurus"
                hint="Nomor WhatsApp kontak pengurus yang dapat ditampilkan untuk keperluan komunikasi/kunjungan."
              />
              <input
                type="tel"
                value={localConfig.contactPhone || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, contactPhone: e.target.value }))
                }
                className={CONFIG_INPUT_CLASS}
              />
            </div>
            <div>
              <LabelHint
                label="Email Pengurus"
                hint="Alamat email pengurus untuk notifikasi admin dan keperluan komunikasi/uji coba email. Pastikan alamat ini aktif."
              />
              <input
                type="email"
                value={localConfig.contactEmail || ''}
                onChange={(e) =>
                  setLocalConfig((prev) => ({ ...prev, contactEmail: e.target.value }))
                }
                className={CONFIG_INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};
