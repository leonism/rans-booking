import React from 'react';
import { Ban, CalendarPlus, Check, Loader2, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';
import { openBookingGoogleCalendar } from '../../../utils/ics';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';

interface BookingTableProps {
  bookings: Booking[];
  config: SystemConfig;
  pendingBookingId?: string | null;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

export const BookingTable: React.FC<BookingTableProps> = ({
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
    <div className="hidden flex-1 overflow-x-auto md:block">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-3 font-semibold">Kode & Pengunjung</th>
            <th className="px-3 py-3 font-semibold">Jadwal & Waktu</th>
            <th className="px-3 py-3 font-semibold">Jumlah & Tujuan</th>
            <th className="w-[var(--size-col-action)] whitespace-nowrap px-3 py-3 font-semibold">Status</th>
            <th className="w-[var(--size-col-action)] whitespace-nowrap px-3 py-3 text-right font-semibold">Aksi Tindakan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-700">
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-12 text-center text-slate-500">
                Tidak ada data reservasi kunjungan yang sesuai dengan filter.
              </td>
            </tr>
          ) : (
            bookings.map(b => {
              const isPending = pendingBookingId === b.id;
              return (
                <tr key={b.id} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold text-brand-dark">{b.id}</span>
                      <Tooltip placement="top">
                        <TooltipTrigger>
                          <button
                            type="button"
                            onClick={() => openBookingGoogleCalendar(b, config)}
                            aria-label={`Buka di Google Calendar untuk ${b.id}`}
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent showArrow>Buka di Google Calendar</TooltipContent>
                      </Tooltip>
                    </div>
                    <span className="mt-0.5 block max-w-[var(--size-booking-name-max)] truncate text-xs font-semibold text-slate-900">
                      {b.visitorName}
                    </span>
                    <span className="block max-w-[var(--size-booking-name-max)] truncate text-xs text-slate-500">
                      {b.whatsapp} · {b.email}
                    </span>
                    {b.organization && (
                      <span className="block max-w-[var(--size-booking-name-max)] truncate text-xs text-slate-500">
                        Org: {b.organization}
                      </span>
                    )}
                  </td>

                  <td className="px-3 py-3.5">
                    <span className="block whitespace-nowrap font-mono font-semibold text-slate-900">
                      {formatDisplayDate(b.visitDate, config.dateFormat)}
                    </span>
                    <span className="block whitespace-nowrap font-mono text-xs text-slate-500">
                      {formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)} WIB
                    </span>
                  </td>

                  <td className="px-3 py-3.5">
                    <span className="block font-mono font-bold text-slate-800">{b.visitorCount} Orang</span>
                    <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">
                      {b.purpose}
                    </span>
                    {b.donationNotes && (
                      <span
                        className="block max-w-[var(--size-booking-org-max)] truncate text-xs italic text-slate-500"
                        title={b.donationNotes}
                      >
                        "{b.donationNotes}"
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5">
                    <BookingStatusBadge status={b.status} />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {b.status === 'pending' && (
                        <>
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
