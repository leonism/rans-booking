import React from 'react';
import { Heart, Calendar, ShieldCheck, HelpCircle, MapPin, UserCheck } from 'lucide-react';

interface NavbarProps {
  activeView: 'public' | 'admin';
  setActiveView: (view: 'public' | 'admin') => void;
  onOpenGuidelines: () => void;
  onOpenLocation: () => void;
  pendingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenGuidelines,
  onOpenLocation,
  pendingCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          {/* Zone 1: Single text wordmark with warm identity mark */}
          <button
            onClick={() => setActiveView('public')}
            className="flex items-center gap-2.5 text-left group focus:outline-none shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#C2185B] to-[#E91E63] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <span className="text-base font-bold text-slate-900 tracking-tight block leading-tight">
                Rumah Anak Surga
              </span>
              <span className="text-xs text-[#C2185B] font-medium block leading-tight">
                Semarang · Panti Bayi & Balita
              </span>
            </div>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              onClick={() => setActiveView('public')}
              className={`hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                activeView === 'public' ? 'text-[#C2185B] font-semibold' : ''
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Jadwal Kunjungan</span>
            </button>
            <button
              onClick={onOpenGuidelines}
              className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Etika & Kebutuhan Donasi</span>
            </button>
            <button
              onClick={onOpenLocation}
              className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4" />
              <span>Lokasi Genuk</span>
            </button>
          </nav>

          {/* Zone 3: Primary Action / Mode Switch */}
          <div className="flex items-center gap-3 shrink-0">
            {activeView === 'public' ? (
              <button
                onClick={() => setActiveView('admin')}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 border border-slate-200"
              >
                <ShieldCheck className="w-4 h-4 text-slate-600" />
                <span>Portal Pengurus</span>
                {pendingCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 bg-[#D81B60] text-white rounded-full text-[10px] font-bold">
                    {pendingCount}
                  </span>
                )}
              </button>
            ) : (
              <button
                onClick={() => setActiveView('public')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-sm"
              >
                <UserCheck className="w-4 h-4" />
                <span>Lihat Form Publik</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
