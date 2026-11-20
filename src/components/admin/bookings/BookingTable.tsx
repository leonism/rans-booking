import React from 'react';
import { Ban, CalendarClock, CalendarPlus, Check, Loader2, Mail, Phone, UserX, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { resolvePurposeLabel } from '../../../data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';
import { openBookingGoogleCalendar } from '../../../utils/ics';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';
import { CopyBookingIdButton } from './CopyBookingIdButton';

interface BookingTableProps {
  bookings: Booking[];
  config: SystemConfig;
  pendingBookingId?: string | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
}

export const BookingTable: React.FC<BookingTableProps> = ({
  bookings,
  config,
  pendingBookingId = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail,
  onMarkNoShow
}) => {
  return (
    <div className="hidden flex-1 overflow-x-auto font-jakarta lg:block">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.04em]">Kode & Pengunjung</th>
            <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.04em]">Jadwal & Status</th>
            <th className="px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.04em]">Jumlah & Tujuan</th>
            <th className="w-[var(--size-col-action)] whitespace-nowrap px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.04em]">Aksi Tindakan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-700">
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={4} className="py-12 text-center text-slate-500">
                Tidak ada data reservasi kunjungan yang sesuai dengan filter.
              </td>
            </tr>
          ) : (
            bookings.map(b => {
              const isPending = pendingBookingId === b.id;
              const whatsappDigits = String(b.whatsapp || '').replace(/\D/g, '');
              const whatsappLink = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;
              return (
                <tr key={b.id} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-3 py-3.5 align-top">
                    <div className="flex items-center gap-1.5">
                      <span className="max-w-[11rem] truncate rounded-md bg-brand-primary px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-tight text-white">
                        {b.id}
                      </span>
                      <CopyBookingIdButton value={b.id} className="h-5 w-5 shrink-0" iconClassName="h-3 w-3" />
                    </div>
                    <span className="mt-1 block max-w-[var(--size-booking-name-max)] truncate text-[13px] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
                      {b.visitorName}
                    </span>
                    {b.organization && (
                      <span className="mt-0.5 block max-w-[var(--size-booking-name-max)] truncate text-[11px] leading-snug text-slate-500">
                        {b.organization}
                      </span>
                    )}
                    <div className="mt-1 flex items-center gap-1">
                      {whatsappLink ? (
                        <Tooltip placement="top">
                          <TooltipTrigger>
                            <a
                              href={whatsappLink}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Hubungi ${b.visitorName || 'pengunjung'} via WhatsApp`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-primary/20 bg-brand-soft/70 text-brand-primary transition-colors hover:border-brand-primary/35 hover:bg-brand-light hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent showArrow>{b.whatsapp}</TooltipContent>
                        </Tooltip>
                      ) : (
                        <span
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/70 bg-slate-50 text-slate-300"
                          title="Nomor WhatsApp tidak tersedia"
                          aria-label="Nomor WhatsApp tidak tersedia"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                      {b.email ? (
                        <Tooltip placement="top">
                          <TooltipTrigger>
                            <a
                              href={`mailto:${b.email}`}
                              aria-label={`Kirim email ke ${b.visitorName || 'pengunjung'}`}
                              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-primary/20 bg-brand-soft/70 text-brand-primary transition-colors hover:border-brand-primary/35 hover:bg-brand-light hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent showArrow>{b.email}</TooltipContent>
                        </Tooltip>
                      ) : (
                        <span
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/70 bg-slate-50 text-slate-300"
                          title="Email tidak tersedia"
                          aria-label="Email tidak tersedia"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <Tooltip placement="top">
                        <TooltipTrigger>
                          <button
                            type="button"
                            onClick={() => openBookingGoogleCalendar(b, config)}
                            aria-label={`Buka di Google Calendar untuk ${b.id}`}
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-primary/20 bg-brand-soft/70 text-brand-primary transition-colors hover:border-brand-primary/35 hover:bg-brand-light hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent showArrow>Buka di Google Calendar</TooltipContent>
                      </Tooltip>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <span className="block whitespace-nowrap text-[13px] font-bold leading-snug tracking-tight text-slate-900">
                      {formatDisplayDate(b.visitDate, config.dateFormat)}
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap text-[11px] font-medium text-slate-500">
                      <span className="font-mono">{formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)}</span>
                      <span className="ml-1 font-normal text-slate-400">WIB</span>
                    </span>
                    <div className="mt-1.5">
                      <BookingStatusBadge status={b.status} />
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <span className="block leading-tight text-slate-800">
                      <span className="text-[14px] font-bold tabular-nums tracking-tight">{b.visitorCount}</span>
                      <span className="ml-1 text-[11px] font-medium text-slate-500">orang</span>
                    </span>
                    <span className="mt-1 inline-flex max-w-[var(--size-booking-org-max)] items-center rounded-full bg-slate-100 px-2 py-[2px] text-[10px] font-semibold leading-tight text-slate-600 ring-1 ring-inset ring-slate-200/70">
                      <span className="truncate">{resolvePurposeLabel(b.purpose, config.visitPurposes)}</span>
                    </span>
                    {b.donationNotes && (
                      <span
                        className="mt-1 block max-w-[var(--size-booking-org-max)] truncate text-[11px] italic text-slate-500"
                        title={b.donationNotes}
                      >
                        "{b.donationNotes}"
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 align-top text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.status === 'pending' && (
                        <>
                          {config.allowPendingScheduleEdit && (
                            <Tooltip placement="top">
                              <TooltipTrigger>
                                <button
                                  type="button"
                                  onClick={() => onEdit(b)}
                                  disabled={isPending}
                                  aria-label={`Ubah jadwal kunjungan ${b.visitorName}`}
                                  className="rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-amber-700 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-600 active:scale-[var(--scale-press-sm)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                                >
                                  <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent showArrow>Ubah jadwal (status Menunggu)</TooltipContent>
                            </Tooltip>
                          )}
                          <Tooltip placement="top">
                            <TooltipTrigger>
                              <button
                                type="button"
                                onClick={() => onApprove(b.id)}
                                disabled={isPending}
                                aria-label={`Setujui kunjungan ${b.visitorName}`}
                                className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 transition-colors hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 active:scale-[var(--scale-press-sm)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                              >
                                {isPending ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                            </TooltipTrigger>
                            <TooltipContent showArrow>Setujui kunjungan</TooltipContent>
                          </Tooltip>
                          <Tooltip placement="top">
                            <TooltipTrigger>
                              <button
                                type="button"
                                onClick={() => onDecline(b)}
                                disabled={isPending}
                                aria-label={`Tolak kunjungan ${b.visitorName}`}
                                className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-600 active:scale-[var(--scale-press-sm)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent showArrow>Tolak kunjungan</TooltipContent>
                          </Tooltip>
                        </>
                      )}
                      {b.status === 'approved' && (
                        <>
                          <Tooltip placement="top">
                            <TooltipTrigger>
                              <button
                                type="button"
                                onClick={() => onComplete(b.id)}
                                disabled={isPending}
                                aria-label={`Tandai selesai hadir ${b.visitorName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                              >
                                {isPending && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
                                Selesai
                              </button>
                            </TooltipTrigger>
                            <TooltipContent showArrow>Tandai selesai hadir</TooltipContent>
                          </Tooltip>
                          {onMarkNoShow && (
                            <Tooltip placement="top">
                              <TooltipTrigger>
                                <button
                                  type="button"
                                  onClick={() => onMarkNoShow(b.id)}
                                  disabled={isPending}
                                  aria-label={`Tandai tidak hadir ${b.visitorName}`}
                                  className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-2 py-1 text-xs font-medium text-orange-700 transition-colors hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-orange-600 active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                                >
                                  {isPending ? (
                                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <UserX className="h-3 w-3" aria-hidden="true" />
                                  )}
                                  Tidak Hadir
                                </button>
                              </TooltipTrigger>
                              <TooltipContent showArrow>Tandai pengunjung tidak hadir</TooltipContent>
                            </Tooltip>
                          )}
                          <Tooltip placement="top">
                            <TooltipTrigger>
                              <button
                                type="button"
                                onClick={() => onCancel(b.id)}
                                disabled={isPending}
                                aria-label={`Batalkan kunjungan ${b.visitorName}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 active:scale-[var(--scale-press)] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
                              >
                                {isPending ? (
                                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                ) : (
                                  <Ban className="h-3 w-3" aria-hidden="true" />
                                )}
                                Batalkan
                              </button>
                            </TooltipTrigger>
                            <TooltipContent showArrow>Batalkan kunjungan (slot tersedia kembali)</TooltipContent>
                          </Tooltip>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => onDetail(b)}
                        aria-label={`Lihat detail ${b.visitorName}`}
                        className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 active:scale-[var(--scale-press)]"
                      >
                        Detail
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
