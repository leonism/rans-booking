import React from 'react';
import {
  Calendar as CalendarIcon,
  CalendarArrowDown,
  Clock,
  Users,
  Building,
  Phone,
  Mail,
  Check,
  XCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';
import { openBookingIcs } from '../../../utils/ics';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';

interface BookingMobileCardsProps {
  bookings: Booking[];
  config: SystemConfig;
  pendingBookingId?: string | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

export const BookingMobileCards: React.FC<BookingMobileCardsProps> = ({
  bookings,
  config,
  pendingBookingId = null,
  onApprove,
  onComplete,
  onDecline,
  onDetail
}) => {
  return (
    <div className="block space-y-3 md:hidden">
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          Tidak ada data reservasi kunjungan yang sesuai dengan filter.
        </div>
      ) : (
        bookings.map(b => {
          const isPending = pendingBookingId === b.id;
          return (
            <div
              key={b.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs transition-all hover:border-slate-300"
            >
              {/* Card Header: ID & Status Badge */}
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="rounded-lg border border-rose-100 bg-rose-50 px-2 py-0.5 font-mono text-xs font-bold text-brand-dark">
                    {b.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => openBookingIcs(b, config)}
                    title="Buka di kalender (.ics)"
                    aria-label={`Buka kalender untuk ${b.id}`}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                  >
                    <CalendarArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div>
                  <BookingStatusBadge status={b.status} size="md" />
                </div>
              </div>

              {/* Visitor Info */}
              <div>
                <h3 className="text-sm font-bold leading-tight text-slate-900">{b.visitorName}</h3>
                {b.organization && (
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <Building className="h-3 w-3 shrink-0 text-slate-400" />
                    <span>{b.organization}</span>
                  </div>
                )}
              </div>

              {/* Schedule & Quantity Info Grid */}
              <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-xs">
                <div>
                  <span className="block text-2xs font-medium uppercase tracking-wider text-slate-500">
                    Jadwal
                  </span>
                  <div className="mt-0.5 flex items-center gap-1 font-mono font-semibold text-slate-800">
                    <CalendarIcon className="h-3.5 w-3.5 text-brand-dark" />
                    <span>{formatDisplayDate(b.visitDate, config.dateFormat)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1 font-mono text-xs text-slate-600">
                    <Clock className="h-3 w-3 text-slate-400" />
                    <span>
                      {formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="block text-2xs font-medium uppercase tracking-wider text-slate-500">
                    Rombongan
                  </span>
                  <div className="mt-0.5 flex items-center gap-1 font-mono font-semibold text-slate-800">
                    <Users className="h-3.5 w-3.5 text-slate-500" />
                    <span>{b.visitorCount} Orang</span>
                  </div>
                  <span className="mt-0.5 block truncate text-xs capitalize text-slate-600">
                    Tujuan: {b.purpose}
                  </span>
                </div>
              </div>

              {/* Donation notes preview */}
              {b.donationNotes && (
                <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-2.5 text-xs text-slate-600">
                  <span className="mb-0.5 block text-xs font-bold text-brand-dark">
                    Catatan Khusus / Rencana Donasi:
                  </span>
                  <p className="text-xs italic leading-relaxed">"{b.donationNotes}"</p>
                </div>
              )}

              {/* Contact Quick Link Buttons */}
              <div className="flex items-center gap-2 border-t border-slate-100 pt-1">
                {b.whatsapp ? (
                  <a
                    href={`https://wa.me/${String(b.whatsapp).replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Hubungi via WhatsApp"
                    className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-emerald-200/80 bg-emerald-50 px-2 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    <Phone className="h-3 w-3 text-emerald-600" />
                    <span>WA: {b.whatsapp}</span>
                  </a>
                ) : (
                  <span className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1.5 text-xs text-slate-500">
                    <Phone className="h-3 w-3" />
                    <span>WA belum tersedia</span>
                  </span>
                )}
                {b.email && (
                  <a
                    href={`mailto:${b.email}`}
                    title="Kirim email"
                    className="flex items-center justify-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200"
                  >
                    <Mail className="h-3 w-3 text-slate-500" />
                    <span>Email</span>
                  </a>
                )}
              </div>

              {/* Action Buttons Toolbar */}
              <div className="flex items-center gap-2 pt-1">
                {b.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onApprove(b.id)}
                      disabled={isPending}
                      aria-label={`Setujui kunjungan ${b.visitorName}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white shadow-2xs transition-[color,background-color,transform] duration-150 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                    >
                      {isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{isPending ? 'Memproses…' : 'Setujui'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecline(b)}
                      disabled={isPending}
                      aria-label={`Tolak kunjungan ${b.visitorName}`}
                      className="flex items-center justify-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 transition-[color,background-color,transform] duration-150 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-600 active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tolak</span>
                    </button>
                  </>
                )}
                {b.status === 'approved' && (
                  <button
                    type="button"
                    onClick={() => onComplete(b.id)}
                    disabled={isPending}
                    aria-label={`Tandai selesai hadir ${b.visitorName}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white shadow-2xs transition-[color,background-color,transform] duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                  >
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isPending ? 'Memproses…' : 'Tandai Selesai Hadir'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDetail(b)}
                  aria-label={`Lihat detail ${b.visitorName}`}
                  className={`rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition-[color,background-color,transform] duration-150 hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 active:scale-[var(--scale-press)] ${
                    b.status !== 'pending' && b.status !== 'approved' ? 'w-full' : ''
                  }`}
                >
                  Detail
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
