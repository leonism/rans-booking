import React, { Suspense, lazy } from 'react';
import type { AdminDashboardProps } from '@/src/components/admin/types';
import { Database, History, Mail, Settings, Shield } from 'lucide-react';
import { AdminLoginScreen } from '@/src/components/admin/auth/AdminLoginScreen';
import { AdminHeader } from '@/src/components/admin/layout/AdminHeader';
import { SyncErrorBanner } from '@/src/components/admin/layout/SyncErrorBanner';
import { AdminTabs } from '@/src/components/admin/layout/AdminTabs';
import { AdminFab } from '@/src/components/admin/dashboard/AdminFab';
import { AdminToast } from '@/src/components/admin/dashboard/AdminToast';
import { KpiCards } from '@/src/components/admin/dashboard/KpiCards';
import { useAdminDashboardState } from '@/src/components/admin/dashboard/useAdminDashboardState';
import { useAdminKpis } from '@/src/components/admin/dashboard/useAdminKpis';
import { useAdminDashboardShell } from '@/src/components/admin/dashboard/useAdminDashboardShell';
import { AdminShortcutsDialog } from '@/src/components/admin/dashboard/AdminShortcutsDialog';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';
import { Skeleton } from '@/src/components/ui/skeleton';

const BookingsTab = lazy(() => import('@/src/components/admin/bookings/BookingsTab').then((m) => ({ default: m.BookingsTab })));
const CreateBookingModal = lazy(() => import('@/src/components/admin/bookings/modals/CreateBookingModal').then((m) => ({ default: m.CreateBookingModal })));
const CalendarTab = lazy(() => import('@/src/components/admin/calendar/CalendarTab').then((m) => ({ default: m.CalendarTab })));
const EmailsTab = lazy(() => import('@/src/components/admin/emails/EmailsTab').then((m) => ({ default: m.EmailsTab })));
const ConfigTab = lazy(() => import('@/src/components/admin/config/ConfigTab').then((m) => ({ default: m.ConfigTab })));
const SheetsTab = lazy(() => import('@/src/components/admin/sheets/SheetsTab').then((m) => ({ default: m.SheetsTab })));
const ActivityLogsTab = lazy(() => import('@/src/components/admin/logs/ActivityLogsTab').then((m) => ({ default: m.ActivityLogsTab })));
const AccessTab = lazy(() => import('@/src/components/admin/access/AccessTab').then((m) => ({ default: m.AccessTab })));
const GlobalSearchPalette = lazy(() => import('@/src/components/admin/search/GlobalSearchPalette').then((m) => ({ default: m.GlobalSearchPalette })));

function TabFallback() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat tab">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-3 h-4 w-72 max-w-full" />
        <Skeleton className="mt-6 h-40 w-full rounded-xl" />
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="mt-4 h-24 w-full rounded-xl" />
      </div>
    </div>
  );
}

export type { AdminDashboardProps } from '@/src/components/admin/types';

/**
 * Admin shell. Tab/filter/toast state lives in `useAdminDashboardState`, KPI
 * series in `useAdminKpis`, and shell/search/permissions in `useAdminDashboardShell`.
 */
export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config, bookings, dataMode, lastSyncedAt = null, adminDataReady = false, isAuthenticated,
  adminRole = 'owner', sessionUser = null, hasPermission, isDemo = false, accessApi, onProfileUpdated,
  onLogin, onGoogleLogin, onSetWebhookUrl, onUpdateConfig, onUpdateBookingStatus, onUpdateBookingSchedule,
  onCreateBooking, onSendTestEmail, onTestCalendarConnection, onSyncBookingCalendar, onFetchActivityLogs,
  onRefresh, onLogout, syncError, onClearSyncError
}) => {
  const state = useAdminDashboardState({ config, onCreateBooking, onUpdateBookingSchedule });
  const { pendingCount, registrationTrend, upcomingLoad, statusBreakdown, purposeBreakdown } = useAdminKpis(bookings, config);
  const shell = useAdminDashboardShell({ config, bookings, hasPermission, adminRole, onRefresh, onLogout, state });
  const isOnline = useOnlineStatus();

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
  const { can, allowedTabs, canCreateBooking, isReadOnly, globalSearch, shortcuts } = shell;

  const showMobileHeader = ['bookings', 'emails', 'logs', 'config', 'sheets', 'access'].includes(activeTab);
  const mobileTitle =
    activeTab === 'logs' ? 'Log Aktivitas'
    : activeTab === 'emails' ? 'Template Email Notifikasi'
    : activeTab === 'config' ? 'Konfigurasi Sistem'
    : activeTab === 'sheets' ? 'Google Sheets & Apps Script'
    : activeTab === 'access' ? 'Akses & Peran'
    : undefined;
  const mobileIcon =
    activeTab === 'logs' ? <History className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
    : activeTab === 'emails' ? <Mail className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
    : activeTab === 'config' ? <Settings className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
    : activeTab === 'sheets' ? <Database className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
    : activeTab === 'access' ? <Shield className="h-5 w-5 shrink-0 text-brand-dark" aria-hidden="true" />
    : undefined;

  return (
    <div className={`mx-auto max-w-7xl px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 md:pb-24 lg:px-8 ${activeTab === 'bookings' ? 'pt-4' : 'pt-2 md:pt-5'}`}>
      <div className="space-y-4 sm:space-y-5">
        {showMobileHeader ? (
          <AdminHeader
            contactEmail={config.contactEmail}
            loggedInEmail={sessionUser?.email}
            loggedInName={sessionUser?.displayName}
            loggedInRole={sessionUser?.roleName}
            dataMode={dataMode}
            lastSyncedAt={lastSyncedAt}
            isLoading={!adminDataReady}
            syncError={syncError}
            mobileTitle={mobileTitle}
            mobileSubtitle={undefined}
            mobileIcon={mobileIcon}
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

        {!isOnline && (
          <div role="status" aria-live="polite" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-900 sm:text-[length:var(--text-13)]">
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500 text-[length:var(--text-10)] font-bold text-white">!</span>
            <span className="leading-relaxed"><strong className="font-semibold">Anda sedang offline.</strong> Data yang sudah dimuat tetap ditampilkan. Beberapa aksi akan gagal sampai koneksi kembali.</span>
          </div>
        )}
        {syncError && <SyncErrorBanner message={syncError} onClose={onClearSyncError} />}

        {isDemo && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 py-2.5 text-xs text-violet-900 sm:text-[length:var(--text-13)]">
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[length:var(--text-10)] font-bold text-white">i</span>
            <span className="leading-relaxed"><strong className="font-semibold">Mode demo lokal.</strong> Data hanya tersimpan di browser perangkat ini. Ini bukan akun Super Admin dan tidak terhubung ke verifikasi Google atau backend.</span>
          </div>
        )}

        {isReadOnly && !isDemo && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 sm:text-[length:var(--text-13)]">
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[length:var(--text-10)] font-bold text-white">i</span>
            <span className="leading-relaxed"><strong className="font-semibold">Akses terbatas.</strong> Beberapa tindakan disembunyikan atau dinonaktifkan sesuai izin akun Anda. Server tetap memverifikasi setiap permintaan.</span>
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
          <Suspense fallback={<TabFallback />}>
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
                requestedBookingId={shell.requestedBookingId}
                onRequestedBookingHandled={() => shell.setRequestedBookingId(null)}
                onOpenGlobalSearch={globalSearch.openPalette}
                canWrite={can('bookings.edit') || can('bookings.approve') || can('bookings.decline') || can('bookings.cancel') || can('bookings.complete')}
                canReschedule={can('bookings.reschedule')}
                canExport={can('bookings.export')}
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
                readOnly={!can('calendar.manage') || !can('config.edit')}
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
                readOnly={!can('config.edit')}
                canSendTest={can('emails.send_test')}
              />
            )}

            {activeTab === 'logs' && onFetchActivityLogs && (
              <ActivityLogsTab onFetchLogs={onFetchActivityLogs} canExport={can('audit.export')} />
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
                        permissions: (sessionUser.permissions as string[]) || [],
                      }
                    : undefined,
                  demo: isDemo,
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
                onCancelChanges={state.resetLocalConfig}
                onTestCalendarConnection={onTestCalendarConnection}
                hasUnsavedChanges={state.hasUnsavedConfigChanges}
                dataMode={dataMode}
                isLoading={!adminDataReady}
                readOnly={!can('config.edit')}
                requestedSubTab={shell.requestedConfigSubTab}
                onRequestedSubTabHandled={() => shell.setRequestedConfigSubTab(null)}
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
          </Suspense>
        </div>
      </div>

      <AdminFab ready={adminDataReady} onClick={() => state.setIsCreateOpen(true)} disabled={!canCreateBooking} />

      {state.isCreateOpen && <Suspense fallback={null}><CreateBookingModal config={config} bookings={bookings} onClose={() => state.setIsCreateOpen(false)} onCreate={state.handleCreateBooking} /></Suspense>}

      <Suspense fallback={null}>
        <GlobalSearchPalette
          open={globalSearch.open} query={globalSearch.query} onQueryChange={globalSearch.setQuery}
          groups={globalSearch.groups} flatItems={globalSearch.flatItems} activeIndex={globalSearch.activeIndex}
          onActiveIndexChange={globalSearch.setActiveIndex} onMoveActive={globalSearch.moveActive}
          onSelectActive={globalSearch.selectActive} onSelectItem={globalSearch.selectItem} onClose={globalSearch.close}
          onViewAllBookings={() => { const q = globalSearch.query.trim(); state.setActiveTab('bookings'); state.setStatusFilter('all'); if (q) state.setSearchQuery(q); globalSearch.close(); }}
        />
      </Suspense>

      {shortcuts.helpOpen && <AdminShortcutsDialog onClose={() => shortcuts.setHelpOpen(false)} />}
    </div>
  );
};
