import React from 'react';
import { Calendar, HelpCircle, MapPin, Phone, ShieldCheck, ArrowLeft } from 'lucide-react';

interface NavbarProps {
  activeView: 'public' | 'admin';
  setActiveView: (view: 'public' | 'admin') => void;
  onOpenGuidelines: () => void;
  onOpenLocation: () => void;
  pendingCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenGuidelines,
  onOpenLocation,
  pendingCount = 0
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Zone 1: Official Rumah Anak Surga Logo & Identity */}
          <button
            onClick={() => setActiveView('public')}
            className="flex items-center gap-3 text-left group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B60] shrink-0"
            title="Beranda Rumah Anak Surga"
          >
            <img
              src="/assets/aistudio/rumahanaksurga_09862866.jpg"
              alt="Rumah Anak Surga Semarang"
              className="w-10 h-10 object-contain rounded-xl border border-slate-100 bg-white shadow-2xs group-hover:scale-105 transition-transform p-0.5"
            />
            <div>
              <span className="font-[family-name:var(--font-jakarta)] font-bold text-base text-slate-900 tracking-tight block leading-none">
                Rumah Anak Surga
              </span>
              <span className="text-xs text-[#C2185B] font-semibold block leading-tight mt-1">
                Panti Bayi & Balita
              </span>
            </div>
          </button>

          {/* Zone 2: Navigation Links (Only shown on public view, completely deleted on /buna/) */}
          {activeView === 'public' && (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
              <button
                onClick={() => setActiveView('public')}
                className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 text-[#C2185B] font-semibold"
              >
                <Calendar className="w-4 h-4" />
                <span>Jadwal Kunjungan</span>
              </button>
              <button
                onClick={onOpenGuidelines}
                className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" />
                <span>Aturan & Donasi</span>
              </button>
              <button
                onClick={onOpenLocation}
                className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <MapPin className="w-4 h-4" />
                <span>Lokasi RAnS</span>
              </button>
            </nav>
          )}

          {/* Zone 3: Action Area (Secret Admin Portal: No admin button on public view) */}
          <div className="flex items-center gap-3 shrink-0">
            {activeView === 'public' ? (
              <a
                href="https://wa.me/6281226057151"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-2xs"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">WhatsApp Pengurus</span>
                <span className="sm:hidden">WhatsApp</span>
              </a>
            ) : (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C2185B]" />
                  <span>Portal Pengurus (/buna)</span>
                  {pendingCount > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 bg-[#D81B60] text-white rounded-full text-xs font-bold">
                      {pendingCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setActiveView('public')}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Kembali ke Beranda</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
