import React, { useId, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { normalizePublicContent } from '@/src/data/mockDatabase';
import { Switch } from '@/src/components/ui/switch';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

const LabelHint: React.FC<{ label: string; hint: string }> = ({ label, hint }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
    <span>{label}</span>
    <Tooltip placement="top">
      <TooltipTrigger>
        <button type="button" className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 hover:text-slate-600" aria-label={`Info: ${label}`}>
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">{hint}</TooltipContent>
    </Tooltip>
  </span>
);

const SectionCard: React.FC<{ title: string; description?: string; defaultOpen?: boolean; children: React.ReactNode }> = ({ title, description, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  return (
    <section className="rounded-xl border border-slate-200/80 bg-slate-50/40">
      <div className="flex items-start gap-2 p-4 sm:p-5 sm:pb-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-slate-900 sm:text-[15px]">{title}</h3>
          {description ? <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[13px]">{description}</p> : null}
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={contentId} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50">
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>
      {open ? <div id={contentId} className="space-y-4 px-4 pb-4 sm:space-y-5 sm:px-5 sm:pb-5">{children}</div> : null}
    </section>
  );
};

interface Props {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
}

export const PublicContentSection: React.FC<Props> = ({ localConfig, setLocalConfig }) => {
  const publicContent = normalizePublicContent(localConfig.publicContent);
  const update = (patch: Partial<typeof publicContent>) => {
    setLocalConfig((prev) => ({
      ...prev,
      publicContent: normalizePublicContent({ ...(prev.publicContent || {}), ...patch })
    }));
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionCard title="Banner & Pesan Publik" description="Konten yang ditampilkan di halaman reservasi publik." defaultOpen>
        <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70 space-y-3">
          <label className="flex items-start justify-between gap-3">
            <span>
              <span className="block text-sm font-medium text-slate-900">Tampilkan banner informasi/maintenance</span>
              <span className="block text-xs text-slate-500">Banner muncul di bagian atas halaman publik.</span>
            </span>
            <Switch checked={publicContent.maintenanceBannerEnabled} onCheckedChange={(checked) => update({ maintenanceBannerEnabled: checked })} aria-label="Tampilkan banner" />
          </label>
          <div>
            <LabelHint label="Pesan banner" hint="Teks singkat untuk pengumuman atau informasi operasional." />
            <textarea value={publicContent.maintenanceBannerMessage} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ maintenanceBannerMessage: e.target.value })} className="min-h-[90px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="Pesan sukses reservasi (opsional)" hint="Jika diisi, menggantikan pesan sukses default pada halaman konfirmasi." />
            <textarea value={publicContent.successMessage} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ successMessage: e.target.value })} className="min-h-[90px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Judul & Pesan WhatsApp" description="Override judul hero publik dan template pesan WhatsApp setelah reservasi.">
        <div className="space-y-3">
          <div>
            <LabelHint label="Judul hero publik (opsional)" hint="Menggantikan judul bawaan pada halaman wizard. Kosongkan untuk memakai teks bawaan." />
            <input type="text" value={publicContent.heroTitle} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ heroTitle: e.target.value })} placeholder="Contoh: Mari Berbagi Kasih di Rumah Anak Surga" className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="Subjudul hero publik (opsional)" hint="Penjelasan singkat di bawah judul hero." />
            <textarea value={publicContent.heroSubtitle} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ heroSubtitle: e.target.value })} className="min-h-[70px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint
              label="Template pesan WhatsApp (opsional)"
              hint="Pesan yang sudah terisi saat pengunjung membagikan bukti reservasi. Token: {{bookingId}}, {{visitorName}}, {{visitDate}}, {{timeSlot}}, {{visitorCount}}, {{purpose}}, {{orgName}}, {{orgPhone}}."
            />
            <textarea value={publicContent.whatsappShareTemplate} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ whatsappShareTemplate: e.target.value })} placeholder="Halo {{orgName}}, saya ingin mengonfirmasi reservasi {{bookingId}}..." className="min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Tautan & Informasi Kontak Publik" description="Tautan peta, donasi, dan informasi jam operasional publik.">
        <div className="grid grid-cols-1 gap-3">
          <div>
            <LabelHint label="URL Peta (opsional)" hint="Tautan Google Maps atau peta lokasi." />
            <input type="text" value={publicContent.mapUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ mapUrl: e.target.value })} placeholder="https://maps.google.com/..." className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="URL Donasi / Wishlist (opsional)" hint="Tautan halaman donasi atau daftar kebutuhan." />
            <input type="text" value={publicContent.donationLinkUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ donationLinkUrl: e.target.value })} placeholder="https://..." className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="Jam kontak / respons (opsional)" hint="Ditampilkan di info publik sebagai panduan waktu respons." />
            <input type="text" value={publicContent.contactHoursText} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ contactHoursText: e.target.value })} placeholder="Senin–Jumat 09.00–16.00 WIB" className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="URL Booking Publik (Produksi)" hint="URL halaman booking publik yang digunakan di template email melalui variabel {{bookingURL}} (contoh: tautan kelola/ubah jadwal reservasi)." />
            <input type="text" value={publicContent.bookingUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ bookingUrl: e.target.value })} placeholder="https://rans-booking.example.com/" className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Konten Panduan (Opsional)" description="Teks panduan/FAQ/etika/wishlist yang dapat dikelola admin untuk referensi publik.">
        <div className="space-y-3">
          <div>
            <LabelHint label="Panduan kunjungan" hint="Konten panduan umum (tersimpan di konfigurasi; integrasi tampilan publik lanjutan dapat menyusul)." />
            <textarea value={publicContent.guidelinesText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ guidelinesText: e.target.value })} className="min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="FAQ" hint="Pertanyaan umum dan jawaban." />
            <textarea value={publicContent.faqText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ faqText: e.target.value })} className="min-h-[100px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="Wishlist donasi" hint="Daftar kebutuhan/donasi yang diinginkan." />
            <textarea value={publicContent.donationWishlistText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ donationWishlistText: e.target.value })} className="min-h-[90px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
          <div>
            <LabelHint label="Etika kunjungan" hint="Aturan/etika selama berkunjung." />
            <textarea value={publicContent.visitEtiquetteText} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => update({ visitEtiquetteText: e.target.value })} className="min-h-[90px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15" />
          </div>
        </div>
      </SectionCard>
    </div>
  );
};
