import React from 'react';
import { Check, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate } from '../../../utils/date';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';

interface BookingTableProps {
  bookings: Booking[];
  config: SystemConfig;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

export const BookingTable: React.FC<BookingTableProps> = ({
  bookings,
  config,
  onApprove,
  onComplete,
  onDecline,
  onDetail
}) => {
  return (
    <div className="hidden md:block flex-1 overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th className="py-3 px-4 font-semibold">Kode & Pengunjung</th>
            <th className="py-3 px-4 font-semibold">Jadwal & Waktu</th>
            <th className="py-3 px-4 font-semibold">Jumlah & Tujuan</th>
            <th className="py-3 px-4 font-semibold">Status</th>
            <th className="py-3 px-4 font-semibold text-right">Aksi Tindakan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-700">
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-12 text-center text-slate-400">
                Tidak ada data reservasi kunjungan yang sesuai dengan filter.
              </td>
            </tr>
          ) : (
            bookings.map(b => (
              <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4">
                  <span className="font-mono text-[11px] font-bold text-[#C2185B] block">
                    {b.id}
                  </span>
                  <span className="font-semibold text-slate-900 block text-xs mt-0.5">
                    {b.visitorName}
                  </span>
                  <span className="text-[11px] text-slate-500 block">
                    {b.whatsapp} · {b.email}
                  </span>
                  {b.organization && (
                    <span className="text-[10px] text-slate-400 block">
                      Org: {b.organization}
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  <span className="font-semibold text-slate-900 block font-mono">
                    {formatDisplayDate(b.visitDate, config.dateFormat)}
                  </span>
                  <span className="text-slate-500 block font-mono text-[11px]">
                    {b.timeSlotStart} - {b.timeSlotEnd} WIB
                  </span>
                </td>

                <td className="py-3.5 px-4">
                  <span className="font-bold text-slate-800 font-mono block">
                    {b.visitorCount} Orang
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                    {b.purpose}
                  </span>
                  {b.donationNotes && (
                    <span className="text-[11px] text-slate-400 italic block truncate max-w-xs" title={b.donationNotes}>
                      "{b.donationNotes}"
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  <BookingStatusBadge status={b.status} />
                </td>

                <td className="py-3.5 px-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => onApprove(b.id)}
                          title="Setujui Kunjungan"
                          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onDecline(b)}
                          title="Tolak Kunjungan"
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {b.status === 'approved' && (
                      <button
                        onClick={() => onComplete(b.id)}
                        title="Tandai Selesai Hadir"
                        className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-medium border border-blue-200 transition-colors"
                      >
                        Selesai
                      </button>
                    )}
                    <button
                      onClick={() => onDetail(b)}
                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-medium transition-colors"
                    >
                      Detail
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
