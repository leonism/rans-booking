import React from 'react';
import { LayoutDashboard } from 'lucide-react';
import type { DataMode } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { useNetworkHealth, type NetworkHealth } from '@/src/hooks/useNetworkHealth';
import { useI18n } from '@/src/i18n/LanguageContext';

interface AdminHeaderProps {
  contactEmail: string;
  loggedInEmail?: string;
  loggedInName?: string;
  loggedInRole?: string;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  isLoading?: boolean;
  syncError?: string;
  mobileTitle?: string;
  mobileSubtitle?: string;
  mobileIcon?: React.ReactNode;
}

const NETWORK_HEALTH_CLASS: Record<NetworkHealth, { outer: string; inner: string; label: string }> = {
  good: {
    outer: 'bg-emerald-500/30',
    inner: 'bg-emerald-500',
    label: 'admin.a11y.netGood'
  },
  warning: {
    outer: 'bg-amber-500/30',
    inner: 'bg-amber-500',
    label: 'admin.a11y.netWarning'
  },
  bad: {
    outer: 'bg-red-500/30',
    inner: 'bg-red-500',
    label: 'admin.a11y.netBad'
  }
};

/**
 * Dashboard masthead. Session actions live in the sticky navbar.
 */
export const AdminHeader: React.FC<AdminHeaderProps> = ({
  contactEmail,
  loggedInEmail,
  loggedInName,
  loggedInRole,
  dataMode = null,
  lastSyncedAt = null,
  isLoading = false,
  syncError,
  mobileTitle,
  mobileSubtitle,
  mobileIcon
}) => {
  const { t } = useI18n();
  const syncedLabel = lastSyncedAt
    ? new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short'
      }).format(new Date(lastSyncedAt)).replace(/(\d{1,2})\.(\d{2})$/, '$1:$2')
    : null;

  const networkHealth = useNetworkHealth();

  return (
    <div className="flex flex-col gap-2 pb-0.5 sm:pb-1 md:flex-row md:items-start md:justify-between md:gap-6">
      <div className="min-w-0">
        {isLoading ? (
          <div className="space-y-2" aria-busy="true" aria-label={String(t('admin.a11y.loadingHeader'))}>
            <Skeleton className="h-6 w-44 sm:h-7 sm:w-52" />
            <Skeleton className="hidden h-4 w-80 max-w-full md:block" />
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Skeleton className="h-6 w-44 rounded-full" />
              <Skeleton className="h-4 w-32 rounded" />
            </div>
          </div>
        ) : (
          <>
            <h1 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
              {mobileTitle ? (
                <>
                  <span className="md:hidden inline-flex items-center gap-2">
                    {mobileIcon ?? <LayoutDashboard className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />}
                    <span>{mobileTitle}</span>
                  </span>
                  <span className="hidden md:inline-flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5 shrink-0 text-brand-dark md:h-[1.2rem] md:w-[1.2rem]" aria-hidden="true" />
                    <span>{String(t('admin.header.title'))}</span>
                  </span>
                </>
              ) : (
                <>
                  <LayoutDashboard className="h-5 w-5 shrink-0 text-brand-dark md:h-[1.2rem] md:w-[1.2rem]" aria-hidden="true" />
                  <span>{String(t('admin.header.title'))}</span>
                </>
              )}
            </h1>
            {mobileSubtitle ? (
              <>
                <p className="mt-1.5 max-w-xl text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)] md:hidden">
                  {mobileSubtitle}
                </p>
                <p className="mt-1.5 hidden max-w-xl text-sm leading-snug text-slate-500 md:block">
                  {String(t('admin.header.subtitle'))}
                </p>
              </>
            ) : (
              <p className="mt-1.5 hidden max-w-xl text-sm leading-snug text-slate-500 md:block">
                {String(t('admin.header.subtitle'))}
              </p>
            )}
            {(dataMode || syncedLabel) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[length:var(--text-11)] leading-snug text-slate-500 sm:text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 font-medium text-slate-700 ring-1 ring-slate-200/80 shadow-sm">
                  <span
                    className="relative flex h-2 w-2 shrink-0"
                    role="img"
                    aria-label={String(t(NETWORK_HEALTH_CLASS[networkHealth].label))}
                    title={String(t(NETWORK_HEALTH_CLASS[networkHealth].label))}
                  >
                    <span className={`absolute inline-flex h-full w-full rounded-full ${NETWORK_HEALTH_CLASS[networkHealth].outer}`} />
                    <span className={`relative inline-flex h-2 w-2 rounded-full ${NETWORK_HEALTH_CLASS[networkHealth].inner}`} />
                  </span>
                  {syncedLabel ? `${String(t('admin.header.synced'))} ${syncedLabel}` : `${String(t('admin.header.synced'))} -`}
                </span>
              </div>
            )}
          </>
        )}
      </div>

      <div className="hidden shrink-0 rounded-2xl bg-white/70 px-4 py-2.5 text-right ring-1 ring-slate-200/70 md:block">
        {isLoading ? (
          <div className="space-y-1.5" aria-hidden="true">
            <Skeleton className="ml-auto h-3 w-28" />
            <Skeleton className="ml-auto h-4 w-40" />
          </div>
        ) : (
          <>
            <span className="block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{String(t('admin.header.onDuty'))}</span>
            <span className="mt-0.5 block max-w-[16rem] truncate text-sm font-semibold text-slate-800">
              {loggedInName || loggedInEmail || contactEmail}
              {loggedInRole ? <span className="font-medium text-slate-500"> - {loggedInRole}</span> : null}
            </span>
            {loggedInName && loggedInEmail ? (
              <span className="block max-w-[16rem] truncate text-[length:var(--text-11)] text-slate-500">{loggedInEmail}</span>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};
