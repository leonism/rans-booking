import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { normalizeVisitPurposes, resolvePurposeLabel } from '../../data/mockDatabase';
import { addDays, parseDateString, toLocalDateString, todayString } from '../../utils/date';
import type { NewBookingInput } from '../../types/booking';
import type { AdminDashboardProps, AdminTabId } from './types';
import { normalizeConfigDraft, useConfigDraft } from './hooks/useConfigDraft';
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
import { Skeleton } from '../ui/skeleton';

export type { AdminDashboardProps } from './types';

const BOOKING_PREFS_KEY = 'rans_admin_booking_prefs_v1';

type BookingPrefs = { searchQuery?: string; statusFilter?: string; sortBy?: string };

function loadBookingPrefs(): BookingPrefs {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(BOOKING_PREFS_KEY);
    return raw ? (JSON.parse(raw) as BookingPrefs) : {};
  } catch {
    return {};
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  config,
  bookings,
  dataMode,
  lastSyncedAt = null,
  adminDataReady = false,
  isAuthenticated,
  onLogin,
  onSetWebhookUrl,
  onUpdateConfig,
  onUpdateBookingStatus,
  onUpdateBookingSchedule,
  onCreateBooking,
  onSendTestEmail,
  onRefresh,
  onLogout,
  syncError,
  onClearSyncError
}) => {
  const initialPrefs = loadBookingPrefs();

  // Active admin tab (bookings, calendar, emails, config, sheets)
  const [activeTab, setActiveTab] = useState<AdminTabId>('bookings');

  // Booking filters & search (persisted for productivity across refreshes)
  const [searchQuery, setSearchQuery] = useState<string>(initialPrefs.searchQuery ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(initialPrefs.statusFilter ?? 'all');
  const [bookingSortBy, setBookingSortBy] = useState<'created_desc' | 'visit_asc' | 'visit_desc'>(
    (initialPrefs.sortBy as 'created_desc' | 'visit_asc' | 'visit_desc') || 'created_desc'
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        BOOKING_PREFS_KEY,
        JSON.stringify({ searchQuery, statusFilter, sortBy: bookingSortBy })
      );
    } catch {
      // ignore
    }
  }, [searchQuery, statusFilter, bookingSortBy]);

  // Manual booking (FAB, available on every tab)
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'error' } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, tone === 'error' ? 4000 : 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Shared, editable config draft across Config, Emails, and Sheets tabs.
  const { localConfig, setLocalConfig } = useConfigDraft(config);

  const hasUnsavedConfigChanges = useMemo(
    () =>
      JSON.stringify(normalizeConfigDraft(localConfig)) !== JSON.stringify(normalizeConfigDraft(config)),
    [localConfig, config]
  );

  const handleCreateBooking = async (data: NewBookingInput) => {
    const result = await onCreateBooking(data);
    if (result.ok) {
      showToast('Reservasi berhasil ditambahkan.', 'success');
      setActiveTab('bookings');
    } else {
      showToast(result.error || 'Gagal menambahkan reservasi. Silakan coba lagi.', 'error');
    }
    return result;
  };

  const handleUpdateBookingSchedule = async (id: string, visitDate: string, timeSlotStart: string) => {
    const result = await onUpdateBookingSchedule(id, visitDate, timeSlotStart);
    if (result.ok) {
      showToast('Jadwal reservasi berhasil diperbarui.', 'success');
    } else {
      showToast(result.error || 'Gagal memperbarui jadwal reservasi.', 'error');
    }
    return result;
  };

  // KPI Calculations
  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const todayStr = todayString();

  const registrationTrend = useMemo(() => {
    const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const days = 7;
    const counts = new Map<string, number>();

    for (const booking of bookings) {
      const created = new Date(booking.createdAt);
      if (Number.isNaN(created.getTime())) continue;
      const day = toLocalDateString(created);
      counts.set(day, (counts.get(day) ?? 0) + 1);
    }

    const end = todayStr;
    const start = addDays(end, -(days - 1));
    const series: { day: string; label: string; registrations: number }[] = [];
    for (let i = 0; i < days; i++) {
      const day = addDays(start, i);
      const date = parseDateString(day);
      series.push({
        day,
        label: Number.isNaN(date.getTime()) ? day.slice(5) : DAY_LABELS[date.getDay()],
        registrations: counts.get(day) ?? 0
      });
    }
    return series;
  }, [bookings, todayStr]);

  const upcomingLoad = useMemo(() => {
    const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const days = 7;
    const load = new Map<string, { approved: number; pending: number }>();

    for (const booking of bookings) {
      if (booking.status !== 'approved' && booking.status !== 'pending') continue;
      if (!booking.visitDate) continue;
      const current = load.get(booking.visitDate) ?? { approved: 0, pending: 0 };
      if (booking.status === 'approved') current.approved += booking.visitorCount;
      else current.pending += booking.visitorCount;
      load.set(booking.visitDate, current);
    }

    const series: { day: string; label: string; approved: number; pending: number }[] = [];
    for (let i = 0; i < days; i++) {
      const day = addDays(todayStr, i);
      const date = parseDateString(day);
      const totals = load.get(day) ?? { approved: 0, pending: 0 };
      series.push({
        day,
        label: Number.isNaN(date.getTime()) ? day.slice(5) : DAY_LABELS[date.getDay()],
        approved: totals.approved,
        pending: totals.pending
      });
    }
    return series;
  }, [bookings, todayStr]);

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {
      pending: 0,
      approved: 0,
      completed: 0,
      declined: 0,
      cancelled: 0
    };
    for (const booking of bookings) {
      if (booking.status in counts) counts[booking.status] += 1;
    }
    return counts as {
      pending: number;
      approved: number;
      completed: number;
      declined: number;
      cancelled: number;
    };
  }, [bookings]);

  const purposeBreakdown = useMemo(() => {
    const start = addDays(todayStr, -29);
    const counts = new Map<string, number>();
    for (const p of normalizeVisitPurposes(config.visitPurposes)) counts.set(p.id, 0);
    for (const booking of bookings) {
      const created = new Date(booking.createdAt);
      if (Number.isNaN(created.getTime())) continue;
      const day = toLocalDateString(created);
      if (day < start || day > todayStr) continue;
      const id = booking.purpose || 'other';
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([purpose, count]) => ({
      purpose,
      label: resolvePurposeLabel(purpose, config.visitPurposes),
      count
    }));
  }, [bookings, config.visitPurposes, todayStr]);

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

        {syncError && (
          <SyncErrorBanner message={syncError} onClose={onClearSyncError} />
        )}

        {/* Fixed toast: stays visible above modals (e.g. schedule edit). */}
        <div
          className="pointer-events-none fixed left-1/2 top-4 z-[var(--z-toast)] w-full max-w-xl -translate-x-1/2 px-4 sm:top-5"
          aria-hidden={!toast}
        >
          <div
            className={`grid transition-[grid-template-rows,opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
              toast ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
            }`}
            style={{ gridTemplateRows: toast ? '1fr' : '0fr' }}
          >
            <div className="overflow-hidden">
              <div
                role={toast ? (toast.tone === 'error' ? 'alert' : 'status') : undefined}
                aria-live={toast?.tone === 'error' ? 'assertive' : 'polite'}
                aria-atomic="true"
                className={`pointer-events-auto flex animate-fade items-start gap-2 rounded-xl p-3 text-sm font-medium shadow-lg ring-1 ${
                  toast?.tone === 'error'
                    ? 'bg-red-50 text-red-800 ring-red-200/70'
                    : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
                }`}
              >
                {toast?.tone === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                )}
                <span>{toast?.message || '\u00A0'}</span>
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'bookings' && (
          <KpiCards
            config={config}
            pendingCount={pendingCount}
            statusBreakdown={statusBreakdown}
            purposeBreakdown={purposeBreakdown}
            activeTab={activeTab}
            statusFilter={statusFilter}
            registrationTrend={registrationTrend}
            upcomingLoad={upcomingLoad}
            isLoading={isAuthenticated && !adminDataReady}
            onShowPending={() => {
              setActiveTab('bookings');
              setStatusFilter('pending');
              setSearchQuery('');
            }}
          />
        )}

        <div className="pt-0 sm:pt-0">
          <AdminTabs
            activeTab={activeTab}
            bookingsCount={bookings.length}
            pendingCount={pendingCount}
            onSelect={setActiveTab}
            onCreateBooking={() => setIsCreateOpen(true)}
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
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              sortBy={bookingSortBy}
              onSortByChange={setBookingSortBy}
              onUpdateBookingStatus={onUpdateBookingStatus}
              onUpdateBookingSchedule={handleUpdateBookingSchedule}
              onOpenCalendar={() => setActiveTab('calendar')}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab config={config} bookings={bookings} isLoading={!adminDataReady} />
          )}

          {activeTab === 'emails' && (
            <EmailsTab
              localConfig={localConfig}
              setLocalConfig={setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              onSendTestEmail={onSendTestEmail}
              hasUnsavedChanges={hasUnsavedConfigChanges}
              dataMode={dataMode}
              isLoading={!adminDataReady}
            />
          )}

          {activeTab === 'config' && (
            <ConfigTab
              localConfig={localConfig}
              setLocalConfig={setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              hasUnsavedChanges={hasUnsavedConfigChanges}
              dataMode={dataMode}
              isLoading={!adminDataReady}
            />
          )}

          {activeTab === 'sheets' && (
            <SheetsTab
              localConfig={localConfig}
              setLocalConfig={setLocalConfig}
              onUpdateConfig={onUpdateConfig}
              hasUnsavedChanges={hasUnsavedConfigChanges}
              isLoading={!adminDataReady}
            />
          )}
        </div>
      </div>

      {/* One manual-booking action for the whole dashboard; modals (z-50) cover it. */}
      {!adminDataReady ? (
        <Skeleton
          className="fixed right-4 z-30 hidden h-14 w-14 rounded-full sm:right-6 md:bottom-safe-fab md:block"
          aria-label="Memuat aksi reservasi"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          aria-label="Tambah reservasi manual"
          title="Tambah reservasi manual"
          className="fixed right-4 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-brand-primary text-white shadow-fab ring-1 ring-white/20 transition-[transform,background-color,box-shadow] duration-150 hover:bg-brand-dark hover:shadow-fab-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:right-6 md:bottom-safe-fab md:flex motion-reduce:transition-none"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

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
