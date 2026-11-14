import React, { useState } from 'react';
import type { Booking } from '../../../../types/booking';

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

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-150">
        <h3 className="text-base font-bold text-slate-900 mb-1">
          Tolak Reservasi Kunjungan
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Masukkan alasan penolakan. Keterangan ini akan dikirimkan ke email pengunjung ({booking.visitorName}).
        </p>

        <textarea
          rows={3}
          value={declineReason}
          onChange={e => setDeclineReason(e.target.value)}
          placeholder="Contoh: Pada tanggal tersebut sedang berlangsung pemeriksaan medis balita..."
          className="w-full p-3 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 mb-4"
        />

        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Batal
          </button>
          <button
            onClick={() => onConfirm(declineReason)}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg"
          >
            Konfirmasi Tolak
          </button>
        </div>
      </div>
    </div>
  );
};
