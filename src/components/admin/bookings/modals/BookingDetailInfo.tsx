import React from 'react';
import { Mail, Phone } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, formatWhatsappDisplay, toWhatsAppNumber, normalizeTimezone } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface BookingDetailInfoProps {
  booking: Booking;
  config: SystemConfig;
}

export const BookingDetailInfo: React.FC<BookingDetailInfoProps> = ({ booking, config }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const waNumber = toWhatsAppNumber(String(booking.whatsapp || ''));
  const waLink = waNumber ? `https://wa.me/${waNumber}` : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:grid-cols-2">
        <div className="min-w-0">
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Nama Pengunjung')}</span>
          <span className="mt-0.5 block font-semibold text-slate-900 lg:truncate" title={booking.visitorName || undefined}>{booking.visitorName || '—'}</span>
        </div>
        <div className="min-w-0">
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Organisasi')}</span>
          <span className="mt-0.5 block font-medium text-slate-900 lg:truncate" title={booking.organization || undefined}>{booking.organization || '—'}</span>
        </div>
        <div className="min-w-0">
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Email')}</span>
          {booking.email ? (
            <a href={`mailto:${booking.email}`} title={`Kirim email ke ${booking.email}`} className="mt-0.5 inline-flex max-w-full items-center gap-1.5 font-medium text-brand-dark hover:underline">
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="lg:truncate">{booking.email}</span>
            </a>
          ) : <span className="mt-0.5 block text-slate-500">—</span>}
        </div>
        <div>
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">WhatsApp</span>
          {waLink ? (
            <a href={waLink} target="_blank" rel="noreferrer" title={String(t('admin.a11y.openWhatsapp'))} className="mt-0.5 inline-flex items-center gap-1.5 font-mono font-medium text-emerald-700 hover:underline">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              {formatWhatsappDisplay(booking.whatsapp)}
            </a>
          ) : <span className="mt-0.5 block text-slate-500">—</span>}
        </div>
        <div>
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Tanggal')}</span>
          <span className="mt-0.5 block font-semibold text-slate-900">{formatDisplayDate(booking.visitDate, config.dateFormat)}</span>
        </div>
        <div>
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Waktu')}</span>
          <span className="mt-0.5 block font-mono font-semibold text-slate-900">
            {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}
          </span>
        </div>
        <div>
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Jumlah')}</span>
          <span className="mt-0.5 block font-semibold tabular-nums text-slate-900">{booking.visitorCount} {tr('orang')}</span>
        </div>
        <div>
          <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Tujuan')}</span>
          <span className="mt-0.5 block font-medium text-slate-900">{resolvePurposeLabel(booking.purpose, config.visitPurposes)}</span>
        </div>
      </div>

      {booking.donationNotes && (
        <div>
          <span className="mb-1.5 block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Catatan / Donasi')}</span>
          <p className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 ring-1 ring-slate-100">"{booking.donationNotes}"</p>
        </div>
      )}

      {booking.adminNotes && (
        <div>
          <span className="mb-1.5 block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{tr('Catatan Pengurus')}</span>
          <p className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-200/70">{booking.adminNotes}</p>
        </div>
      )}
    </>
  );
};
