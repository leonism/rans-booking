import React, { useEffect, useState } from 'react';
import { BookOpen, Calendar, HelpCircle, LogOut, MapPin, Moon, RefreshCw, Sun, User } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useTheme } from '@/src/components/theme-provider';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tabs } from '@/src/components/ui/Tabs';

interface NavbarProps {
  activeView: 'public' | 'admin';
  setActiveView: (view: 'public' | 'admin') => void;
  onOpenGuidelines: () => void;
  onOpenLocation: () => void;
  /** Admin-only: reload data from the server (mobile only). */
  onRefresh?: () => Promise<void> | void;
  /** Admin-only: end the session. */
  onLogout?: () => void;
  isAuthenticated?: boolean;
  isLoading?: boolean;
  sessionUser?: { displayName?: string; email?: string; avatarUrl?: string; username?: string } | null;
}



export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  setActiveView,
  onOpenGuidelines,
  onOpenLocation,
  onRefresh,
  onLogout,
  isAuthenticated = false,
  isLoading = false,
  sessionUser = null,
}) => {
  const { language, setLanguage, t } = useI18n();
  const manualHref = language === 'id' ? 'https://rans-booking.pages.dev/docs/id/administrator/' : 'https://rans-booking.pages.dev/docs/administrator/';
  const { theme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const menuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [mobileMenuOpen]);


  const avatarInitial = ((sessionUser?.displayName || sessionUser?.username || sessionUser?.email || 'A').trim()[0] || 'A').toUpperCase();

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
    'inline-flex h-10 w-10 shrink-0 items-center justify-center gap-0 rounded-full bg-slate-100 text-slate-600 shadow-none md:rounded-xl',
    'transition-[color,background-color,transform] duration-150 hover:bg-slate-200 hover:text-slate-900 active:scale-95',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary',
    'md:w-auto md:justify-start md:gap-1.5 md:px-3 md:text-xs md:font-semibold',
  ].join(' ');

  const visibilityClass =
    activeView === 'admin'
      ? isAuthenticated
        ? 'block'
        : 'hidden'
      : '';

  return (
    <header
      className={
        activeView === 'admin'
          ? `relative z-40 bg-transparent md:sticky md:top-0 md:border-b md:border-slate-200/70 md:bg-white/96 md:shadow-navbar md:backdrop-blur-md dark:md:border-slate-800 dark:md:bg-slate-900/95 ${visibilityClass}`
          : `sticky top-0 z-40 border-b border-slate-200/70 bg-white/96 shadow-navbar backdrop-blur-md ${visibilityClass}`
      }
    >
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${activeView === 'admin' ? 'absolute inset-x-0 top-0 pt-4 md:static md:pt-0' : ''}`}>
        <div className={`flex gap-3 sm:gap-4 ${activeView === 'admin' ? 'items-start justify-end md:h-16 md:items-center md:justify-between' : 'h-14 items-center justify-between sm:h-16'}`}>
          {/* Zone 1: Official Rumah Anak Surga Logo & Identity (hidden on mobile admin) */}
          {isLoading ? (
            <div className={`${activeView === 'admin' ? 'hidden md:flex' : 'flex'} items-center gap-1.5 sm:gap-2 shrink-0 min-w-0`} aria-busy="true" aria-label={String(t('admin.a11y.adminNavLoading'))}>
              <Skeleton className="h-11 w-11 sm:h-12 sm:w-12 md:h-14 md:w-14 rounded-full" />
              <div className="min-w-0 space-y-0.5">
                <Skeleton className="h-3.5 w-28 sm:h-4 sm:w-36" />
                <Skeleton className="h-2.5 w-20 sm:h-3 sm:w-24" />
              </div>
            </div>
          ) : (
            <button
              onClick={() => setActiveView('public')}
              className={`${activeView === 'admin' ? 'hidden md:flex' : 'flex'} items-center gap-1.5 sm:gap-2 text-left group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary shrink-0 min-w-0`}
              title={t('navbar.homeTitle')}
            >
              <img
                src="/assets/img/rans-logo.png"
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

          {/* Zone 2: Navigation Links */}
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
                  <Skeleton className="hidden h-9 w-24 rounded-lg md:inline-flex" aria-label={String(t('admin.common.loading'))} />
                  <Skeleton className="hidden h-9 w-9 rounded-lg md:block md:w-24" aria-label={String(t('admin.common.loading'))} />
                </>
              ) : (
                <>



                  {onRefresh && (
                    <button
                      type="button"
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      title={String(t('admin.common.refresh'))}
                      aria-label={String(t('admin.common.refresh'))}
                      className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
                      <span>{String(t('admin.common.refresh'))}</span>
                    </button>
                  )}

                  {/* Account menu (desktop trigger + mobile avatar trigger) */}
                  <div className="relative" ref={menuRef}>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((v) => !v)}
                      aria-haspopup="menu"
                      aria-expanded={mobileMenuOpen}
                      aria-label={String(t('admin.nav.account'))}
                      title={String(t('admin.nav.account'))}
                      className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-slate-100"
                    >
                      {sessionUser?.avatarUrl ? (
                        <img src={sessionUser.avatarUrl} alt="" className="h-6 w-6 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-600" aria-hidden="true" />
                      ) : (
                        <User className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{String(t('admin.nav.account'))}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen((v) => !v)}
                      aria-haspopup="menu"
                      aria-expanded={mobileMenuOpen}
                      aria-label={sessionUser?.displayName || sessionUser?.email || 'User menu'}
                      className="inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border-2 border-brand-primary bg-white text-brand-dark ring-0 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary md:hidden dark:border-brand-primary dark:bg-slate-900 dark:text-rose-100 dark:hover:bg-slate-800"
                    >
                      {sessionUser?.avatarUrl ? (
                        <img src={sessionUser.avatarUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-xs font-semibold text-current">{avatarInitial}</span>
                      )}
                    </button>

                    <div
                      role="menu"
                      aria-hidden={!mobileMenuOpen}
                      inert={!mobileMenuOpen}
                      className={`absolute right-0 top-full z-50 mt-2 grid w-56 origin-top rounded-xl shadow-lg transition-[grid-template-rows,opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                        mobileMenuOpen
                          ? 'grid-rows-[1fr] translate-y-0 opacity-100'
                          : 'pointer-events-none grid-rows-[0fr] -translate-y-2 opacity-0'
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden rounded-xl">
                        <div className="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
                        <div className="px-2 py-2">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{sessionUser?.displayName || sessionUser?.username || 'Admin'}</p>
                          {sessionUser?.email && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{sessionUser.email}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMobileMenuOpen(false);
                              window.dispatchEvent(new CustomEvent('rans:open-admin-tab', { detail: 'profile' }));
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-rose-200"
                          >
                            <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{String(t('admin.nav.profile'))}</span>
                          </button>
                          <a
                            href={manualHref}
                            target="_blank"
                            rel="noreferrer"
                            role="menuitem"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-rose-200"
                          >
                            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{String(t('admin.nav.manual'))}</span>
                          </a>
                        </div>
                        <div className="my-1 h-px bg-slate-200 dark:bg-slate-700" />

                        <div className="px-2 py-2">
                          <p className="mb-2 text-[length:var(--text-11)] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{String(t('admin.profile.appearance'))}</p>
                          <Tabs
                            selectedKey={theme}
                            onSelectionChange={(key) => setTheme(key as 'light' | 'dark')}
                            followHover
                            idPrefix="menu-"
                            className="block w-full"
                          >
                            <Tabs.ListContainer className="w-full rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                              <Tabs.List
                                aria-label={String(t('admin.profile.appearance'))}
                                className="flex items-center gap-0 rounded-lg"
                                indicatorClassName="rounded-md bg-white shadow-sm dark:bg-slate-700"
                              >
                                <Tabs.Tab
                                  id="light"
                                  className={`inline-flex h-8 flex-1 items-center justify-center rounded-md ${theme === 'light' ? 'text-brand-dark dark:text-rose-200' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                                >
                                  <Sun className="h-4 w-4" aria-hidden="true" />
                                  <span className="sr-only">Light</span>
                                </Tabs.Tab>
                                <Tabs.Tab
                                  id="dark"
                                  className={`inline-flex h-8 flex-1 items-center justify-center rounded-md ${theme === 'dark' ? 'text-brand-dark dark:text-rose-200' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                                >
                                  <Moon className="h-4 w-4" aria-hidden="true" />
                                  <span className="sr-only">Dark</span>
                                </Tabs.Tab>
                              </Tabs.List>
                            </Tabs.ListContainer>
                          </Tabs>
                        </div>

                        <div className="px-2 py-2">
                          <p className="mb-2 text-[length:var(--text-11)] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{String(t('common.language'))}</p>
                          <Tabs
                            selectedKey={language}
                            onSelectionChange={(key) => setLanguage(key as 'id' | 'en')}
                            followHover
                            idPrefix="menu-"
                            className="block w-full"
                          >
                            <Tabs.ListContainer className="w-full rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
                              <Tabs.List
                                aria-label={String(t('common.language'))}
                                className="flex items-center gap-0 rounded-lg"
                                indicatorClassName="rounded-md bg-white shadow-sm dark:bg-slate-700"
                              >
                                <Tabs.Tab
                                  id="id"
                                  className={`inline-flex h-8 flex-1 items-center justify-center rounded-md text-xs font-semibold ${language === 'id' ? 'text-brand-dark dark:text-slate-100' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                                >
                                  ID
                                </Tabs.Tab>
                                <Tabs.Tab
                                  id="en"
                                  className={`inline-flex h-8 flex-1 items-center justify-center rounded-md text-xs font-semibold ${language === 'en' ? 'text-brand-dark dark:text-slate-100' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'}`}
                                >
                                  EN
                                </Tabs.Tab>
                              </Tabs.List>
                            </Tabs.ListContainer>
                          </Tabs>
                        </div>

                        {onLogout && (
                          <>
                            <div className="my-1 h-px bg-slate-200 dark:bg-slate-700" />
                            <button
                              type="button"
                              onClick={() => { setMobileMenuOpen(false); onLogout(); }}
                              className="flex w-full items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                              aria-label={String(t('admin.nav.logout'))}
                            >
                              <LogOut className="h-4 w-4" aria-hidden="true" />
                              <span>{String(t('admin.nav.logout'))}</span>
                            </button>
                          </>
                        )}
                        </div>
                      </div>
                    </div>
                  </div>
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
