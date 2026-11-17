import React from 'react';
import {
  Ban,
  Calendar as CalendarIcon,
  CalendarPlus,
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
import { openBookingGoogleCalendar } from '../../../utils/ics';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';

interface BookingMobileCardsProps {
  bookings: Booking[];
  config: SystemConfig;
  pendingBookingId?: string | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

export const BookingMobileCards: React.FC<BookingMobileCardsProps> = ({
  bookings,
  config,
  pendingBookingId = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onDetail
}) => {
  return (
    <div className="block space-y-3 md:hidden">
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-10 text-center">
          <p className="text-sm font-medium text-slate-700">Tidak ada reservasi</p>
          <p className="mt-1 text-xs leading-snug text-slate-500">Coba ubah filter, urutan, atau kata kunci pencarian.</p>
        </div>
      ) : (
        bookings.map(b => {
          const isPending = pendingBookingId === b.id;
          return (
            <article
              key={b.id}
              className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              {/* Card Header: ID & Status Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1">
                  <span className="truncate rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-slate-700">
                    {b.id}
                  </span>
                  <Tooltip placement="top">
                    <TooltipTrigger>
                      <button
                        type="button"
                        onClick={() => openBookingGoogleCalendar(b, config)}
                        aria-label={`Buka di Google Calendar untuk ${b.id}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-95"
                      >
                        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent showArrow>Buka di Google Calendar</TooltipContent>
                  </Tooltip>
                </div>
                <BookingStatusBadge status={b.status} size="md" />
              </div>

              {/* Visitor Info */}
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold leading-snug tracking-tight text-slate-900">{b.visitorName}</h3>
                {b.organization && (
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Building className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{b.organization}</span>
                  </div>
                )}
              </div>

              {/* Schedule & Quantity Info Grid */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50/80 p-3 ring-1 ring-slate-100">
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">
                    Jadwal
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-slate-900">
                    <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-brand-dark" aria-hidden="true" />
                    <span className="truncate">{formatDisplayDate(b.visitDate, config.dateFormat)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)}</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">
                    Rombongan
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-slate-900 tabular-nums">
                    <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                    <span>{b.visitorCount} orang</span>
                  </div>
                  <span className="mt-0.5 block truncate text-xs capitalize text-slate-600">
                    {b.purpose}
                  </span>
                </div>
              </div>

              {/* Donation notes preview */}
              {b.donationNotes && (
                <div className="rounded-xl bg-rose-50/50 px-3 py-2 text-xs text-slate-600 ring-1 ring-rose-100/70">
                  <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-[0.04em] text-brand-dark">
                    Catatan / Donasi
                  </span>
                  <p className="leading-relaxed text-slate-700 line-clamp-2">"{b.donationNotes}"</p>
                </div>
              )}

              {/* Contact Quick Link Buttons */}
              <div className="flex items-center gap-2">
                {b.whatsapp ? (
                  <a
                    href={`https://wa.me/${String(b.whatsapp).replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    title="Hubungi via WhatsApp"
                    className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200/60 transition-colors hover:bg-emerald-100"
                  >
                    <Phone className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="truncate">WhatsApp</span>
                  </a>
                ) : (
                  <span className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-400 ring-1 ring-slate-200/60">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tanpa WA</span>
                  </span>
                )}
                {b.email && (
                  <a
                    href={`mailto:${b.email}`}
                    title="Kirim email"
                    className="flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200"
                  >
                    <Mail className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                )}
              </div>

              {/* Action Buttons Toolbar */}
              <div className="flex items-center gap-2 pt-0.5">
                {b.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onApprove(b.id)}
                      disabled={isPending}
                      aria-label={`Setujui kunjungan ${b.visitorName}`}
                      className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-emerald-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{isPending ? 'Memproses…' : 'Setujui'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDecline(b)}
                      disabled={isPending}
                      aria-label={`Tolak kunjungan ${b.visitorName}`}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700 ring-1 ring-red-200/70 transition-[color,background-color,transform] duration-150 hover:bg-red-100 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Tolak</span>
                    </button>
                  </>
                )}
                {b.status === 'approved' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onComplete(b.id)}
                      disabled={isPending}
                      aria-label={`Tandai selesai hadir ${b.visitorName}`}
                      className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{isPending ? 'Memproses…' : 'Selesai Hadir'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onCancel(b.id)}
                      disabled={isPending}
                      aria-label={`Batalkan kunjungan ${b.visitorName}`}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200/70 transition-[color,background-color,transform] duration-150 hover:bg-slate-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Ban className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>Batalkan</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => onDetail(b)}
                  aria-label={`Lihat detail ${b.visitorName}`}
                  className={`min-h-11 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition-[color,background-color,transform] duration-150 hover:bg-slate-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 ${
                    b.status !== 'pending' && b.status !== 'approved' ? 'w-full' : ''
                  }`}
                >
                  Detail
                </button>
              </div>
            </article>
          );
        })
      )}
    </div>
  );
};
