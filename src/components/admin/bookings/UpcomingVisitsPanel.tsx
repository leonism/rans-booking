import React from 'react';
import { ArrowRight, CalendarCheck, Phone, Sparkles } from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate, formatDisplayTimeRange } from '../../../utils/date';

interface UpcomingVisitsPanelProps {
  bookings: Booking[];
  config: SystemConfig;
  todayVisitors: number;
  onOpenCalendar: () => void;
  onDetail: (booking: Booking) => void;
}

export const UpcomingVisitsPanel: React.FC<UpcomingVisitsPanelProps> = ({
  bookings,
  config,
  todayVisitors,
  onOpenCalendar,
  onDetail
}) => {
  return (
    <div className="xl:col-span-1 rounded-xl border border-slate-200 bg-slate-50/30 flex flex-col justify-between">
      <div>
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm leading-none tracking-tight text-slate-900">
              Jadwal Terdekat
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Kunjungan terkonfirmasi mendatang.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="text-xs font-semibold text-brand-dark hover:text-brand-darker flex items-center gap-1 transition-colors"
          >
            <span>Kalender</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="p-5">
          {bookings.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              <CalendarCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              Belum ada jadwal kunjungan mendatang yang disetujui.
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map(b => (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-slate-50 hover:bg-rose-50/40 border border-slate-200/80 transition-all flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-100 text-brand-dark font-bold text-xs flex items-center justify-center shrink-0 border border-rose-200 shadow-2xs">
                    {(b.visitorName || 'P').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {b.visitorName || 'Pengunjung'}
                      </span>
                      <span className="text-xs font-mono font-bold text-brand-dark bg-white px-1.5 py-0.5 rounded border border-rose-100 shrink-0">
                        +{b.visitorCount || 1} org
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 font-mono">
                      <span>{formatDisplayDate(b.visitDate, config.dateFormat)}</span>
                      <span>·</span>
                      <span>{formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)}</span>
                    </div>
                    {b.organization && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {b.organization}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-slate-200/60">
                      {b.whatsapp ? (
                        <a
                          href={`https://wa.me/${String(b.whatsapp).replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Hubungi via WhatsApp"
                          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                        >
                          <Phone className="w-2.5 h-2.5" />
                          <span>WhatsApp</span>
                        </a>
                      ) : (
                        <span className="text-xs text-slate-500">Terjadwal</span>
                      )}
                      <button
                        onClick={() => onDetail(b)}
                        className="text-xs font-semibold text-slate-600 hover:text-slate-900 ml-auto"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick helper tip card at bottom of right column */}
      <div className="p-5 pt-0">
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-rose-50/60 to-pink-50/40 border border-rose-100 text-xs text-slate-600">
          <div className="flex items-center gap-1.5 font-bold text-brand-dark mb-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-dark" />
            <span>Kapasitas Hari Ini</span>
          </div>
          <p className="text-slate-600 leading-relaxed text-xs">
            {todayVisitors} dari {config.maxVisitorsPerDay} pengunjung ({Math.round((todayVisitors / config.maxVisitorsPerDay) * 100)}% kuota). Pastikan jam istirahat balita ({config.breakStartTime} - {config.breakEndTime} WIB) tetap kondusif.
          </p>
        </div>
      </div>
    </div>
  );
};
