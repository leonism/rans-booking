import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { todayString } from '../../utils/date';
import type { NewBookingInput } from '../../types/booking';
import type { AdminDashboardProps, AdminTabId } from './types';
import { useConfigDraft } from './hooks/useConfigDraft';
import { AdminLoginScreen } from './auth/AdminLoginScreen';
import { AdminHeader } from './layout/AdminHeader';
import { SyncErrorBanner } from './layout/SyncErrorBanner';
import { AdminTabs } from './layout/AdminTabs';
import { KpiCards } from './dashboard/KpiCards';
import { BookingsTab } from './bookings/BookingsTab';
import { CreateBookingModal } from './bookings/modals/CreateBookingModal';
import { CalendarTab } from './calendar/CalendarTab';
import { EmailsTab } from './emails/EmailsTab';
import { ConfigTab } from './config/ConfigTab';
import { SheetsTab } from './sheets/SheetsTab';

export type { AdminDashboardProps } from './types';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config,
  bookings,
  dataMode,
  isAuthenticated,
  onLogin,
  onSetWebhookUrl,
  onUpdateConfig,
  onUpdateBookingStatus,
  onCreateBooking,
  syncError,
  onClearSyncError
}) => {
  // Active admin tab (bookings, calendar, emails, config, sheets)
  const [activeTab, setActiveTab] = useState<AdminTabId>('bookings');

  // Booking filters & search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Manual booking (FAB, available on every tab)
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createToast, setCreateToast] = useState('');

  // Shared, editable config draft across Config, Emails, and Sheets tabs.
  const { localConfig, setLocalConfig } = useConfigDraft(config);

  const handleCreateBooking = async (data: NewBookingInput) => {
    const result = await onCreateBooking(data);
    if (result.ok) {
      setCreateToast('Reservasi berhasil ditambahkan.');
      window.setTimeout(() => setCreateToast(''), 3000);
      setActiveTab('bookings');
    }
    return result;
  };

  // KPI Calculations
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const approvedCount = bookings.filter(b => b.status === 'approved').length;
  const todayStr = todayString();
  const todayBookings = bookings.filter(b => b.visitDate === todayStr && b.status === 'approved');
  const todayVisitors = todayBookings.reduce((sum, b) => sum + b.visitorCount, 0);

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

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 pb-24 sm:px-6 lg:px-8">
      <AdminHeader contactEmail={config.contactEmail} />

      {syncError && (
        <SyncErrorBanner message={syncError} onClose={onClearSyncError} />
      )}

      {createToast && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 animate-fade"
        >
          {createToast}
        </div>
      )}

      <KpiCards
        config={config}
        pendingCount={pendingCount}
        approvedCount={approvedCount}
        todayVisitors={todayVisitors}
        todayBookingsCount={todayBookings.length}
        todayStr={todayStr}
        activeTab={activeTab}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onShowPending={() => {
          setActiveTab('bookings');
          setStatusFilter('pending');
          setSearchQuery('');
        }}
        onShowApproved={() => {
          setActiveTab('bookings');
          setStatusFilter('approved');
          setSearchQuery('');
        }}
        onShowToday={() => {
          setActiveTab('bookings');
          setStatusFilter('all');
          setSearchQuery(todayStr);
        }}
        onOpenConfig={() => setActiveTab('config')}
      />

      <AdminTabs
        activeTab={activeTab}
        bookingsCount={bookings.length}
        pendingCount={pendingCount}
        onSelect={setActiveTab}
      />

      {activeTab === 'bookings' && (
        <BookingsTab
          config={config}
          bookings={bookings}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onUpdateBookingStatus={onUpdateBookingStatus}
          onOpenCalendar={() => setActiveTab('calendar')}
        />
      )}

      {activeTab === 'calendar' && (
        <CalendarTab config={config} bookings={bookings} />
      )}

      {activeTab === 'emails' && (
        <EmailsTab
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
        />
      )}

      {activeTab === 'config' && (
        <ConfigTab
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
        />
      )}

      {activeTab === 'sheets' && (
        <SheetsTab
          localConfig={localConfig}
          setLocalConfig={setLocalConfig}
          onUpdateConfig={onUpdateConfig}
        />
      )}

      {/* One manual-booking action for the whole dashboard; modals (z-50) cover it. */}
      <button
        type="button"
        onClick={() => setIsCreateOpen(true)}
        aria-label="Tambah reservasi manual"
        title="Tambah reservasi manual"
        className="fixed bottom-[calc(1.25rem_+_env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#D81B60] text-white shadow-lg transition-[transform,background-color] duration-150 hover:bg-[#C2185B] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D81B60] sm:right-6"
      >
        <Plus className="h-6 w-6" aria-hidden="true" />
      </button>

      {isCreateOpen && (
        <CreateBookingModal
          config={config}
          bookings={bookings}
          onClose={() => setIsCreateOpen(false)}
          onCreate={handleCreateBooking}
        />
      )}
    </div>
  );
};
