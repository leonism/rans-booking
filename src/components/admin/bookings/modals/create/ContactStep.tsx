import React from 'react';
import { FieldLabel } from '@/src/components/admin/bookings/modals/create/FieldLabel';
import { CREATE_BOOKING_INPUT_CLASS, type CreateBookingForm } from '@/src/components/admin/bookings/modals/create/useCreateBookingForm';
import { useI18n } from '@/src/i18n/LanguageContext';

interface ContactStepProps {
  form: CreateBookingForm;
}

export const ContactStep: React.FC<ContactStepProps> = ({ form }) => {
  const { t } = useI18n();
  return (
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    <div className="sm:col-span-2">
      <FieldLabel label="Nama Pengunjung *" hint="Nama lengkap pengunjung/penanggung jawab rombongan sesuai identitas." htmlFor="create-visitor-name" />
      <input id="create-visitor-name" value={form.visitorName} onChange={e => form.setVisitorName(e.target.value)} className={CREATE_BOOKING_INPUT_CLASS} placeholder={String(t('admin.a11y.visitorNamePlaceholder'))} data-autofocus />
      {form.errors.visitorName && <p className="mt-1 text-xs text-red-600">{form.errors.visitorName}</p>}
    </div>
    <div>
      <FieldLabel label="Email *" hint="Alamat email aktif untuk konfirmasi dan notifikasi reservasi." htmlFor="create-email" />
      <input id="create-email" type="email" value={form.email} onChange={e => form.setEmail(e.target.value)} className={CREATE_BOOKING_INPUT_CLASS} placeholder={String(t('admin.a11y.emailPlaceholder'))} />
      {form.errors.email && <p className="mt-1 text-xs text-red-600">{form.errors.email}</p>}
    </div>
    <div>
      <FieldLabel label="WhatsApp *" hint="Nomor WhatsApp aktif yang dapat dihubungi (gunakan format lokal/internasional, angka saja/termasuk +)." htmlFor="create-whatsapp" />
      <input id="create-whatsapp" value={form.whatsapp} onChange={e => form.setWhatsapp(e.target.value)} className={CREATE_BOOKING_INPUT_CLASS} placeholder="0812..." />
      {form.errors.whatsapp && <p className="mt-1 text-xs text-red-600">{form.errors.whatsapp}</p>}
    </div>
    <div className="sm:col-span-2">
      <FieldLabel
        label={form.organizationRequiredByPurpose ? 'Organisasi / Komunitas / Keluarga *' : 'Organisasi / Komunitas / Keluarga'}
        hint={form.organizationRequiredByPurpose ? 'Wajib diisi untuk tujuan kunjungan yang dipilih.' : 'Opsional. Isi jika kunjungan mewakili instansi, sekolah, komunitas, atau kelompok.'}
        htmlFor="create-organization"
      />
      <input id="create-organization" value={form.organization} onChange={e => form.setOrganization(e.target.value)} className={CREATE_BOOKING_INPUT_CLASS} placeholder={form.organizationRequiredByPurpose ? 'Wajib untuk tujuan ini' : 'Opsional'} />
      {form.errors.organization && <p className="mt-1 text-xs text-red-600">{form.errors.organization}</p>}
    </div>
  </div>
  );
};
