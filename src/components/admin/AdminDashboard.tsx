import React from 'react';
import type { AdminDashboardProps } from './types';
import { AdminLoginScreen } from './auth/AdminLoginScreen';
import { AdminHeader } from './layout/AdminHeader';
import { SyncErrorBanner } from './layout/SyncErrorBanner';
import { AdminTabs } from './layout/AdminTabs';
import { AdminFab } from './dashboard/AdminFab';
import { AdminToast } from './dashboard/AdminToast';
import { KpiCards } from './dashboard/KpiCards';
import { useAdminDashboardState } from './dashboard/useAdminDashboardState';
import { useAdminKpis } from './dashboard/useAdminKpis';
import { BookingsTab } from './bookings/BookingsTab';
import { CreateBookingModal } from './bookings/modals/CreateBookingModal';
import { CalendarTab } from './calendar/CalendarTab';
import { EmailsTab } from './emails/EmailsTab';
import { ConfigTab } from './config/ConfigTab';
import { SheetsTab } from './sheets/SheetsTab';
import { ActivityLogsTab } from './logs/ActivityLogsTab';

export type { AdminDashboardProps } from './types';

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
  onLogin,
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

  // LOGIN SCREEN
  if (!isAuthenticated) {
    return (
      <AdminLoginScreen
        webhookUrl={config.googleSheetWebhookUrl || ''}
        dataMode={dataMode}
        syncError={syncError}
        onLogin={onLogin}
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
        {activeTab === 'bookings' ? (
          <AdminHeader
            contactEmail={config.contactEmail}
            dataMode={dataMode}
            lastSyncedAt={lastSyncedAt}
            isLoading={!adminDataReady}
            syncError={syncError}
          />
        ) : (
          <div className="hidden md:block">
            <AdminHeader
              contactEmail={config.contactEmail}
              dataMode={dataMode}
              lastSyncedAt={lastSyncedAt}
              isLoading={!adminDataReady}
              syncError={syncError}
            />
          </div>
        )}

        {syncError && <SyncErrorBanner message={syncError} onClose={onClearSyncError} />}

        {adminRole === 'viewer' && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 sm:text-[13px]"
          >
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-600 text-[10px] font-bold text-white">
              i
            </span>
            <span className="leading-relaxed">
              <strong className="font-semibold">Mode hanya-baca.</strong> Akun ini dapat melihat data, kalender,
              dan log aktivitas, tetapi semua perubahan (status, jadwal, konfigurasi, email uji) ditolak oleh server.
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
            onCreateBooking={adminRole === 'viewer' ? undefined : () => state.setIsCreateOpen(true)}
            onRefresh={onRefresh}
            onLogout={onLogout}
            isLoading={!adminDataReady}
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
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab
              config={config}
              bookings={bookings}
              isLoading={!adminDataReady}
              onUpdateConfig={onUpdateConfig}
              readOnly={adminRole === 'viewer'}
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
              readOnly={adminRole === 'viewer'}
            />
          )}

          {activeTab === 'logs' && onFetchActivityLogs && (
            <ActivityLogsTab onFetchLogs={onFetchActivityLogs} />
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
              readOnly={adminRole === 'viewer'}
            />
          )}

          {activeTab === 'sheets' && (
            <SheetsTab
              localConfig={state.localConfig}
              setLocalConfig={state.setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              hasUnsavedChanges={state.hasUnsavedConfigChanges}
              isLoading={!adminDataReady}
              readOnly={adminRole === 'viewer'}
            />
          )}
        </div>
      </div>

      {/* One manual-booking action for the whole dashboard; modals (z-50) cover it. */}
      {adminRole !== 'viewer' && (
        <AdminFab ready={adminDataReady} onClick={() => state.setIsCreateOpen(true)} />
      )}

      {state.isCreateOpen && (
        <CreateBookingModal
          config={config}
          bookings={bookings}
          onClose={() => state.setIsCreateOpen(false)}
          onCreate={state.handleCreateBooking}
        />
      )}
    </div>
  );
};
