import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import type { AdminTabId } from '@/src/components/admin/types';
import { buildBookingItems, buildFeatureItems, type ConfigSubTabId, type SearchItem } from '@/src/components/admin/search/searchIndex';
import { useGlobalSearch } from '@/src/components/admin/search/useGlobalSearch';
import { useAdminKeyboardShortcuts } from '@/src/components/admin/hooks/useAdminKeyboardShortcuts';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface UseAdminDashboardShellArgs {
  config: SystemConfig;
  bookings: Booking[];
  hasPermission?: (permission: string) => boolean;
  adminRole?: string;
  onRefresh?: () => void | Promise<void>;
  onLogout?: () => void;
  state: {
    activeTab: AdminTabId;
    setActiveTab: (tab: AdminTabId) => void;
    setIsCreateOpen: (open: boolean) => void;
    setStatusFilter: (v: string) => void;
    setSearchQuery: (v: string) => void;
  };
}

export function useAdminDashboardShell({ config, bookings, hasPermission, adminRole = 'owner', onRefresh, onLogout, state }: UseAdminDashboardShellArgs) {
  const tr = useAdminGlossary();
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
    if (can('config.view')) tabs.push('reservation');
    if (can('config.view') || can('emails.view')) tabs.push('notifications');
    if (can('audit.view')) tabs.push('logs');
    if (can('users.view') || can('roles.view')) tabs.push('access');
    if (can('config.view')) tabs.push('settings');
    tabs.push('profile'); // always available for logged-in admin
    return tabs.length ? tabs : ['bookings'];
  }, [can]);

  useEffect(() => {
    if (!allowedTabs.includes(state.activeTab)) state.setActiveTab(allowedTabs[0]);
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
    onSelectTab: (tab) => { if (allowedTabs.includes(tab)) state.setActiveTab(tab); }
  });

  const featureItems = useMemo(
    () => buildFeatureItems({
      adminRole: isReadOnly ? 'viewer' : 'owner',
      canRefresh: !!onRefresh,
      canLogout: !!onLogout,
      canExportCsv: can('bookings.export') && bookings.length > 0,
      tr
    }),
    [can, isReadOnly, onRefresh, onLogout, bookings.length, tr]
  );

  const bookingItems = useMemo(() => buildBookingItems(bookings, config), [bookings, config]);
  const searchItems = useMemo(() => [...bookingItems, ...featureItems], [bookingItems, featureItems]);

  const handleSearchSelect = useCallback((item: SearchItem) => {
    if (item.kind === 'booking') {
      state.setActiveTab('bookings');
      setRequestedBookingId(item.bookingId);
      return;
    }
    if (item.kind === 'navigation') {
      if (item.target.type === 'tab') { state.setActiveTab(item.target.tab); return; }
      const tabBySub: Record<string, AdminTabId> = {
        availability: 'reservation', reservation: 'reservation', quota: 'reservation', identity: 'reservation',
        notifications: 'notifications', emails: 'notifications',
        public: 'settings', 'public-whatsapp': 'settings', 'profile-contact': 'settings', 'security-display': 'settings', sheets: 'settings',
      };
      state.setActiveTab(tabBySub[item.target.subtab] || 'settings');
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
        if (!can('bookings.export')) break;
        state.setActiveTab('bookings');
        window.requestAnimationFrame(() => {
          const exportBtn = Array.from(document.querySelectorAll<HTMLButtonElement>('button')).find((btn) => btn.textContent?.includes('Ekspor CSV'));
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
  }, [state, can, canCreateBooking, onRefresh, onLogout, shortcuts]);

  const globalSearch = useGlobalSearch({ items: searchItems, onSelect: handleSearchSelect });
  toggleSearchRef.current = globalSearch.toggle;
  openSearchRef.current = globalSearch.openPalette;

  useEffect(() => {
    const configTabs = ['reservation', 'notifications', 'settings'];
    if (!configTabs.includes(state.activeTab) || !requestedConfigSectionId) return;
    let cancelled = false;
    const tryScroll = (attempt = 0) => {
      if (cancelled) return;
      const el = document.getElementById(requestedConfigSectionId);
      if (el) {
        const section = el.closest('section[data-config-section]') ?? el;
        const toggle = section.querySelector<HTMLButtonElement>('button[aria-expanded="false"]') ?? el.querySelector<HTMLButtonElement>('button[aria-expanded="false"]');
        if (toggle) toggle.click();
        window.requestAnimationFrame(() => { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        setRequestedConfigSectionId(null);
        return;
      }
      if (attempt < 10) window.setTimeout(() => tryScroll(attempt + 1), 60);
      else setRequestedConfigSectionId(null);
    };
    window.requestAnimationFrame(() => tryScroll(0));
    return () => { cancelled = true; };
  }, [state.activeTab, requestedConfigSectionId, requestedConfigSubTab]);

  return {
    can, allowedTabs, canCreateBooking, isReadOnly,
    requestedBookingId, setRequestedBookingId,
    requestedConfigSubTab, setRequestedConfigSubTab,
    globalSearch, shortcuts
  };
}
