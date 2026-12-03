import type { DataMode } from '@/src/types/booking';
import { PERMISSION_CATALOG } from '@/src/data/rbac';

export function formatDate(value?: string): string {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  // id-ID short time uses "13.51"; normalize to "13:51" for readability.
  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).replace(/(\d{1,2})\.(\d{2})(?!\d)/, '$1:$2');
}

export function getInitials(name?: string, email?: string): string {
  const source = String(name || '').trim() || String(email || '').trim();
  if (!source) return '?';
  const parts = source.split(/[\s._@-]+/).filter(Boolean);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('');
  return initials || source.slice(0, 2).toUpperCase();
}

export function groupPermissions(): Array<{ group: string; items: typeof PERMISSION_CATALOG }> {
  const map = new Map<string, typeof PERMISSION_CATALOG>();
  for (const p of PERMISSION_CATALOG) {
    const list = map.get(p.group) || [];
    list.push(p);
    map.set(p.group, list);
  }
  return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
}

export const PERMISSION_GROUPS = groupPermissions();

export type Notice = { tone: 'success' | 'error'; message: string; undoLabel?: string; onUndo?: () => void | Promise<void> } | null;

export const DATA_MODE_LABEL: Record<DataMode, string> = {
  webhook: 'Google Sheets / Apps Script',
  api: 'Server lokal',
  local: 'Mode lokal (browser)'
};

export function getConnectionHealth(dataMode: DataMode | null | undefined, lastSyncedAt: number | null | undefined, syncError?: string): 'good' | 'warning' | 'bad' | null {
  if (dataMode !== 'webhook') return null;
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const message = String(syncError || '').toLowerCase();
  const disconnectedPattern = /\b(timeout|timed out|melebihi batas waktu|gagal terhubung|tidak dapat terhubung|tidak dapat memuat data terbaru|tidak dapat dihubungi|network|offline|failed to fetch|load failed|fetch failed|econn|enotfound|etimedout|cors)\b/i;
  if (isOffline || disconnectedPattern.test(message)) return 'bad';
  if (message.trim()) return 'warning';
  if (!lastSyncedAt) return 'warning';
  return 'good';
}

export const HEALTH_CLASS = {
  good: { outer: 'bg-emerald-500/30', inner: 'bg-emerald-500', label: 'Koneksi stabil' },
  warning: { outer: 'bg-amber-500/30', inner: 'bg-amber-500', label: 'Ada kendala koneksi' },
  bad: { outer: 'bg-red-500/30', inner: 'bg-red-500', label: 'Koneksi terputus' }
} as const;
