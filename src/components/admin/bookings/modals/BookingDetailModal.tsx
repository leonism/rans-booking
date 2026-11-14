import React from 'react';
import type { Booking, SystemConfig } from '../../../../types/booking';
import { formatDisplayDate } from '../../../../utils/date';
import { useAnimatedDialog } from '../../../../hooks/useAnimatedDialog';

interface BookingDetailModalProps {
  booking: Booking;
  config: SystemConfig;
  onClose: () => void;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({ booking, config, onClose }) => {
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(true, onClose, { controlled: false });

  if (!mounted) return null;

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-detail-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <h3 id="booking-detail-title" className="text-base font-bold text-slate-900 mb-3">
          Rincian Reservasi Kunjungan
        </h3>
        <div className="space-y-3 text-xs text-slate-700">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-2">
            <div>
              <span className="text-slate-500 block">Kode Registrasi:</span>
              <span className="font-mono font-bold text-[#C2185B]">{booking.id}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Status:</span>
              <span className="font-semibold uppercase">{booking.status}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Nama Pengunjung:</span>
              <span className="font-semibold text-slate-900">{booking.visitorName}</span>
            </div>
            <div>
              <span className="text-slate-500 block">WhatsApp:</span>
              {booking.whatsapp ? (
                <a
                  href={`https://wa.me/${String(booking.whatsapp).replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-emerald-700 hover:underline"
                >
                  {booking.whatsapp}
                </a>
              ) : (
                <span className="text-slate-400">-</span>
              )}
            </div>
            <div>
              <span className="text-slate-500 block">Tanggal Kunjungan:</span>
              <span className="font-semibold">{formatDisplayDate(booking.visitDate, config.dateFormat)}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Jam Sesi:</span>
              <span className="font-semibold font-mono">{booking.timeSlotStart} - {booking.timeSlotEnd} WIB</span>
            </div>
          </div>

          {booking.donationNotes && (
            <div>
              <span className="text-slate-500 block mb-1">Catatan Donasi / Kunjungan:</span>
              <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 italic">
                "{booking.donationNotes}"
              </p>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={requestClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[0.98]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
