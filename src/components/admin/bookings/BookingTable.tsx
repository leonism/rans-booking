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
            <th className="py-3 px-3 font-semibold">Kode & Pengunjung</th>
            <th className="py-3 px-3 font-semibold">Jadwal & Waktu</th>
            <th className="py-3 px-3 font-semibold">Jumlah & Tujuan</th>
            <th className="py-3 px-3 font-semibold w-[1%] whitespace-nowrap">Status</th>
            <th className="py-3 px-3 font-semibold text-right w-[1%] whitespace-nowrap">Aksi Tindakan</th>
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
            bookings.map(b => (
              <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-3">
                  <span className="font-mono text-xs font-bold text-[#C2185B] block">
                    {b.id}
                  </span>
                  <span className="font-semibold text-slate-900 block text-xs mt-0.5 truncate max-w-[190px]">
                    {b.visitorName}
                  </span>
                  <span className="text-xs text-slate-500 block truncate max-w-[190px]">
                    {b.whatsapp} · {b.email}
                  </span>
                  {b.organization && (
                    <span className="text-xs text-slate-500 block truncate max-w-[190px]">
                      Org: {b.organization}
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-3">
                  <span className="font-semibold text-slate-900 block font-mono whitespace-nowrap">
                    {formatDisplayDate(b.visitDate, config.dateFormat)}
                  </span>
                  <span className="text-slate-500 block font-mono text-xs whitespace-nowrap">
                    {b.timeSlotStart} - {b.timeSlotEnd} WIB
                  </span>
                </td>

                <td className="py-3.5 px-3">
                  <span className="font-bold text-slate-800 font-mono block">
                    {b.visitorCount} Orang
                  </span>
                  <span className="text-[11px] uppercase tracking-wider text-slate-500 block">
                    {b.purpose}
                  </span>
                  {b.donationNotes && (
                    <span className="text-xs text-slate-500 italic block truncate max-w-[150px]" title={b.donationNotes}>
                      "{b.donationNotes}"
                    </span>
                  )}
                </td>

                <td className="py-3.5 px-3 whitespace-nowrap">
                  <BookingStatusBadge status={b.status} />
                </td>

                <td className="py-3.5 px-3 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => onApprove(b.id)}
                          title="Setujui Kunjungan"
                          aria-label={`Setujui kunjungan ${b.visitorName}`}
                          className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 active:scale-[0.97]"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          onClick={() => onDecline(b)}
                          title="Tolak Kunjungan"
                          aria-label={`Tolak kunjungan ${b.visitorName}`}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-red-600 active:scale-[0.97]"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    {b.status === 'approved' && (
                      <button
                        onClick={() => onComplete(b.id)}
                        title="Tandai Selesai Hadir"
                        className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium border border-blue-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 active:scale-[0.98]"
                      >
                        Selesai
                      </button>
                    )}
                    <button
                      onClick={() => onDetail(b)}
                      aria-label={`Lihat detail ${b.visitorName}`}
                      className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500 active:scale-[0.98]"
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
