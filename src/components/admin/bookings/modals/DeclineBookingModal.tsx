import React, { useState } from 'react';
import type { Booking } from '../../../../types/booking';
import { useAnimatedDialog } from '../../../../hooks/useAnimatedDialog';

interface DeclineBookingModalProps {
  booking: Booking;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

export const DeclineBookingModal: React.FC<DeclineBookingModalProps> = ({
  booking,
  onCancel,
  onConfirm
}) => {
  const [declineReason, setDeclineReason] = useState<string>('');
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(true, onCancel, { controlled: false });

  if (!mounted) return null;

  const handleConfirm = () => {
    requestClose(() => onConfirm(declineReason));
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="decline-booking-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 relative outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <h3 id="decline-booking-title" className="text-base font-bold text-slate-900 mb-1">
          Tolak Reservasi Kunjungan
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Masukkan alasan penolakan. Keterangan ini akan dikirimkan ke email pengunjung ({booking.visitorName}).
        </p>

        <textarea
          rows={3}
          value={declineReason}
          onChange={e => setDeclineReason(e.target.value)}
          data-autofocus
          placeholder="Contoh: Pada tanggal tersebut sedang berlangsung pemeriksaan medis balita..."
          className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 mb-4"
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={requestClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)]"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[var(--scale-press)]"
          >
            Konfirmasi Tolak
          </button>
        </div>
      </div>
    </div>
  );
};
