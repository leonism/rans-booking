import { useEffect, useMemo, useRef, useState } from 'react';
import type { NewBookingInput, SubmitBookingResult, SystemConfig } from '@/src/types/booking';
import type { AdminTabId } from '@/src/components/admin/types';
import { normalizeConfigDraft, useConfigDraft } from '@/src/components/admin/hooks/useConfigDraft';
import type { BookingSortId } from '@/src/components/admin/bookings/BookingToolbar';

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

function initialTabFromUrl(): AdminTabId {
  if (typeof window === 'undefined') return 'bookings';
  const tab = new URLSearchParams(window.location.search).get('tab');
  const allowed: AdminTabId[] = ['bookings', 'calendar', 'reservation', 'notifications', 'logs', 'access', 'settings', 'profile'];
  return allowed.includes(tab as AdminTabId) ? (tab as AdminTabId) : 'bookings';
}

interface UseAdminDashboardStateArgs {
  config: SystemConfig;
  onCreateBooking: (data: NewBookingInput) => Promise<SubmitBookingResult>;
  onUpdateBookingSchedule: (id: string, visitDate: string, timeSlotStart: string, skipNotification?: boolean) => Promise<SubmitBookingResult>;
}

/**
 * Dashboard-level UI state: active tab, persisted booking filters, the manual
 * booking modal, toast lifecycle, and the shared editable config draft.
 */
export function useAdminDashboardState({
  config,
  onCreateBooking,
  onUpdateBookingSchedule
}: UseAdminDashboardStateArgs) {
  const initialPrefs = loadBookingPrefs();

  const [activeTab, setActiveTab] = useState<AdminTabId>(initialTabFromUrl);

  useEffect(() => {
    const handler = (event: Event) => {
      const tab = (event as CustomEvent<string>).detail;
      const allowed: AdminTabId[] = ['bookings', 'calendar', 'reservation', 'notifications', 'logs', 'access', 'settings', 'profile'];
      if (allowed.includes(tab as AdminTabId)) {
        setActiveTab(tab as AdminTabId);
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('tab', tab);
          window.history.replaceState(null, '', url.toString());
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('rans:open-admin-tab', handler as EventListener);
    return () => window.removeEventListener('rans:open-admin-tab', handler as EventListener);
  }, []);
  const [searchQuery, setSearchQuery] = useState<string>(initialPrefs.searchQuery ?? '');
  const [statusFilter, setStatusFilter] = useState<string>(initialPrefs.statusFilter ?? 'all');
  const [bookingSortBy, setBookingSortBy] = useState<BookingSortId>(
    (initialPrefs.sortBy as BookingSortId) || 'created_desc'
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

  const { localConfig, setLocalConfig } = useConfigDraft(config);

  const hasUnsavedConfigChanges = useMemo(
    () =>
      JSON.stringify(normalizeConfigDraft(localConfig)) !== JSON.stringify(normalizeConfigDraft(config)),
    [localConfig, config]
  );

  const resetLocalConfig = () => setLocalConfig(normalizeConfigDraft(config));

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

  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    bookingSortBy,
    setBookingSortBy,
    isCreateOpen,
    setIsCreateOpen,
    toast,
    showToast,
    localConfig,
    setLocalConfig,
    resetLocalConfig,
    hasUnsavedConfigChanges,
    handleCreateBooking,
    handleUpdateBookingSchedule
  };
}

export type AdminDashboardState = ReturnType<typeof useAdminDashboardState>;
