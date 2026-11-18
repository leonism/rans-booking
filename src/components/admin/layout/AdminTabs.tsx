import React from 'react';
import {
  Calendar as CalendarIcon,
  CalendarCheck,
  Database,
  Mail,
  Plus,
  Settings
} from 'lucide-react';
import type { AdminTabId } from '../types';
import { Skeleton } from '../../ui/skeleton';
import { Tabs } from '../../ui/Tabs';

interface AdminTabsProps {
  activeTab: AdminTabId;
  bookingsCount: number;
  pendingCount: number;
  onSelect: (tab: AdminTabId) => void;
  /** Mobile-only docked create action; the desktop FAB lives in AdminDashboard. */
  onCreateBooking?: () => void;
  isLoading?: boolean;
}

const TABS: Array<{
  id: AdminTabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'bookings', label: 'Daftar Reservasi', shortLabel: 'Reservasi', icon: CalendarIcon },
  { id: 'calendar', label: 'Kalender & Kepadatan', shortLabel: 'Kalender', icon: CalendarCheck },
  { id: 'emails', label: 'Template Email Notifikasi', shortLabel: 'Email', icon: Mail },
  { id: 'config', label: 'Konfigurasi Sistem', shortLabel: 'Config', icon: Settings },
  { id: 'sheets', label: 'Google Sheets & Script', shortLabel: 'Sheets', icon: Database }
];

export const AdminTabs: React.FC<AdminTabsProps> = ({
  activeTab,
  bookingsCount,
  pendingCount,
  onSelect,
  onCreateBooking,
  isLoading = false
}) => {
  return (
    <>
      {/* Desktop: top tab strip */}
      <div className="mb-4 hidden md:block sm:mb-5">
        {isLoading ? (
          <div className="overflow-x-auto scrollbar-none border-b border-slate-200/70 pb-2.5 pt-0.5" aria-busy="true" aria-label="Memuat navigasi admin">
            <div className="flex min-w-max flex-nowrap items-center gap-2">
              {TABS.map(tab => (
                <Skeleton key={tab.id} className="h-10 w-40 rounded-xl" />
              ))}
            </div>
          </div>
        ) : (
          <Tabs selectedKey={activeTab} onSelectionChange={(key) => onSelect(key as AdminTabId)}>
            <Tabs.ListContainer className="overflow-x-auto scrollbar-none border-b border-slate-200/70 pb-0.5">
              <Tabs.List
                aria-label="Navigasi admin"
                className="flex min-w-max flex-nowrap items-center gap-0.5"
                indicatorClassName="rounded-xl bg-brand-light/70"
              >
                {TABS.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <Tabs.Tab
                      key={tab.id}
                      id={tab.id}
                      className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[var(--outline-offset-tight)] focus-visible:outline-brand-primary ${
                        isActive
                          ? 'text-brand-dark'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{tab.label}</span>
                      {tab.id === 'bookings' && pendingCount > 0 && (
                        <span className="min-w-[1.25rem] rounded-full bg-brand-primary px-1.5 py-0.5 text-center text-[11px] font-semibold leading-none text-white tabular-nums shadow-sm">
                          {pendingCount}
                        </span>
                      )}
                      {tab.id === 'bookings' && pendingCount === 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium tabular-nums ${
                            isActive ? 'bg-white/80 text-brand-dark' : 'bg-slate-100 text-slate-600'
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
        aria-label="Navigasi admin"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 shadow-[0_-4px_16px_-10px_rgba(15,23,42,0.18)] backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {isLoading ? (
          <div
            className="mx-auto flex max-w-lg items-center gap-1 px-1 pt-1 pb-1"
            aria-busy="true"
            aria-label="Memuat navigasi admin"
          >
            <div className="grid min-w-0 flex-1 grid-cols-5">
              {TABS.map(tab => (
                <div key={tab.id} className="flex min-h-[54px] flex-col items-center justify-center gap-1 px-1 py-1">
                  <Skeleton className="h-8 w-11 rounded-full" />
                  <Skeleton className="h-2.5 w-9 rounded" />
                </div>
              ))}
            </div>
            <Skeleton className="mr-0.5 h-12 w-12 shrink-0 rounded-full min-[360px]:h-14 min-[360px]:w-14" />
          </div>
        ) : (
          <div className="mx-auto flex max-w-lg items-center gap-1 px-1 pt-1 pb-1">
            <div className="grid min-w-0 flex-1 grid-cols-5">
              {TABS.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                const showBadge = tab.id === 'bookings' && pendingCount > 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelect(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex min-h-[54px] select-none flex-col items-center justify-center gap-0.5 rounded-xl px-0 py-1 text-[10px] font-medium leading-tight tracking-tight transition-colors duration-150 min-[360px]:text-[11px] min-[360px]:tracking-normal focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-primary ${
                      isActive ? 'text-brand-dark' : 'text-slate-500 active:text-slate-700'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-2 top-0 h-0.5 rounded-full bg-brand-primary transition-opacity duration-150 motion-reduce:transition-none ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <span
                      className={`relative inline-flex h-8 w-11 items-center justify-center rounded-full transition-colors duration-150 motion-reduce:transition-none ${
                        isActive ? 'bg-brand-light/80' : ''
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {showBadge && (
                        <span className="absolute -right-1 -top-0.5 min-w-[16px] rounded-full bg-brand-primary px-1 py-px text-center text-[10px] font-semibold leading-none text-white tabular-nums">
                          {pendingCount > 99 ? '99+' : pendingCount}
                        </span>
                      )}
                    </span>
                    <span className="max-w-full truncate px-0">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {onCreateBooking && (
              <button
                type="button"
                onClick={onCreateBooking}
                aria-label="Tambah reservasi manual"
                title="Tambah reservasi manual"
                className="mr-0.5 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white shadow-[0_6px_18px_-6px_rgba(189,66,141,0.65)] ring-1 ring-white/25 transition-[transform,background-color,box-shadow] duration-150 hover:bg-brand-dark active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary motion-reduce:transition-none motion-reduce:active:scale-100 min-[360px]:h-14 min-[360px]:w-14"
              >
                <Plus className="h-5 w-5 min-[360px]:h-6 min-[360px]:w-6" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </nav>
    </>
  );
};
