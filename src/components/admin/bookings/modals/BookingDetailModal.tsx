import React from 'react';
import { Loader2, Mail, Phone } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../../types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../../utils/date';
import { useAnimatedDialog } from '../../../../hooks/useAnimatedDialog';
import { BookingStatusBadge } from '../../shared/BookingStatusBadge';

interface BookingDetailModalProps {
  booking: Booking;
  config: SystemConfig;
  isBusy?: boolean;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onClose: () => void;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  booking,
  config,
  isBusy = false,
  onApprove,
  onComplete,
  onDecline,
  onClose
}) => {
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(true, onClose, {
    controlled: false
  });

  if (!mounted) return null;

  const waLink = booking.whatsapp ? `https://wa.me/${String(booking.whatsapp).replace(/\D/g, '')}` : null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-detail-title"
        tabIndex={-1}
        className={`relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 id="booking-detail-title" className="text-base font-bold text-slate-900">
              Rincian Reservasi Kunjungan
            </h3>
            <p className="mt-0.5 font-mono text-xs font-bold text-brand-dark">{booking.id}</p>
          </div>
          <BookingStatusBadge status={booking.status} size="md" />
        </div>

        <div className="space-y-3 text-xs text-slate-700">
          <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
            <div>
              <span className="block text-slate-500">Nama Pengunjung</span>
              <span className="font-semibold text-slate-900">{booking.visitorName || '—'}</span>
            </div>
            <div>
              <span className="block text-slate-500">Organisasi / Komunitas</span>
              <span className="font-semibold text-slate-900">{booking.organization || '—'}</span>
            </div>
            <div>
              <span className="block text-slate-500">Email</span>
              {booking.email ? (
                <a
                  href={`mailto:${booking.email}`}
                  title={`Kirim email ke ${booking.email}`}
                  className="inline-flex items-center gap-1 font-medium text-brand-dark hover:underline"
                >
                  <Mail className="h-3 w-3" aria-hidden="true" />
                  {booking.email}
                </a>
              ) : (
                <span className="text-slate-400">—</span>
              )}
            </div>
            <div>
              <span className="block text-slate-500">WhatsApp</span>
              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  title="Buka WhatsApp"
                  className="inline-flex items-center gap-1 font-mono font-medium text-emerald-700 hover:underline"
                >
                  <Phone className="h-3 w-3" aria-hidden="true" />
                  {booking.whatsapp}
                </a>
              ) : (
                <span className="text-slate-400">—</span>
              )}
            </div>
            <div>
              <span className="block text-slate-500">Tanggal Kunjungan</span>
              <span className="font-semibold">{formatDisplayDate(booking.visitDate, config.dateFormat)}</span>
            </div>
            <div>
              <span className="block text-slate-500">Jam Sesi</span>
              <span className="font-mono font-semibold">
                {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)} WIB
              </span>
            </div>
            <div>
              <span className="block text-slate-500">Jumlah Pengunjung</span>
              <span className="font-mono font-semibold text-slate-900">{booking.visitorCount} orang</span>
            </div>
            <div>
              <span className="block text-slate-500">Tujuan Kunjungan</span>
              <span className="font-semibold capitalize text-slate-900">{booking.purpose}</span>
            </div>
          </div>

          {booking.donationNotes && (
            <div>
              <span className="mb-1 block text-slate-500">Catatan Donasi / Kunjungan</span>
              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 italic leading-relaxed text-slate-700">
                "{booking.donationNotes}"
              </p>
            </div>
          )}

          {booking.adminNotes && (
            <div>
              <span className="mb-1 block text-slate-500">Catatan Pengurus</span>
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 leading-relaxed text-amber-900">
                {booking.adminNotes}
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {booking.status === 'pending' && onApprove && onDecline && (
              <>
                <button
                  type="button"
                  onClick={() => onApprove(booking.id)}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  Setujui
                </button>
                <button
                  type="button"
                  onClick={() => onDecline(booking)}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Tolak
                </button>
              </>
            )}
            {booking.status === 'approved' && onComplete && (
              <button
                type="button"
                onClick={() => onComplete(booking.id)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                Tandai Selesai Hadir
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition-[color,background-color,transform] duration-150 hover:bg-slate-200 active:scale-[var(--scale-press)]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
