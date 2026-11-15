import React from 'react';
import {
  Calendar as CalendarIcon,
  CalendarCheck,
  Database,
  Mail,
  Settings
} from 'lucide-react';
import type { AdminTabId } from '../types';
import { Tabs } from '../../ui/Tabs';

interface AdminTabsProps {
  activeTab: AdminTabId;
  bookingsCount: number;
  pendingCount: number;
  onSelect: (tab: AdminTabId) => void;
}

export const AdminTabs: React.FC<AdminTabsProps> = ({
  activeTab,
  bookingsCount,
  pendingCount,
  onSelect
}) => {
  const tabs = [
    { id: 'bookings' as const, label: 'Daftar Reservasi', count: bookingsCount, badge: pendingCount, icon: CalendarIcon },
    { id: 'calendar' as const, label: 'Kalender & Kepadatan', icon: CalendarCheck },
    { id: 'emails' as const, label: 'Template Email Notifikasi', icon: Mail },
    { id: 'config' as const, label: 'Konfigurasi Sistem', icon: Settings },
    { id: 'sheets' as const, label: 'Google Sheets & Script', icon: Database }
  ];

  return (
    <Tabs
      selectedKey={activeTab}
      onSelectionChange={(key) => onSelect(key as AdminTabId)}
      className="mb-6"
    >
      <Tabs.ListContainer className="overflow-x-auto scrollbar-none border-b border-slate-200 pb-1">
        <Tabs.List
          aria-label="Navigasi admin"
          className="flex min-w-max flex-nowrap items-center gap-1"
          indicatorClassName="rounded-lg bg-brand-light"
        >
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Tabs.Tab
                key={tab.id}
                id={tab.id}
                className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[var(--outline-offset-tight)] focus-visible:outline-brand-primary ${
                  isActive
                    ? 'text-brand-dark'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 bg-brand-primary text-white rounded-full text-xs font-bold">
                    {tab.badge}
                  </span>
                )}
                {tab.count !== undefined && tab.badge === 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-xs ${isActive ? 'bg-white/70 text-brand-dark' : 'bg-slate-100 text-slate-600'}`}>
                    {tab.count}
                  </span>
                )}
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
};
