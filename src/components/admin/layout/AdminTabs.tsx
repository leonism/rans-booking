import React from 'react';
import {
  Calendar as CalendarIcon,
  CalendarCheck,
  Settings,
  Database,
  Mail
} from 'lucide-react';
import type { AdminTabId } from '../types';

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
    <div
      className="flex items-center gap-1 border-b border-slate-200 mb-6 overflow-x-auto pb-1 scrollbar-none"
      role="tablist"
      aria-label="Navigasi admin"
    >
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.id)}
            className={`px-3 py-2 text-xs font-semibold rounded-lg transition-[color,background-color] duration-150 whitespace-nowrap flex items-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D81B60] ${
              isActive
                ? 'text-[#C2185B] bg-[#FCE4EC]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
            {tab.badge !== undefined && tab.badge > 0 && (
              <span className="px-1.5 py-0.2 bg-[#D81B60] text-white rounded-full text-xs font-bold">
                {tab.badge}
              </span>
            )}
            {tab.count !== undefined && tab.badge === 0 && (
              <span className="px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded-full text-xs">
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
