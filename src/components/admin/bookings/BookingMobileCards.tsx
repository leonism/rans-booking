import React from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Building,
  Phone,
  Mail,
  Check,
  XCircle,
  CheckCircle2
} from 'lucide-react';
import type { Booking, SystemConfig } from '../../../types/booking';
import { formatDisplayDate } from '../../../utils/date';
import { BookingStatusBadge } from '../shared/BookingStatusBadge';

interface BookingMobileCardsProps {
  bookings: Booking[];
  config: SystemConfig;
  onApprove: (id: string) => void;
  onComplete: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
}

export const BookingMobileCards: React.FC<BookingMobileCardsProps> = ({
  bookings,
  config,
  onApprove,
  onComplete,
  onDecline,
  onDetail
}) => {
  return (
    <div className="block md:hidden space-y-3 p-4">
      {bookings.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
          Tidak ada data reservasi kunjungan yang sesuai dengan filter.
        </div>
      ) : (
        bookings.map(b => (
          <div
            key={b.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-4 space-y-3 transition-all hover:border-slate-300"
          >
            {/* Card Header: ID & Status Badge */}
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <span className="font-mono text-xs font-bold text-[#C2185B] bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100">
                {b.id}
              </span>
              <div>
                <BookingStatusBadge status={b.status} size="md" />
              </div>
            </div>

            {/* Visitor Info */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                {b.visitorName}
              </h3>
              {b.organization && (
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                  <Building className="w-3 h-3 text-slate-400 shrink-0" />
                  <span>{b.organization}</span>
                </div>
              )}
            </div>

            {/* Schedule & Quantity Info Grid */}
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">Jadwal</span>
                <div className="flex items-center gap-1 font-semibold text-slate-800 mt-0.5 font-mono">
                  <CalendarIcon className="w-3.5 h-3.5 text-[#C2185B]" />
                  <span>{formatDisplayDate(b.visitDate, config.dateFormat)}</span>
                </div>
                <div className="flex items-center gap-1 text-slate-600 font-mono text-[11px] mt-0.5">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>{b.timeSlotStart} - {b.timeSlotEnd}</span>
                </div>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium uppercase tracking-wider">Rombongan</span>
                <div className="flex items-center gap-1 font-semibold text-slate-800 mt-0.5 font-mono">
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  <span>{b.visitorCount} Orang</span>
                </div>
                <span className="text-[11px] text-slate-600 capitalize block truncate mt-0.5">
                  Tujuan: {b.purpose}
                </span>
              </div>
            </div>

            {/* Donation notes preview */}
            {b.donationNotes && (
              <div className="text-xs text-slate-600 bg-rose-50/40 border border-rose-100 p-2.5 rounded-xl">
                <span className="text-[10px] text-[#C2185B] font-bold block mb-0.5">Catatan / Rencana Donasi:</span>
                <p className="italic text-[11px] leading-relaxed">"{b.donationNotes}"</p>
              </div>
            )}

            {/* Contact Quick Link Buttons */}
            <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
              {b.whatsapp ? (
                <a
                  href={`https://wa.me/${String(b.whatsapp).replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-1.5 px-2 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <Phone className="w-3 h-3 text-emerald-600" />
                  <span>WA: {b.whatsapp}</span>
                </a>
              ) : (
                <span className="flex-1 py-1.5 px-2 rounded-lg bg-slate-50 text-slate-400 border border-slate-200/80 text-[11px] flex items-center justify-center gap-1">
                  <Phone className="w-3 h-3" />
                  <span>WA belum tersedia</span>
                </span>
              )}
              {b.email && (
                <a
                  href={`mailto:${b.email}`}
                  className="py-1.5 px-3 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors"
                >
                  <Mail className="w-3 h-3 text-slate-500" />
                  <span>Email</span>
                </a>
              )}
            </div>

            {/* Action Buttons Toolbar */}
            <div className="flex items-center gap-2 pt-1">
              {b.status === 'pending' && (
                <>
                  <button
                    onClick={() => onApprove(b.id)}
                    className="flex-1 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Setujui</span>
                  </button>
                  <button
                    onClick={() => onDecline(b)}
                    className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 active:scale-95 rounded-xl border border-red-200 transition-all flex items-center justify-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Tolak</span>
                  </button>
                </>
              )}
              {b.status === 'approved' && (
                <button
                  onClick={() => onComplete(b.id)}
                  className="flex-1 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl transition-all shadow-2xs flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Tandai Selesai Hadir</span>
                </button>
              )}
              <button
                onClick={() => onDetail(b)}
                className={`py-2 px-3 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all ${
                  b.status !== 'pending' && b.status !== 'approved' ? 'w-full' : ''
                }`}
              >
                Detail
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
