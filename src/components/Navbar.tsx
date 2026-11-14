import React from 'react';
import { ArrowLeft, Calendar, HelpCircle, MapPin } from 'lucide-react';
import { useI18n } from '../i18n/LanguageContext';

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
  onOpenLocation
}) => {
  const { language, setLanguage, t } = useI18n();

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Zone 1: Official Rumah Anak Surga Logo & Identity */}
          <button
            onClick={() => setActiveView('public')}
            className="flex items-center gap-1 text-left group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B60] shrink-0"
            title={t('navbar.homeTitle')}
          >
            <img
              src="/assets/aistudio/rumahanaksurga_09862866.jpg"
              alt={t('navbar.brandName')}
              className="w-15 h-15 object-contain rounded-xl bg-white group-hover:scale-105 transition-transform p-0.1"
            />
            <div>
              <span className="font-[family-name:var(--font-jakarta)] font-bold text-base text-slate-900 tracking-tight block leading-none">
                {t('navbar.brandName')}
              </span>
              <span className="text-xs text-[#C2185B] font-semibold block leading-tight mt-[.5]">
                {t('navbar.brandTagline')}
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
                <span>{t('navbar.visitSchedule')}</span>
              </button>
              <button
                onClick={onOpenGuidelines}
                className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <HelpCircle className="w-4 h-4" />
                <span>{t('navbar.rulesDonation')}</span>
              </button>
              <button
                onClick={onOpenLocation}
                className="hover:text-[#C2185B] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
              >
                <MapPin className="w-4 h-4" />
                <span>{t('navbar.location')}</span>
              </button>
            </nav>
          )}

          {/* Zone 3: Action Area */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeView === 'admin' ? (
              <button
                onClick={() => setActiveView('public')}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t('common.backHome')}</span>
              </button>
            ) : (
              <div
                className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 p-1 shadow-2xs"
                role="tablist"
                aria-label={t('common.language')}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={language === 'id'}
                  onClick={() => setLanguage('id')}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-150 ${
                    language === 'id'
                      ? 'bg-white text-[#C2185B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={language === 'en'}
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-all duration-150 ${
                    language === 'en'
                      ? 'bg-white text-[#C2185B] shadow-[inset_0_1px_2px_rgba(0,0,0,0.12)]'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  EN
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
