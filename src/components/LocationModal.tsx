import React from 'react';
import { X, MapPin, Phone, Mail, Navigation, ExternalLink } from 'lucide-react';
import { useAnimatedDialog } from '../hooks/useAnimatedDialog';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({ isOpen, onClose }) => {
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(isOpen, onClose);

  if (!mounted) return null;

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="location-modal-title"
        tabIndex={-1}
        className={`bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 relative outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <button
          onClick={requestClose}
          aria-label="Tutup lokasi dan kontak"
          className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 id="location-modal-title" className="text-lg font-bold text-slate-900">Lokasi & Kontak Resmi</h3>
            <p className="text-xs text-slate-500">Rumah Anak Surga (RAnS) Semarang</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-700">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#D81B60] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-xs text-slate-900 block">Alamat Panti</span>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kecamatan Genuk, Kota Semarang, Jawa Tengah 50115
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/60">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="font-semibold text-xs text-slate-900 block">WhatsApp Kunjungan & Donasi</span>
                <a
                  href="https://wa.me/6281226057151"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-emerald-700 hover:underline font-mono inline-flex items-center gap-1"
                >
                  0812-2605-7151 <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/60">
              <Mail className="w-4 h-4 text-sky-600 shrink-0" />
              <div>
                <span className="font-semibold text-xs text-slate-900 block">Email Yayasan</span>
                <a
                  href="mailto:rans@rumahanaksurga.com"
                  className="text-xs text-sky-700 hover:underline font-mono"
                >
                  rans@rumahanaksurga.com
                </a>
              </div>
            </div>
          </div>

          <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl text-xs text-slate-600">
            <span className="font-semibold text-[#C2185B] block mb-1">Petunjuk Menuju Lokasi:</span>
            <p>
              Lokasi mudah dijangkau dari arah Jl. Wolter Monginsidi / Jl. Majapahit Semarang. Terdapat plang penunjuk arah resmi "Rumah Anak Surga". Parkir roda 2 dan roda 4 tersedia di area yayasan.
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <a
            href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan"
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors inline-flex items-center gap-1.5 border border-slate-200"
          >
            <Navigation className="w-4 h-4 text-[#D81B60]" />
            Buka di Google Maps
          </a>
          <button
            onClick={requestClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-[color,background-color,transform] duration-150 active:scale-[0.98]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
