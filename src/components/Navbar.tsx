import React, { useState } from 'react';
import { Calendar, HelpCircle, LogOut, MapPin, RefreshCw } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tabs } from '@/src/components/ui/Tabs';

interface NavbarProps {
  activeView: 'public' | 'admin';
  setActiveView: (view: 'public' | 'admin') => void;
  onOpenGuidelines: () => void;
  onOpenLocation: () => void;
  pendingCount?: number;
  /** Admin-only: reload data from the server (shown on desktop). */
  onRefresh?: () => Promise<void> | void;
  /** Admin-only: end the session. */
  onLogout?: () => void;
  isAuthenticated?: boolean;
  isLoading?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenGuidelines,
  onOpenLocation,
  onRefresh,
  onLogout,
  isAuthenticated = false,
  isLoading = false
}) => {
  const { language, setLanguage, t } = useI18n();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (!onRefresh || isRefreshing) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Refined admin action buttons: icon-only on mobile, text+icon on desktop
  const adminActionClasses = [
    'inline-flex h-10 w-10 shrink-0 items-center justify-center gap-0 rounded-xl bg-slate-100 text-slate-600 shadow-none',
    'transition-[color,background-color,transform] duration-150 hover:bg-slate-200 hover:text-slate-900 active:scale-95',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
    'md:w-auto md:justify-start md:gap-1.5 md:px-3 md:text-xs md:font-semibold',
  ].join(' ');

  const visibilityClass =
    activeView === 'admin'
      ? isAuthenticated
        ? 'hidden md:block'
        : 'hidden'
      : '';

  return (
    <header
      className={`sticky top-0 z-40 border-b border-slate-200/70 bg-white/96 shadow-navbar backdrop-blur-md ${visibilityClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 sm:gap-4 h-14 sm:h-16">
          {/* Zone 1: Official Rumah Anak Surga Logo & Identity */}
          {isLoading ? (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0" aria-busy="true" aria-label="Memuat navigasi">
              <Skeleton className="h-11 w-11 sm:h-12 sm:w-12 md:h-14 md:w-14 rounded-full" />
              <div className="min-w-0 space-y-0.5">
                <Skeleton className="h-3.5 w-28 sm:h-4 sm:w-36" />
                <Skeleton className="h-2.5 w-20 sm:h-3 sm:w-24" />
              </div>
            </div>
          ) : (
            <button
              onClick={() => setActiveView('public')}
              className="flex items-center gap-1.5 sm:gap-2 text-left group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary shrink-0 min-w-0"
              title={t('navbar.homeTitle')}
            >
              <img
                src="/assets/img/rumahanaksurga.png"
                alt={t('navbar.brandName')}
                className="h-[3.25rem] w-[3.25rem] sm:h-14 sm:w-14 md:h-16 md:w-16 object-contain rounded-lg sm:rounded-xl bg-transparent group-hover:scale-105 transition-transform p-0.5"
              />
              <div className="min-w-0">
                <span className="font-jakarta font-bold text-sm sm:text-base text-slate-900 tracking-tight block leading-tight truncate">
                  {t('navbar.brandName')}
                </span>
                <span className="text-2xs sm:text-xs text-brand-dark font-semibold block leading-tight mt-0 sm:mt-0 truncate">
                  {t('navbar.brandTagline')}
                </span>
              </div>
            </button>
          )}

          {/* Zone 2: Navigation Links (Only shown on public view, completely deleted on /buna/) */}
          {activeView === 'public' && (
            isLoading ? (
              <nav className="hidden md:flex items-center gap-6" aria-hidden="true">
                <Skeleton className="h-4 w-28 rounded" />
                <Skeleton className="h-4 w-32 rounded" />
                <Skeleton className="h-4 w-20 rounded" />
              </nav>
            ) : (
              <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
                <button
                  onClick={() => setActiveView('public')}
                  className="hover:text-brand-dark transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 text-brand-dark font-semibold"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{t('navbar.visitSchedule')}</span>
                </button>
                <button
                  onClick={onOpenGuidelines}
                  className="hover:text-brand-dark transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>{t('navbar.rulesDonation')}</span>
                </button>
                <button
                  onClick={onOpenLocation}
                  className="hover:text-brand-dark transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
                >
                  <MapPin className="w-4 h-4" />
                  <span>{t('navbar.location')}</span>
                </button>
              </nav>
            )
          )}

          {/* Zone 3: Action Area */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {activeView === 'admin' ? (
              isLoading ? (
                <>
                  <Skeleton className="hidden h-9 w-24 rounded-lg md:inline-flex" aria-label="Memuat aksi segarkan" />
                  <Skeleton className="h-9 w-9 rounded-lg md:w-24" aria-label="Memuat aksi keluar" />
                </>
              ) : (
                <>
                  {onRefresh && (
                    <button
                      type="button"
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      title="Muat ulang data dari server"
                      aria-label="Muat ulang data dari server"
                      className={`${adminActionClasses} hidden md:inline-flex disabled:opacity-60 disabled:active:scale-100`}
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span className="hidden md:inline">Segarkan</span>
                    </button>
                  )}
                  {onLogout && (
                    <button
                      type="button"
                      onClick={onLogout}
                      title="Keluar dari dashboard"
                      aria-label="Keluar dari dashboard"
                      className={adminActionClasses}
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden md:inline">Keluar</span>
                    </button>
                  )}
                </>
              )
            ) : isLoading ? (
              <Skeleton className="h-8 w-[84px] rounded-full" aria-label="Memuat pilihan bahasa" />
            ) : (
              <Tabs
                selectedKey={language}
                onSelectionChange={(key) => setLanguage(key as 'id' | 'en')}
                className="inline-flex"
              >
                <Tabs.ListContainer className="rounded-full bg-slate-100 border border-slate-200 p-1 shadow-2xs">
                  <Tabs.List
                    aria-label={t('common.language')}
                    className="flex items-center gap-0 rounded-full"
                    indicatorClassName="rounded-full bg-white shadow-tab-indicator"
                  >
                    <Tabs.Tab
                      id="id"
                      className={`inline-flex h-7 min-w-[2.75rem] items-center justify-center px-3 text-xs font-semibold leading-none rounded-full text-center transition-colors duration-150 ${
                        language === 'id' ? 'text-brand-dark' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      ID
                    </Tabs.Tab>
                    <Tabs.Tab
                      id="en"
                      className={`inline-flex h-7 min-w-[2.75rem] items-center justify-center px-3 text-xs font-semibold leading-none rounded-full text-center transition-colors duration-150 ${
                        language === 'en' ? 'text-brand-dark' : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      EN
                    </Tabs.Tab>
                  </Tabs.List>
                </Tabs.ListContainer>
              </Tabs>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
