import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AdminDashboardProps, AdminTabId } from '@/src/components/admin/types';
import { Database, History, Mail, Settings, Shield, X } from 'lucide-react';
import { AdminLoginScreen } from '@/src/components/admin/auth/AdminLoginScreen';
import { AdminHeader } from '@/src/components/admin/layout/AdminHeader';
import { SyncErrorBanner } from '@/src/components/admin/layout/SyncErrorBanner';
import { AdminTabs } from '@/src/components/admin/layout/AdminTabs';
import { AdminFab } from '@/src/components/admin/dashboard/AdminFab';
import { AdminToast } from '@/src/components/admin/dashboard/AdminToast';
import { KpiCards } from '@/src/components/admin/dashboard/KpiCards';
import { useAdminDashboardState } from '@/src/components/admin/dashboard/useAdminDashboardState';
import { useAdminKpis } from '@/src/components/admin/dashboard/useAdminKpis';
import { ADMIN_SHORTCUTS, useAdminKeyboardShortcuts } from '@/src/components/admin/hooks/useAdminKeyboardShortcuts';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';
import { BookingsTab } from '@/src/components/admin/bookings/BookingsTab';
import { CreateBookingModal } from '@/src/components/admin/bookings/modals/CreateBookingModal';
import { CalendarTab } from '@/src/components/admin/calendar/CalendarTab';
import { EmailsTab } from '@/src/components/admin/emails/EmailsTab';
import { ConfigTab } from '@/src/components/admin/config/ConfigTab';
import { SheetsTab } from '@/src/components/admin/sheets/SheetsTab';
import { ActivityLogsTab } from '@/src/components/admin/logs/ActivityLogsTab';
import { AccessTab } from '@/src/components/admin/access/AccessTab';
import { GlobalSearchPalette } from '@/src/components/admin/search/GlobalSearchPalette';
import { useGlobalSearch } from '@/src/components/admin/search/useGlobalSearch';
import { buildBookingItems, buildFeatureItems, type ConfigSubTabId, type SearchItem } from '@/src/components/admin/search/searchIndex';

export type { AdminDashboardProps } from '@/src/components/admin/types';

const AdminShortcutsDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(
    true,
    onClose,
    { controlled: false }
  );

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Pintasan keyboard"
        tabIndex={-1}
        className={`w-full max-w-md rounded-2xl bg-white p-5 shadow-xl ring-1 ring-slate-200/80 outline-none ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Pintasan keyboard</h2>
            <p className="mt-0.5 text-sm text-slate-500">Aksi cepat untuk admin dashboard.</p>
          </div>
          <button
            type="button"
            onClick={() => requestClose()}
            aria-label="Tutup pintasan keyboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {ADMIN_SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-slate-700">{s.description}</span>
              <kbd className="shrink-0 rounded-md bg-slate-100 px-2 py-1 font-mono text-[11px] text-slate-700 ring-1 ring-slate-200">{s.keys}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/**
 * Admin shell. Tab/filter/toast state lives in `useAdminDashboardState`, KPI
 * series in `useAdminKpis`, and the chrome pieces in `dashboard/`.
 */
export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config,
  bookings,
  dataMode,
  lastSyncedAt = null,
  adminDataReady = false,
  isAuthenticated,
  adminRole = 'owner',
  sessionUser = null,
  hasPermission,
  isDemo = false,
  accessApi,
  onProfileUpdated,
  onLogin,
  onGoogleLogin,
  onSetWebhookUrl,
  onUpdateConfig,
  onUpdateBookingStatus,
  onUpdateBookingSchedule,
  onCreateBooking,
  onSendTestEmail,
  onTestCalendarConnection,
  onSyncBookingCalendar,
  onFetchActivityLogs,
  onRefresh,
  onLogout,
  syncError,
  onClearSyncError
}) => {
  const state = useAdminDashboardState({ config, onCreateBooking, onUpdateBookingSchedule });
  const { pendingCount, registrationTrend, upcomingLoad, statusBreakdown, purposeBreakdown } = useAdminKpis(
    bookings,
    config
  );
  const [requestedBookingId, setRequestedBookingId] = useState<string | null>(null);
  const [requestedConfigSubTab, setRequestedConfigSubTab] = useState<ConfigSubTabId | null>(null);
  const [requestedConfigSectionId, setRequestedConfigSectionId] = useState<string | null>(null);
  const toggleSearchRef = useRef<() => void>(() => {});
  const openSearchRef = useRef<() => void>(() => {});

  const can = useCallback(
    (permission: string) => (typeof hasPermission === 'function' ? hasPermission(permission) : adminRole !== 'viewer'),
    [hasPermission, adminRole]
  );

  const allowedTabs = useMemo<AdminTabId[]>(() => {
    const tabs: AdminTabId[] = [];
    if (can('bookings.view')) tabs.push('bookings');
    if (can('calendar.view')) tabs.push('calendar');
    if (can('emails.view')) tabs.push('emails');
    if (can('audit.view')) tabs.push('logs');
    if (can('users.view') || can('roles.view')) tabs.push('access');
    if (can('config.view')) tabs.push('config');
    if (can('system.view') || can('config.manage_integrations')) tabs.push('sheets');
    return tabs.length ? tabs : ['bookings'];
  }, [can]);

  useEffect(() => {
    if (!allowedTabs.includes(state.activeTab)) {
      state.setActiveTab(allowedTabs[0]);
    }
  }, [allowedTabs, state]);

  const canCreateBooking = can('bookings.create');
  const isReadOnly = !can('bookings.edit') && !canCreateBooking && !can('config.edit');

  const shortcuts = useAdminKeyboardShortcuts({
    onFocusSearch: () => {
      if (allowedTabs.includes('bookings')) state.setActiveTab('bookings');
      openSearchRef.current();
    },
    onToggleGlobalSearch: () => toggleSearchRef.current(),
    onCreateBooking: canCreateBooking ? () => state.setIsCreateOpen(true) : undefined,
    onRefresh: onRefresh ? () => { void onRefresh(); } : undefined,
    onSelectTab: (tab) => {
      if (allowedTabs.includes(tab)) state.setActiveTab(tab);
    }
  });

  const featureItems = useMemo(
    () =>
      buildFeatureItems({
        adminRole: isReadOnly ? 'viewer' : 'owner',
        canRefresh: !!onRefresh,
        canLogout: !!onLogout,
        canExportCsv: bookings.length > 0
      }),
    [isReadOnly, onRefresh, onLogout, bookings.length]
  );

  const bookingItems = useMemo(() => buildBookingItems(bookings, config), [bookings, config]);
  const searchItems = useMemo(() => [...bookingItems, ...featureItems], [bookingItems, featureItems]);

  const handleSearchSelect = useCallback(
    (item: SearchItem) => {
      if (item.kind === 'booking') {
        state.setActiveTab('bookings');
        setRequestedBookingId(item.bookingId);
        return;
      }

      if (item.kind === 'navigation') {
        if (item.target.type === 'tab') {
          state.setActiveTab(item.target.tab);
          return;
        }
        state.setActiveTab('config');
        setRequestedConfigSubTab(item.target.subtab);
        setRequestedConfigSectionId(item.target.sectionId ?? null);
        return;
      }

      if (item.disabled) return;
      switch (item.actionId) {
        case 'create-booking':
          if (canCreateBooking) state.setIsCreateOpen(true);
          break;
        case 'refresh':
          if (onRefresh) void onRefresh();
          break;
        case 'export-csv':
          state.setActiveTab('bookings');
          window.requestAnimationFrame(() => {
            const exportBtn = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((btn) =>
              btn.textContent?.includes('Ekspor CSV')
            );
            exportBtn?.click();
          });
          break;
        case 'keyboard-shortcuts':
          shortcuts.setHelpOpen(true);
          break;
        case 'logout':
          onLogout?.();
          break;
        default:
          break;
      }
    },
    [state, canCreateBooking, onRefresh, onLogout, shortcuts]
  );

  const globalSearch = useGlobalSearch({
    items: searchItems,
    onSelect: handleSearchSelect
  });

  toggleSearchRef.current = globalSearch.toggle;
  openSearchRef.current = globalSearch.openPalette;

  useEffect(() => {
    if (state.activeTab !== 'config' || !requestedConfigSectionId) return;
    let cancelled = false;
    const tryScroll = (attempt = 0) => {
      if (cancelled) return;
      const el = document.getElementById(requestedConfigSectionId);
      if (el) {
        const section = el.closest('section[data-config-section]') ?? el;
        const toggle = (section.querySelector<HTMLButtonElement>('button[aria-expanded="false"]')
          ?? el.querySelector<HTMLButtonElement>('button[aria-expanded="false"]'));
        if (toggle) toggle.click();
        window.requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        setRequestedConfigSectionId(null);
        return;
      }
      if (attempt < 10) window.setTimeout(() => tryScroll(attempt + 1), 60);
      else setRequestedConfigSectionId(null);
    };
    window.requestAnimationFrame(() => tryScroll(0));
    return () => { cancelled = true; };
  }, [state.activeTab, requestedConfigSectionId, requestedConfigSubTab]);

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <AdminLoginScreen
        webhookUrl={config.googleSheetWebhookUrl || ''}
        dataMode={dataMode}
        syncError={syncError}
        googleClientId={config.googleOAuthClientId}
        onGoogleLogin={onGoogleLogin || (async () => ({ ok: false, message: 'Google login belum tersedia.' }))}
        onSetWebhookUrl={onSetWebhookUrl}
      />
    );
  }

  const { activeTab, setActiveTab } = state;

  return (
    <div
      className={`mx-auto max-w-7xl px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 md:pb-24 lg:px-8 ${
        activeTab === 'bookings' ? 'pt-4' : 'pt-2 md:pt-5'
      }`}
    >
      <div className="space-y-4 sm:space-y-5">
        {activeTab === 'bookings' || activeTab === 'emails' || activeTab === 'logs' || activeTab === 'config' || activeTab === 'sheets' || activeTab === 'access' ? (
          <AdminHeader
            contactEmail={config.contactEmail}
            loggedInEmail={sessionUser?.email}
            loggedInName={sessionUser?.displayName}
            loggedInRole={sessionUser?.roleName}
            dataMode={dataMode}
            lastSyncedAt={lastSyncedAt}
            isLoading={!adminDataReady}
            syncError={syncError}
            mobileTitle={
              activeTab === 'logs'
                ? 'Log Aktivitas'
                : activeTab === 'emails'
                  ? 'Template Email Notifikasi'
                  : activeTab === 'config'
                    ? 'Konfigurasi Sistem'
                    : activeTab === 'sheets'
                      ? 'Google Sheets & Apps Script'
                      : activeTab === 'access'
                        ? 'Akses & Peran'
                        : undefined
            }
            mobileSubtitle={undefined}
            mobileIcon={
              activeTab === 'logs'
                ? <History className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
                : activeTab === 'emails'
                  ? <Mail className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
                  : activeTab === 'config'
                    ? <Settings className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
                    : activeTab === 'sheets'
                      ? <Database className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
                      : activeTab === 'access'
                        ? <Shield className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
                        : undefined
            }
          />
        ) : (
          <div className="hidden md:block">
            <AdminHeader
              contactEmail={config.contactEmail}
              loggedInEmail={sessionUser?.email}
              loggedInName={sessionUser?.displayName}
              loggedInRole={sessionUser?.roleName}
              dataMode={dataMode}
              lastSyncedAt={lastSyncedAt}
              isLoading={!adminDataReady}
              syncError={syncError}
            />
          </div>
        )}

        {syncError && <SyncErrorBanner message={syncError} onClose={onClearSyncError} />}

        {isDemo && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2.5 text-xs text-violet-900 sm:text-[13px]"
          >
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white">
              i
            </span>
            <span className="leading-relaxed">
              <strong className="font-semibold">Mode demo lokal.</strong> Data hanya tersimpan di browser perangkat ini.
              Ini bukan akun Super Admin dan tidak terhubung ke verifikasi Google atau backend.
            </span>
          </div>
        )}

        {isReadOnly && !isDemo && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 sm:text-[13px]"
          >
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] font-bold text-white">
              i
            </span>
            <span className="leading-relaxed">
              <strong className="font-semibold">Akses terbatas.</strong> Beberapa tindakan disembunyikan atau dinonaktifkan
              sesuai izin akun Anda. Server tetap memverifikasi setiap permintaan.
            </span>
          </div>
        )}

        <AdminToast toast={state.toast} />

        {activeTab === 'bookings' && (
          <KpiCards
            config={config}
            pendingCount={pendingCount}
            statusBreakdown={statusBreakdown}
            purposeBreakdown={purposeBreakdown}
            activeTab={activeTab}
            statusFilter={state.statusFilter}
            registrationTrend={registrationTrend}
            upcomingLoad={upcomingLoad}
            isLoading={isAuthenticated && !adminDataReady}
            onShowPending={() => {
              setActiveTab('bookings');
              state.setStatusFilter('pending');
              state.setSearchQuery('');
            }}
          />
        )}

        <div className="pt-0 sm:pt-0">
          <AdminTabs
            activeTab={activeTab}
            bookingsCount={bookings.length}
            pendingCount={pendingCount}
            onSelect={setActiveTab}
            onCreateBooking={() => state.setIsCreateOpen(true)}
            canCreateBooking={canCreateBooking}
            onRefresh={onRefresh}
            onOpenSearch={globalSearch.openPalette}
            onLogout={onLogout}
            isLoading={!adminDataReady}
            allowedTabs={allowedTabs}
          />
        </div>

        <div className="min-h-0">
          {activeTab === 'bookings' && (
            <BookingsTab
              config={config}
              bookings={bookings}
              isLoading={!adminDataReady}
              searchQuery={state.searchQuery}
              onSearchQueryChange={state.setSearchQuery}
              statusFilter={state.statusFilter}
              onStatusFilterChange={state.setStatusFilter}
              sortBy={state.bookingSortBy}
              onSortByChange={state.setBookingSortBy}
              onUpdateBookingStatus={onUpdateBookingStatus}
              onUpdateBookingSchedule={state.handleUpdateBookingSchedule}
              onSyncBookingCalendar={onSyncBookingCalendar}
              onOpenCalendar={() => setActiveTab('calendar')}
              requestedBookingId={requestedBookingId}
              onRequestedBookingHandled={() => setRequestedBookingId(null)}
              onOpenGlobalSearch={globalSearch.openPalette}
              canWrite={can('bookings.edit') || can('bookings.approve') || can('bookings.decline') || can('bookings.cancel') || can('bookings.complete')}
              canReschedule={can('bookings.reschedule')}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab
              config={config}
              bookings={bookings}
              isLoading={!adminDataReady}
              onUpdateConfig={onUpdateConfig}
              onUpdateBookingStatus={onUpdateBookingStatus}
              onUpdateBookingSchedule={state.handleUpdateBookingSchedule}
              onSyncBookingCalendar={onSyncBookingCalendar}
              readOnly={!can('calendar.manage') && !can('calendar.block_dates')}
              dataMode={dataMode}
              lastSyncedAt={lastSyncedAt}
              syncError={syncError}
            />
          )}

          {activeTab === 'emails' && (
            <EmailsTab
              localConfig={state.localConfig}
              setLocalConfig={state.setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              onSendTestEmail={onSendTestEmail}
              hasUnsavedChanges={state.hasUnsavedConfigChanges}
              dataMode={dataMode}
              isLoading={!adminDataReady}
              readOnly={!can('emails.edit_templates')}
              canSendTest={can('emails.send_test')}
            />
          )}

          {activeTab === 'logs' && onFetchActivityLogs && (
            <ActivityLogsTab onFetchLogs={onFetchActivityLogs} />
          )}

          {activeTab === 'access' && accessApi && (
            <AccessTab
              session={{
                token: sessionUser?.id || '',
                mode: dataMode || 'webhook',
                user: sessionUser
                  ? {
                      id: sessionUser.id || '',
                      email: sessionUser.email || '',
                      displayName: sessionUser.displayName || '',
                      roleId: sessionUser.roleId || '',
                      roleName: sessionUser.roleName || '',
                      status: 'active',
                      permissions: (sessionUser.permissions as string[]) || []
                    }
                  : undefined,
                demo: isDemo
              }}
              accessApi={accessApi}
              isDemo={isDemo}
              onProfileUpdated={onProfileUpdated}
              dataMode={dataMode}
              lastSyncedAt={lastSyncedAt}
              syncError={syncError}
            />
          )}

          {activeTab === 'config' && (
            <ConfigTab
              localConfig={state.localConfig}
              setLocalConfig={state.setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              onTestCalendarConnection={onTestCalendarConnection}
              hasUnsavedChanges={state.hasUnsavedConfigChanges}
              dataMode={dataMode}
              isLoading={!adminDataReady}
              readOnly={!can('config.edit')}
              requestedSubTab={requestedConfigSubTab}
              onRequestedSubTabHandled={() => setRequestedConfigSubTab(null)}
            />
          )}

          {activeTab === 'sheets' && (
            <SheetsTab
              localConfig={state.localConfig}
              setLocalConfig={state.setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              hasUnsavedChanges={state.hasUnsavedConfigChanges}
              isLoading={!adminDataReady}
              readOnly={!can('config.edit') && !can('config.manage_integrations')}
            />
          )}
        </div>
      </div>

      {/* One manual-booking action for the whole dashboard; modals (z-50) cover it. */}
      <AdminFab
        ready={adminDataReady}
        onClick={() => state.setIsCreateOpen(true)}
        disabled={!canCreateBooking}
      />

      {state.isCreateOpen && (
        <CreateBookingModal
          config={config}
          bookings={bookings}
          onClose={() => state.setIsCreateOpen(false)}
          onCreate={state.handleCreateBooking}
        />
      )}

      <GlobalSearchPalette
        open={globalSearch.open}
        query={globalSearch.query}
        onQueryChange={globalSearch.setQuery}
        groups={globalSearch.groups}
        flatItems={globalSearch.flatItems}
        activeIndex={globalSearch.activeIndex}
        onActiveIndexChange={globalSearch.setActiveIndex}
        onMoveActive={globalSearch.moveActive}
        onSelectActive={globalSearch.selectActive}
        onSelectItem={globalSearch.selectItem}
        onClose={globalSearch.close}
        onViewAllBookings={() => {
          const q = globalSearch.query.trim();
          state.setActiveTab('bookings');
          state.setStatusFilter('all');
          if (q) state.setSearchQuery(q);
          globalSearch.close();
        }}
      />

      {shortcuts.helpOpen && (
        <AdminShortcutsDialog onClose={() => shortcuts.setHelpOpen(false)} />
      )}
    </div>
  );
};
