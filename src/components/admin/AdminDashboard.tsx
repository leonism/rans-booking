import React, { useState } from 'react';
import { todayString } from '../../utils/date';
import type { AdminDashboardProps, AdminTabId } from './types';
import { useConfigDraft } from './hooks/useConfigDraft';
import { AdminLoginScreen } from './auth/AdminLoginScreen';
import { AdminHeader } from './layout/AdminHeader';
import { SyncErrorBanner } from './layout/SyncErrorBanner';
import { AdminTabs } from './layout/AdminTabs';
import { KpiCards } from './dashboard/KpiCards';
import { BookingsTab } from './bookings/BookingsTab';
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
  onLogout,
  onSetWebhookUrl,
  onRefresh,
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

  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Shared, editable config draft across Config, Emails, and Sheets tabs.
  const { localConfig, setLocalConfig } = useConfigDraft(config);

  const handleLogout = () => {
    onLogout();
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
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
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <AdminHeader
        dataMode={dataMode}
        contactEmail={config.contactEmail}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onLogout={handleLogout}
      />

      {syncError && (
        <SyncErrorBanner message={syncError} onClose={onClearSyncError} />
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
          onCreateBooking={onCreateBooking}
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
    </div>
  );
};
