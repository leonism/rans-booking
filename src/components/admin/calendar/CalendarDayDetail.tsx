import React from 'react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate } from '../../../utils/date';

interface CalendarDayDetailProps {
  selectedDate: string | null;
  config: SystemConfig;
  bookings: Booking[];
}

export const CalendarDayDetail: React.FC<CalendarDayDetailProps> = ({
  selectedDate,
  config,
  bookings
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/30 p-4 sm:p-5">
      <h3 className="text-sm font-bold text-slate-900 mb-1">
        Rincian Kunjungan Harian
      </h3>
      {selectedDate ? (
        <div>
          <span className="text-xs font-mono font-semibold text-[#D81B60] block mb-3">
            Tanggal: {formatDisplayDate(selectedDate, config.dateFormat)}
          </span>

          {(() => {
            const dayBookings = bookings.filter(b => b.visitDate === selectedDate);
            const isBlocked = config.blockedDates.find(b => b.date === selectedDate);

            return (
              <div className="space-y-3">
                {isBlocked && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
                    <strong>Tanggal Diblokir:</strong> {isBlocked.reason}
                  </div>
                )}

                <div className="text-xs text-slate-600">
                  Total Tamu Terjadwal:{' '}
                  <strong className="text-slate-900 font-mono">
                    {dayBookings.filter(b => b.status === 'approved').reduce((s, b) => s + b.visitorCount, 0)}
                  </strong>{' '}
                  orang
                </div>

                <div className="space-y-2 mt-3">
                  {dayBookings.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      Belum ada jadwal kunjungan terdaftar pada tanggal ini.
                    </p>
                  ) : (
                    dayBookings.map(b => (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-900">{b.visitorName}</span>
                          <span className="font-mono text-[#C2185B]">{b.timeSlotStart} - {b.timeSlotEnd}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-500">
                          <span>{b.visitorCount} Orang ({b.purpose})</span>
                          <span className="capitalize font-semibold">{b.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <p className="text-xs text-slate-500 py-8 text-center">
          Klik salah satu tanggal pada kalender untuk melihat rincian pengunjung hari tersebut.
        </p>
      )}
    </div>
  );
};
