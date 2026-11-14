import React from 'react';
import { HeartHandshake, MapPin, Phone } from 'lucide-react';

interface PublicInfoStripProps {
  location: string;
  contactPhone: string;
  whatsappNumber: string;
  onOpenLocation: () => void;
  onOpenGuidelines: () => void;
}

export const PublicInfoStrip: React.FC<PublicInfoStripProps> = ({
  location,
  contactPhone,
  whatsappNumber,
  onOpenLocation,
  onOpenGuidelines
}) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-12 mt-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <button
          type="button"
          onClick={onOpenLocation}
          className="group flex items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#D81B60]"
        >
          <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-[#C2185B]" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Lokasi
            </span>
            <span className="block text-xs text-slate-600 leading-relaxed mt-1">
              {location}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenGuidelines}
          className="group flex items-start gap-3 p-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#D81B60]"
        >
          <HeartHandshake className="w-4 h-4 mt-0.5 shrink-0 text-[#C2185B]" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Donasi
            </span>
            <span className="block text-xs text-slate-600 leading-relaxed mt-1">
              Popok size S/M, susu formula 0–6 bln, perlengkapan mandi balita.
            </span>
          </span>
        </button>

        <div className="flex items-start gap-3 p-4">
          <Phone className="w-4 h-4 mt-0.5 shrink-0 text-[#C2185B]" aria-hidden="true" />
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              WhatsApp Pengurus
            </span>
            {whatsappNumber ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="block text-xs font-mono font-semibold text-emerald-700 hover:underline mt-1"
              >
                {contactPhone}
              </a>
            ) : (
              <span className="block text-xs text-slate-500 mt-1">Belum diatur</span>
            )}
            <span className="block text-xs text-slate-500 leading-relaxed mt-0.5">
              Konfirmasi cepat jadwal mendesak
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
