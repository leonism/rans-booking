import React, { useEffect, useId, useRef } from 'react';
import { ArrowRight, Calendar, Command, CornerDownLeft, LogOut, Plus, RefreshCw, Search, Settings, Sheet, History, Mail, Download, Keyboard } from 'lucide-react';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import type { SearchGroup, SearchItem } from '@/src/components/admin/search/searchIndex';
import { useI18n } from '@/src/i18n/LanguageContext';

interface GlobalSearchPaletteProps {
  open: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  groups: SearchGroup[];
  flatItems: SearchItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onMoveActive: (direction: 1 | -1) => void;
  onSelectActive: () => void;
  onSelectItem: (item: SearchItem) => void;
  onClose: () => void;
  onViewAllBookings?: () => void;
}

const STATUS_DOT: Record<string, string> = {
  pending: 'bg-amber-500',
  approved: 'bg-emerald-600',
  declined: 'bg-slate-500',
  completed: 'bg-blue-500',
  cancelled: 'bg-red-500',
  no_show: 'bg-orange-500'
};

function itemIcon(item: SearchItem) {
  if (item.kind === 'booking') return Search;
  if (item.kind === 'navigation') {
    if (item.target.type === 'config-subtab') return Settings;
    switch (item.target.tab) {
      case 'bookings': return Search;
      case 'calendar': return Calendar;
      case 'logs': return History;
      case 'reservation': return Settings;
      case 'notifications': return Settings;
      case 'settings': return Settings;
      case 'access': return Settings;
      case 'profile': return Settings;
      default: return ArrowRight;
    }
  }
  switch (item.actionId) {
    case 'create-booking': return Plus;
    case 'refresh': return RefreshCw;
    case 'export-csv': return Download;
    case 'keyboard-shortcuts': return Keyboard;
    case 'logout': return LogOut;
    default: return ArrowRight;
  }
}

export const GlobalSearchPalette: React.FC<GlobalSearchPaletteProps> = ({
  open,
  query,
  onQueryChange,
  groups,
  flatItems,
  activeIndex,
  onActiveIndexChange,
  onMoveActive,
  onSelectActive,
  onSelectItem,
  onClose,
  onViewAllBookings
}) => {
  const { t } = useI18n();
  const dialogRef = useDialogA11y<HTMLDivElement>(open, onClose);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listId = useId();
  const activeItem = flatItems[activeIndex];
  const activeId = activeItem ? `${listId}-${activeItem.id}` : undefined;

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open || !activeId) return;
    const el = document.getElementById(activeId);
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, activeId]);

  if (!open) return null;

  const hasQuery = query.trim().length > 0;
  const hasResults = groups.length > 0;
  const bookingGroup = groups.find((g) => g.id === 'bookings');

  let flatCursor = -1;

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-900/45 p-4 sm:p-6 md:p-[10vh]"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={String(t('admin.a11y.searchGlobal'))}
        className="mx-auto flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200/80 outline-none"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            data-autofocus
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                onMoveActive(1);
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                onMoveActive(-1);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                onSelectActive();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              }
            }}
            placeholder={String(t('admin.search.placeholder'))}
            aria-label={String(t('admin.a11y.searchGlobal'))}
            aria-controls={listId}
            aria-activedescendant={activeId}
            aria-autocomplete="list"
            role="combobox"
            aria-expanded={hasResults}
            className="h-10 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-500 outline-none sm:text-[length:var(--text-15)]"
          />
          <kbd className="hidden shrink-0 rounded-md bg-slate-100 px-2 py-1 font-mono text-[length:var(--text-11)] text-slate-500 ring-1 ring-slate-200 sm:inline-flex">Esc</kbd>
        </div>

        <div id={listId} role="listbox" aria-label={String(t('admin.a11y.searchResults'))} className="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
          {!hasQuery && (
            <div className="px-3 py-8 text-center">
              <div className="mx-auto mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                <Command className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-slate-700">{String(t('admin.search.emptyTitle'))}</p>
              <p className="mt-1 text-[clamp(11px,2.9vw,12px)] leading-relaxed text-slate-500">
                {String(t('admin.search.emptyTry'))}
              </p>
              <p className="mt-1 text-[clamp(10px,2.6vw,11px)] leading-relaxed text-slate-500">
                {String(t('admin.search.emptyFilter'))} <code className="rounded bg-slate-100 px-1 py-0.5">leo status:selesai</code>, <code className="rounded bg-slate-100 px-1 py-0.5">email:budi</code>, <code className="rounded bg-slate-100 px-1 py-0.5">wa:0812</code>
              </p>
            </div>
          )}

          {hasQuery && !hasResults && (
            <div className="px-3 py-8 text-center text-sm text-slate-500">
              {String(t('admin.search.noResults', { query }))}
            </div>
          )}

          {groups.map((group) => (
            <div key={group.id} className="mb-2 last:mb-0">
              <div className="px-2 py-1.5 text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-500">
                {group.label}
              </div>
              <ul role="group" aria-label={group.label} className="space-y-0.5">
                {group.items.map((item) => {
                  flatCursor += 1;
                  const index = flatCursor;
                  const isActive = index === activeIndex;
                  const Icon = itemIcon(item);
                  const disabled = item.kind === 'action' && !!item.disabled;
                  return (
                    <li key={item.id} role="none">
                      <button
                        id={`${listId}-${item.id}`}
                        role="option"
                        aria-selected={isActive}
                        aria-disabled={disabled || undefined}
                        type="button"
                        disabled={disabled}
                        onMouseEnter={() => onActiveIndexChange(index)}
                        onClick={() => onSelectItem(item)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                          isActive ? 'bg-brand-light/70 text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
                      >
                        <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isActive ? 'bg-white text-brand-dark shadow-sm' : 'bg-slate-100 text-slate-500'}`}>
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium">{item.title}</span>
                            {item.kind === 'booking' && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[length:var(--text-10)] font-medium text-slate-600">
                                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[item.status] || 'bg-slate-400'}`} aria-hidden="true" />
                                {item.statusLabel}
                              </span>
                            )}
                          </span>
                          {item.subtitle && <span className="block truncate text-xs text-slate-500">{item.subtitle}</span>}
                          {item.kind === 'booking' && item.contactLabel && (
                            <span className="block truncate text-[length:var(--text-11)] text-slate-500">{item.contactLabel}</span>
                          )}
                        </span>
                        {isActive && !disabled && <CornerDownLeft className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {group.id === 'bookings' && bookingGroup && onViewAllBookings && (
                <button
                  type="button"
                  onClick={onViewAllBookings}
                  className="mt-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-brand-dark hover:bg-brand-light/50"
                >
                  <span>{String(t('admin.search.viewAll'))}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200/80 px-4 py-2.5 text-[length:var(--text-11)] text-slate-500">
          <span className="inline-flex items-center gap-1"><kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono ring-1 ring-slate-200">↑↓</kbd> {String(t('admin.search.hintNav'))}</span>
          <span className="inline-flex items-center gap-1"><kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono ring-1 ring-slate-200">Enter</kbd> {String(t('admin.search.hintSelect'))}</span>
          <span className="inline-flex items-center gap-1"><kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono ring-1 ring-slate-200">Esc</kbd> {String(t('admin.search.hintClose'))}</span>
          <span className="ml-auto hidden sm:inline-flex items-center gap-1"><kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono ring-1 ring-slate-200">Ctrl/⌘ K</kbd> {String(t('admin.search.hintOpen'))}</span>
        </div>
      </div>
    </div>
  );
};
