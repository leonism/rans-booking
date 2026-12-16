import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarCheck,
  History,
  Home,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Shield,
  SlidersHorizontal,
  UserRound
} from 'lucide-react';
import type { AdminTabId } from '@/src/components/admin/types';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tabs } from '@/src/components/ui/Tabs';
import { useI18n } from '@/src/i18n/LanguageContext';

const MORE_PANEL_EXIT_MS = 180;

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface AdminTabsProps {
  activeTab: AdminTabId;
  bookingsCount: number;
  pendingCount: number;
  onSelect: (tab: AdminTabId) => void;
  /** Mobile-only docked create action; the desktop FAB lives in AdminDashboard. */
  onCreateBooking?: () => void;
  canCreateBooking?: boolean;
  onRefresh?: () => Promise<void> | void;
  onOpenSearch?: () => void;
  onLogout?: () => void;
  isLoading?: boolean;
  /** Tabs the current session is allowed to see. Defaults to all tabs. */
  allowedTabs?: AdminTabId[];
}

const TAB_DEFS: Array<{
  id: AdminTabId;
  labelKey: string;
  shortKey: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'bookings', labelKey: 'admin.nav.bookings', shortKey: 'admin.nav.bookingsShort', icon: Home },
  { id: 'calendar', labelKey: 'admin.nav.calendar', shortKey: 'admin.nav.calendarShort', icon: CalendarCheck },
  { id: 'reservation', labelKey: 'admin.nav.reservation', shortKey: 'admin.nav.reservationShort', icon: SlidersHorizontal },
  { id: 'notifications', labelKey: 'admin.nav.notifications', shortKey: 'admin.nav.notificationsShort', icon: Bell },
  { id: 'logs', labelKey: 'admin.nav.logs', shortKey: 'admin.nav.logsShort', icon: History },
  { id: 'access', labelKey: 'admin.nav.access', shortKey: 'admin.nav.accessShort', icon: Shield },
  { id: 'settings', labelKey: 'admin.nav.settings', shortKey: 'admin.nav.settingsShort', icon: Settings },
  { id: 'profile', labelKey: 'admin.nav.profile', shortKey: 'admin.nav.profileShort', icon: UserRound }
];

export const AdminTabs: React.FC<AdminTabsProps> = ({
  activeTab,
  bookingsCount,
  pendingCount,
  onSelect,
  onCreateBooking,
  canCreateBooking = true,
  onRefresh: _onRefresh,
  onOpenSearch,
  onLogout,
  isLoading = false,
  allowedTabs
}) => {
  const { t } = useI18n();
  const TABS = TAB_DEFS.map(tab => ({ ...tab, label: String(t(tab.labelKey)), shortLabel: String(t(tab.shortKey)) }));
  const MORE_TABS = TABS.filter(tab => tab.id !== 'bookings' && tab.id !== 'calendar');
  const [moreOpen, setMoreOpen] = useState(false);
  const [moreRendered, setMoreRendered] = useState(false);
  const [moreClosing, setMoreClosing] = useState(false);
  const [moreEntered, setMoreEntered] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const moreCloseTimerRef = useRef<number | null>(null);
  const moreOpenRef = useRef(moreOpen);
  const mobileNavRowRef = useRef<HTMLDivElement | null>(null);
  const mobileNavItemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [mobileHoverKey, setMobileHoverKey] = useState<string | null>(null);
  const [mobileIndicator, setMobileIndicator] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });
  const moreGridRef = useRef<HTMLDivElement | null>(null);
  const moreGridItemRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [moreGridHoverKey, setMoreGridHoverKey] = useState<string | null>(null);
  const [moreGridIndicator, setMoreGridIndicator] = useState({ left: 0, top: 0, width: 0, height: 0, ready: false });

  useEffect(() => {
    moreOpenRef.current = moreOpen;
  }, [moreOpen]);

  const mobileRowActiveKey = activeTab === 'bookings' || activeTab === 'calendar'
    ? activeTab
    : (moreOpen ? 'more' : null);
  const mobileIndicatorKey = mobileHoverKey ?? mobileRowActiveKey;

  useLayoutEffect(() => {
    const row = mobileNavRowRef.current;
    if (!row || !mobileIndicatorKey) {
      setMobileIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const el = mobileNavItemRefs.current.get(mobileIndicatorKey);
    if (!el) {
      setMobileIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const update = () => {
      const rowRect = row.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      // indicator targets the icon pill area (top part of button)
      const pillW = 44;
      const pillH = 32;
      const left = r.left - rowRect.left + (r.width - pillW) / 2;
      const top = r.top - rowRect.top + 8; // matches button py-1 + icon center
      setMobileIndicator({ left, top, width: pillW, height: pillH, ready: true });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(row);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [mobileIndicatorKey, moreRendered, moreOpen]);

  const moreGridActiveKey = activeTab !== 'bookings' && activeTab !== 'calendar' ? (activeTab as string) : null;
  const moreGridIndicatorKey = moreGridHoverKey ?? moreGridActiveKey;

  useLayoutEffect(() => {
    const row = moreGridRef.current;
    if (!row || !moreGridIndicatorKey || !moreRendered) {
      setMoreGridIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const el = moreGridItemRefs.current.get(moreGridIndicatorKey);
    if (!el) {
      setMoreGridIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const update = () => {
      const rowRect = row.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const pillW = 44;
      const pillH = 32;
      const left = r.left - rowRect.left + (r.width - pillW) / 2;
      const top = r.top - rowRect.top + 8;
      setMoreGridIndicator({ left, top, width: pillW, height: pillH, ready: true });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(row);
    ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [moreGridIndicatorKey, moreRendered, moreOpen, moreEntered]);

  useEffect(() => {
    return () => {
      if (moreCloseTimerRef.current) {
        window.clearTimeout(moreCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (moreOpen) {
      if (moreCloseTimerRef.current) {
        window.clearTimeout(moreCloseTimerRef.current);
        moreCloseTimerRef.current = null;
      }
      setMoreRendered(true);
      setMoreClosing(false);
      if (prefersReducedMotion()) {
        setMoreEntered(true);
        return;
      }
      setMoreEntered(false);
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setMoreEntered(true));
      });
      return () => window.cancelAnimationFrame(id);
    }

    if (!moreRendered || moreClosing) return;

    if (prefersReducedMotion()) {
      setMoreRendered(false);
      setMoreClosing(false);
      setMoreEntered(false);
      return;
    }

    setMoreClosing(true);
    setMoreEntered(false);
    moreCloseTimerRef.current = window.setTimeout(() => {
      if (moreOpenRef.current) return;
      setMoreRendered(false);
      setMoreClosing(false);
      setMoreEntered(false);
      moreCloseTimerRef.current = null;
    }, MORE_PANEL_EXIT_MS);
  }, [moreOpen, moreRendered, moreClosing]);

  useEffect(() => {
    if (!moreOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [moreOpen]);



  const visibleTabs = allowedTabs ? TABS.filter((tab) => allowedTabs.includes(tab.id)) : TABS;
  const moreTabs = visibleTabs.filter(
    (tab) => tab.id !== 'bookings' && tab.id !== 'calendar' && tab.id !== 'profile' && tab.id !== 'notifications'
  );
  const settingsIdx = moreTabs.findIndex((tab) => tab.id === 'settings');
  const profileTab = visibleTabs.find((tab) => tab.id === 'profile');
  if (profileTab) {
    const insertAt = settingsIdx >= 0 ? settingsIdx + 1 : moreTabs.length;
    moreTabs.splice(insertAt, 0, profileTab);
  }

  const mobileNavItemBase = [
    'relative flex min-h-[54px] min-w-0 flex-1 select-none flex-col items-center justify-center gap-0.5 rounded-xl px-0 py-1',
    'text-[length:var(--text-10)] font-medium leading-tight tracking-tight transition-colors duration-150',
    'min-[360px]:text-[length:var(--text-11)] min-[360px]:tracking-normal',
    'focus-visible:outline-2 focus-visible:outline-offset-[var(--outline-offset-tight)] focus-visible:outline-brand-primary',
  ].join(' ');
  const mobileIconWrap = (active: boolean, showBg = true) =>
    `relative z-10 inline-flex h-8 w-11 items-center justify-center rounded-full transition-colors duration-150 motion-reduce:transition-none ${
      active ? `text-brand-dark dark:text-rose-100 ${showBg ? 'bg-brand-light/80 dark:bg-rose-500/15 dark:ring-1 dark:ring-rose-400/20' : ''}` : ''
    }`;

  const moreActive = moreOpen || moreTabs.some((t) => t.id === activeTab);
  const mobileActiveKey = mobileHoverKey ?? (activeTab === 'bookings' || activeTab === 'calendar' ? activeTab : moreActive ? 'more' : null);

  useLayoutEffect(() => {
    const row = mobileNavRowRef.current;
    if (!row || !mobileActiveKey) {
      setMobileIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const btn = mobileNavItemRefs.current.get(mobileActiveKey);
    const icon = btn?.querySelector<HTMLElement>('[data-mobile-nav-icon]');
    if (!btn || !icon) {
      setMobileIndicator((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const update = () => {
      const rowRect = row.getBoundingClientRect();
      const iconRect = icon.getBoundingClientRect();
      setMobileIndicator({
        left: iconRect.left - rowRect.left,
        top: iconRect.top - rowRect.top,
        width: iconRect.width,
        height: iconRect.height,
        ready: true
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(row);
    ro.observe(icon);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [mobileActiveKey, moreRendered, activeTab, moreOpen]);



  return (
    <>
      {/* Desktop: top tab strip */}
      <div className="mb-4 hidden md:block sm:mb-5">
        {isLoading ? (
          <div className="overflow-x-auto scrollbar-none border-b border-slate-200/70 pb-2.5 pt-0.5" aria-busy="true" aria-label={String(t('admin.a11y.adminNavLoading'))}>
            <div className="flex min-w-max flex-nowrap items-center gap-2">
              {TABS.map(tab => (
                <Skeleton key={tab.id} className="h-10 w-40 rounded-xl" />
              ))}
            </div>
          </div>
        ) : (
          <Tabs selectedKey={activeTab} onSelectionChange={(key) => onSelect(key as AdminTabId)} followHover>
            <Tabs.ListContainer className="overflow-x-auto scrollbar-none border-b border-slate-200/70 pb-0 dark:border-slate-700/80">
              <Tabs.List
                aria-label={String(t('admin.a11y.adminNav'))}
                className="flex min-w-max flex-nowrap items-end gap-1"
                indicatorClassName="rounded-t-xl rounded-b-none bg-brand-light/70 dark:bg-rose-500/15 dark:ring-1 dark:ring-rose-400/20"
              >
                {visibleTabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <Tabs.Tab
                      key={tab.id}
                      id={tab.id}
                      className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-t-xl rounded-b-none px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[var(--outline-offset-tight)] focus-visible:outline-brand-primary ${
                        isActive
                          ? 'text-brand-dark dark:text-rose-100!'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400! dark:hover:bg-slate-800/70 dark:hover:text-slate-100!'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{tab.label}</span>
                      {tab.id === 'bookings' && pendingCount > 0 && (
                        <span className="relative -translate-y-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[length:var(--text-10)] font-bold leading-none text-white tabular-nums shadow-sm">
                          {pendingCount}
                        </span>
                      )}
                      {tab.id === 'bookings' && pendingCount === 0 && (
                        <span
                          className={`relative -translate-y-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[length:var(--text-10)] font-bold leading-none tabular-nums shadow-sm ${
                            isActive ? 'bg-white/80 text-brand-dark dark:bg-rose-400/20 dark:text-rose-100' : 'bg-brand-primary text-white'
                          }`}
                        >
                          {bookingsCount}
                        </span>
                      )}
                    </Tabs.Tab>
                  );
                })}
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
        )}
      </div>

      {/* Mobile: bottom navigation bar */}
      <nav
        ref={navRef}
        aria-label={String(t('admin.a11y.adminNav'))}
        className="fixed inset-x-3 bottom-[calc(15px+env(safe-area-inset-bottom))] z-40 rounded-3xl border border-slate-200/60 bg-white/75 shadow-bottom-nav backdrop-blur-lg dark:border-slate-700/70 dark:bg-slate-900/92 dark:shadow-[0_8px_32px_-8px_rgba(0,0,0,0.55)] md:hidden"
      >
        {isLoading ? (
          <div
            className="mx-auto flex max-w-lg items-center px-1 pt-1 pb-1"
            aria-busy="true"
            aria-label={String(t('admin.a11y.adminNavLoading'))}
          >
            <div className="grid min-w-0 flex-1 grid-cols-5 gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex min-h-[54px] flex-col items-center justify-center gap-1 px-1 py-1">
                  <Skeleton className="h-8 w-11 rounded-full" />
                  <Skeleton className="h-2.5 w-9 rounded" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-lg flex-col px-1 pt-1 pb-1">
            {moreRendered && (
              <div
                className={`grid transition-[grid-template-rows,opacity,transform] duration-[180ms] ease-out motion-reduce:transition-none ${
                  moreEntered && !moreClosing ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'
                } ${moreClosing ? 'pointer-events-none' : ''}`}
                style={{ gridTemplateRows: moreEntered && !moreClosing ? '1fr' : '0fr' }}
                aria-hidden={!moreOpen || moreClosing}
              >
                <div className="overflow-hidden">
                  <div ref={moreGridRef} className="relative mb-1 grid grid-cols-5 items-stretch gap-0.5 border-b border-slate-100 pb-2 pt-1 dark:border-slate-700/70" onPointerLeave={() => setMoreGridHoverKey(null)}>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute z-0 rounded-full bg-brand-light/80 ring-1 ring-rose-400/20 transition-[left,top,width,height,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none dark:bg-rose-500/15 dark:ring-rose-400/20"
                      style={{ left: moreGridIndicator.left, top: moreGridIndicator.top, width: moreGridIndicator.width, height: moreGridIndicator.height, opacity: moreGridIndicator.ready ? 1 : 0 }}
                    />
                    {moreTabs.map(tab => {
                      const Icon = tab.icon;
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          ref={(el) => { if (el) moreGridItemRefs.current.set(tab.id, el); else moreGridItemRefs.current.delete(tab.id); }}
                          type="button"
                          tabIndex={moreOpen && !moreClosing ? 0 : -1}
                          onClick={() => {
                            onSelect(tab.id);
                            setMoreOpen(false);
                          }}
                          onPointerEnter={() => setMoreGridHoverKey(tab.id)}
                          aria-current={isActive ? 'page' : undefined}
                          className={`${mobileNavItemBase} ${isActive ? 'text-brand-dark dark:text-rose-200' : 'text-slate-500 active:text-slate-700 dark:text-slate-400 dark:active:text-slate-200'}`}
                        >
                          <span data-mobile-nav-icon className={mobileIconWrap(isActive, false)}>
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span className="max-w-full truncate px-0">{tab.shortLabel}</span>
                        </button>
                      );
                    })}
                    {null}
                  </div>
                </div>
              </div>
            )}

            <div ref={mobileNavRowRef} className="relative flex items-stretch gap-0.5" onPointerLeave={() => setMobileHoverKey(null)}>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-0 rounded-full bg-brand-light/80 ring-1 ring-rose-400/20 transition-[left,top,width,height,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none dark:bg-rose-500/15 dark:ring-rose-400/20"
                style={{
                  left: mobileIndicator.left,
                  top: mobileIndicator.top,
                  width: mobileIndicator.width,
                  height: mobileIndicator.height,
                  opacity: mobileIndicator.ready ? 1 : 0
                }}
              />
              {visibleTabs.filter(tab => tab.id === 'bookings' || tab.id === 'calendar').map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const showBadge = tab.id === 'bookings' && pendingCount > 0;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => { if (el) mobileNavItemRefs.current.set(tab.id, el); else mobileNavItemRefs.current.delete(tab.id); }}
                    type="button"
                    onClick={() => {
                      onSelect(tab.id);
                      setMoreOpen(false);
                    }}
                    onPointerEnter={() => setMobileHoverKey(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`${mobileNavItemBase} ${isActive ? 'text-brand-dark dark:text-rose-200' : 'text-slate-500 active:text-slate-700 dark:text-slate-400 dark:active:text-slate-200'}`}
                  >
                    <span data-mobile-nav-icon className={mobileIconWrap(isActive, false)}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {showBadge && (
                        <span className="absolute -right-1 -top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[length:var(--text-10)] font-semibold leading-none text-white tabular-nums">
                          {pendingCount > 99 ? '99+' : pendingCount}
                        </span>
                      )}
                    </span>
                    <span className="max-w-full truncate px-0">{tab.shortLabel}</span>
                  </button>
                );
              })}

              <div className="flex min-h-[54px] min-w-0 flex-1 items-center justify-center">
                {onCreateBooking || !canCreateBooking ? (
                  <button
                    type="button"
                    disabled={!canCreateBooking}
                    onClick={() => {
                      if (!canCreateBooking || !onCreateBooking) return;
                      onCreateBooking();
                    }}
                    aria-label={canCreateBooking ? 'Tambah reservasi manual' : 'Tambah reservasi manual (tidak tersedia untuk peran Anda)'}
                    aria-keyshortcuts={canCreateBooking ? 'N' : undefined}
                    title={canCreateBooking ? 'Tambah reservasi manual (N)' : 'Anda tidak memiliki izin membuat reservasi'}
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-full ring-1 motion-reduce:transition-none ${
                      canCreateBooking
                        ? [
                            'bg-brand-primary text-white shadow-fab-dock ring-white/25',
                            'transition-[transform,background-color,box-shadow] duration-150 hover:bg-brand-dark active:scale-95',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary motion-reduce:active:scale-100',
                          ].join(' ')
                        : 'cursor-not-allowed bg-slate-200 text-slate-400 shadow-none ring-slate-300/60'
                    }`}
                  >
                    <Plus className="h-6 w-6" aria-hidden="true" />
                  </button>
                ) : (
                  <span className="h-12 w-12" aria-hidden="true" />
                )}
              </div>

              <button
                ref={(el) => { if (el) mobileNavItemRefs.current.set('search', el); else mobileNavItemRefs.current.delete('search'); }}
                type="button"
                onClick={() => {
                  onOpenSearch?.();
                }}
                onMouseEnter={() => setMobileHoverKey('search')}
                onMouseLeave={() => setMobileHoverKey(null)}
                aria-label={String(t('admin.nav.search'))}
                title={String(t('admin.nav.search'))}
                className={`${mobileNavItemBase} text-slate-500 active:text-slate-700 dark:text-slate-400 dark:active:text-slate-200`}
              >
                <span data-mobile-nav-icon className={mobileIconWrap(false, false)}>
                  <Search className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate px-0">{String(t('admin.nav.search'))}</span>
              </button>

              <button
                ref={(el) => { if (el) mobileNavItemRefs.current.set('more', el); else mobileNavItemRefs.current.delete('more'); }}
                type="button"
                onClick={() => setMoreOpen(value => !value)}
                onMouseEnter={() => setMobileHoverKey('more')}
                onMouseLeave={() => setMobileHoverKey(null)}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                aria-label={String(t('admin.a11y.moreMenu'))}
                title={String(t('admin.a11y.moreMenu'))}
                className={`${mobileNavItemBase} ${moreOpen ? 'text-brand-dark dark:text-rose-200' : 'text-slate-500 active:text-slate-700 dark:text-slate-400 dark:active:text-slate-200'}`}
              >
                <span data-mobile-nav-icon className={mobileIconWrap(moreOpen, false)}>
                  <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate px-0">{String(t('admin.nav.more'))}</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </>
  );
};
