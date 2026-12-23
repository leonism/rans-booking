import type { ActivityLogEntry, BookingStatusHistoryEntry } from '@/src/types/booking';

export const PAGE_SIZE = 50;
export const EXPORT_LIMIT = 200;

export const ACTION_OPTIONS = [
  'AUTH_LOGIN_SUCCESS',
  'AUTH_LOGIN_FAILED',
  'AUTH_LOGOUT',
  'AUTH_ACCESS_DENIED',
  'AUTH_SESSION_REVOKED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_SUSPENDED',
  'USER_ACTIVATED',
  'USER_ROLE_CHANGED',
  'USER_DELETED',
  'ROLE_CREATED',
  'ROLE_UPDATED',
  'ROLE_DELETED',
  'SUPERADMIN_CREATED',
  'CONFIG_UPDATE',
  'BOOKING_CREATE',
  'STATUS_CHANGE',
  'SCHEDULE_CHANGE',
  'EMAIL_PENDING_REGISTRATION',
  'EMAIL_APPROVAL',
  'EMAIL_SCHEDULE_CHANGE',
  'EMAIL_CANCELLATION',
  'EMAIL_REJECTION',
  'EMAIL_REMINDER',
  'EMAIL_THANK_YOU',
  'EMAIL_TEST',
  'SLA_REMINDER',
  'DAILY_DIGEST',
  'AUDIT_PRUNE',
  'WEBHOOK_TEST',
  'INIT',
  'KEY_ROTATION'
];

export type ActivityLogLang = 'id' | 'en';

export const ACTION_LABELS: Record<string, string> = {
  AUTH_LOGIN_SUCCESS: 'Login berhasil',
  AUTH_LOGIN_FAILED: 'Login gagal',
  AUTH_LOGOUT: 'Logout',
  AUTH_ACCESS_DENIED: 'Akses ditolak',
  AUTH_SESSION_REVOKED: 'Sesi dicabut',
  USER_CREATED: 'Akun dibuat',
  USER_UPDATED: 'Akun diperbarui',
  USER_SUSPENDED: 'Akun dinonaktifkan',
  USER_ACTIVATED: 'Akun diaktifkan',
  USER_ROLE_CHANGED: 'Role akun diubah',
  USER_DELETED: 'Akun dihapus',
  ROLE_CREATED: 'Role dibuat',
  ROLE_UPDATED: 'Role diperbarui',
  ROLE_DELETED: 'Role dihapus',
  SUPERADMIN_CREATED: 'Super Admin dibuat',
  ADMIN_LOGIN: 'Login admin (legacy)',
  CONFIG_UPDATE: 'Ubah konfigurasi',
  BOOKING_CREATE: 'Reservasi dibuat',
  STATUS_CHANGE: 'Perubahan status',
  SCHEDULE_CHANGE: 'Perubahan jadwal',
  EMAIL_PENDING_REGISTRATION: 'Email registrasi masuk',
  EMAIL_APPROVAL: 'Email jadwal disetujui',
  EMAIL_SCHEDULE_CHANGE: 'Email perubahan jadwal',
  EMAIL_CANCELLATION: 'Email pembatalan jadwal',
  EMAIL_REJECTION: 'Email jadwal ditolak',
  EMAIL_REMINDER: 'Email pengingat (reminder)',
  EMAIL_THANK_YOU: 'Email terima kasih (post-visit)',
  EMAIL_TEST: 'Uji email',
  SLA_REMINDER: 'Pengingat SLA',
  DAILY_DIGEST: 'Ringkasan harian',
  AUDIT_PRUNE: 'Pembersihan log',
  AUTH_FAILED: 'Login gagal',
  AUTH_LOCKOUT: 'Login terkunci',
  WEBHOOK_TEST: 'Uji webhook',
  INIT: 'Inisialisasi',
  KEY_ROTATION: 'Rotasi kunci'
};

export const ACTION_LABELS_EN: Record<string, string> = {
  AUTH_LOGIN_SUCCESS: 'Login successful',
  AUTH_LOGIN_FAILED: 'Login failed',
  AUTH_LOGOUT: 'Logout',
  AUTH_ACCESS_DENIED: 'Access denied',
  AUTH_SESSION_REVOKED: 'Session revoked',
  USER_CREATED: 'Account created',
  USER_UPDATED: 'Account updated',
  USER_SUSPENDED: 'Account suspended',
  USER_ACTIVATED: 'Account activated',
  USER_ROLE_CHANGED: 'Account role changed',
  USER_DELETED: 'Account deleted',
  ROLE_CREATED: 'Role created',
  ROLE_UPDATED: 'Role updated',
  ROLE_DELETED: 'Role deleted',
  SUPERADMIN_CREATED: 'Super Admin created',
  ADMIN_LOGIN: 'Admin login (legacy)',
  CONFIG_UPDATE: 'Update configuration',
  BOOKING_CREATE: 'Booking created',
  STATUS_CHANGE: 'Status change',
  SCHEDULE_CHANGE: 'Schedule change',
  EMAIL_PENDING_REGISTRATION: 'Registration email received',
  EMAIL_APPROVAL: 'Booking approval email',
  EMAIL_SCHEDULE_CHANGE: 'Schedule change email',
  EMAIL_CANCELLATION: 'Booking cancellation email',
  EMAIL_REJECTION: 'Booking rejection email',
  EMAIL_REMINDER: 'Reminder email',
  EMAIL_THANK_YOU: 'Thank-you email (post-visit)',
  EMAIL_TEST: 'Test email',
  SLA_REMINDER: 'SLA reminder',
  DAILY_DIGEST: 'Daily summary',
  AUDIT_PRUNE: 'Log cleanup',
  AUTH_FAILED: 'Login failed',
  AUTH_LOCKOUT: 'Login locked',
  WEBHOOK_TEST: 'Webhook test',
  INIT: 'Initialization',
  KEY_ROTATION: 'Key rotation'
};

export const STATUS_LABELS: Record<string, string> = {
  sent: 'Terkirim',
  skipped: 'Dilewati',
  failed: 'Gagal',
  success: 'Sukses',
  failure: 'Gagal'
};

export const STATUS_LABELS_EN: Record<string, string> = {
  sent: 'Sent',
  skipped: 'Skipped',
  failed: 'Failed',
  success: 'Success',
  failure: 'Failed'
};

export const OUTCOME_OPTIONS = ['', 'success', 'failure', 'skipped'];
export const TARGET_TYPE_OPTIONS = ['', 'booking', 'user', 'role', 'config', 'session', 'permission', 'integration', 'system'];

export function actionLabel(action: string, lang: ActivityLogLang = 'id'): string {
  const labels = lang === 'en' ? ACTION_LABELS_EN : ACTION_LABELS;
  return labels[action] || action || '-';
}

export function statusLabel(status?: string, lang: ActivityLogLang = 'id'): string {
  const key = String(status || '').trim().toLowerCase();
  const labels = lang === 'en' ? STATUS_LABELS_EN : STATUS_LABELS;
  return labels[key] || (status ? String(status) : '-');
}

export function outcomeBadgeClass(outcome?: string): string {
  const key = String(outcome || '').trim().toLowerCase();
  if (key === 'success' || key === 'sent') return 'bg-emerald-50 text-emerald-700 ring-emerald-200/70';
  if (key === 'failure' || key === 'failed') return 'bg-red-50 text-red-700 ring-red-200/70';
  if (key === 'skipped') return 'bg-amber-50 text-amber-700 ring-amber-200/70';
  return 'bg-slate-100 text-slate-600 ring-slate-200/70';
}

export function formatTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || '-';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy}-${hh}.${min}`;
}

const LIFECYCLE_DETAIL_LABELS_EN: Record<string, string> = {
  'Registrasi Masuk': 'Registration received',
  'Jadwal Disetujui': 'Schedule approved',
  'Perubahan Jadwal': 'Schedule changed',
  'Batal Jadwal': 'Schedule cancelled',
  'Jadwal Ditolak': 'Schedule declined',
  'Pengingat (Reminder)': 'Reminder',
  'Terima Kasih (Post-Visit)': 'Thank you (post-visit)'
};

const LIFECYCLE_REASON_PREFIXES_EN: Array<[string, string]> = [
  ['Subjek: ', 'Subject: '],
  ['Gagal kirim: ', 'Send failed: ']
];

const LIFECYCLE_REASON_EXACT_EN: Record<string, string> = {
  'Email penerima tidak valid/kosong': 'Invalid/empty recipient email',
  'Notifikasi event dinonaktifkan': 'Event notification disabled',
  'Notifikasi email pengunjung dinonaktifkan': 'Visitor email notifications disabled',
  'Dilewati oleh admin (skip notification)': 'Skipped by admin (skip notification)',
  'Dilewati oleh pengunjung (skip notification)': 'Skipped by visitor (skip notification)'
};

function translateLifecycleReason(reason: string): string {
  const exact = LIFECYCLE_REASON_EXACT_EN[reason];
  if (exact) return exact;
  for (const [prefix, replacement] of LIFECYCLE_REASON_PREFIXES_EN) {
    if (reason.startsWith(prefix)) return replacement + reason.slice(prefix.length);
  }
  return reason;
}

/** Translates known legacy Indonesian log detail templates for display only. */
export function formatLogDetails(details: string | undefined, lang: ActivityLogLang = 'id'): string {
  const raw = String(details ?? '');
  if (lang !== 'en' || !raw) return raw;
  const lifecycle = raw.match(
    /^(Registrasi Masuk|Jadwal Disetujui|Perubahan Jadwal|Batal Jadwal|Jadwal Ditolak|Pengingat \(Reminder\)|Terima Kasih \(Post-Visit\)) untuk ([\s\S]+?) \(booking ([^,]+), kunjungan ([^)]+)\)(?: — ([\s\S]+))?$/
  );
  if (lifecycle) {
    const [, label, name, bookingId, visitDate, reason] = lifecycle;
    const translated = `${LIFECYCLE_DETAIL_LABELS_EN[label]} for ${name} (booking ${bookingId}, visit ${visitDate})`;
    return reason ? `${translated} — ${translateLifecycleReason(reason)}` : translated;
  }
  return translateLifecycleReason(raw);
}

function parseHistoryMeta(raw?: string): { status?: string; previousStatus?: string; how?: string; source?: string } {
  const text = String(raw ?? '').trim();
  if (!text) return {};
  try {
    let parsed: unknown = JSON.parse(text);
    if (typeof parsed === 'string') parsed = { status: parsed };
    if (parsed && typeof parsed === 'object') {
      const value = parsed as Record<string, unknown>;
      return {
        status: typeof value.status === 'string' ? value.status : undefined,
        previousStatus: typeof value.previousStatus === 'string' ? value.previousStatus : undefined,
        how: typeof value.how === 'string' ? value.how : undefined,
        source: typeof value.source === 'string' ? value.source : undefined
      };
    }
  } catch {
    if (/^[a-z_]+$/.test(text)) return { status: text };
  }
  return {};
}

/** Derives status progress entries from activity logs, e.g. when the webhook lacks the dedicated history action. */
export function buildStatusHistoryFromLogs(bookingId: string, logs: ActivityLogEntry[]): BookingStatusHistoryEntry[] {
  const id = String(bookingId || '');
  const allowed = new Set(['BOOKING_CREATE', 'BOOKING_CREATED', 'STATUS_CHANGE', 'BOOKING_STATUS_CHANGED']);
  return logs
    .filter((log) => allowed.has(log.action) && (String(log.bookingId || '') === id || String(log.targetId || '') === id))
    .map((log) => {
      const meta = parseHistoryMeta(log.newValue || log.details);
      const prev = parseHistoryMeta(log.previousValue);
      const status = meta.status || (log.action === 'BOOKING_CREATE' || log.action === 'BOOKING_CREATED' ? 'pending' : '');
      return {
        id: String(log.id || ''),
        timestamp: String(log.timestamp || ''),
        action: log.action,
        status,
        previousStatus: prev.status || meta.previousStatus || '',
        actor: String(log.actor || ''),
        how: meta.how || '',
        source: meta.source || '',
        details: String(log.details || '')
      };
    })
    .sort((a, b) => String(a.timestamp).localeCompare(String(b.timestamp)));
}

export function formatLogEntryText(log: ActivityLogEntry, lang: ActivityLogLang = 'id'): string {
  const actor = log.actorDisplayName || log.actor || '-';
  const actorMeta = [log.actorEmail ? `<${log.actorEmail}>` : '', log.actorRole ? `(${log.actorRole})` : '']
    .filter(Boolean)
    .join(' ');
  const outcome = log.outcome || (log.status ? (log.status === 'failed' ? 'failure' : log.status === 'sent' ? 'success' : log.status) : '');
  const target = [log.targetType, log.targetId || log.bookingId].filter(Boolean).join(': ');
  const labels = lang === 'en'
    ? { time: 'Time', action: 'Action', actor: 'Actor', target: 'Target', outcome: 'Outcome', detail: 'Detail', actorId: 'Actor ID', requestId: 'Request ID', ip: 'IP', userAgent: 'User Agent', previous: 'Previous', new: 'New' }
    : { time: 'Waktu', action: 'Aksi', actor: 'Aktor', target: 'Target', outcome: 'Outcome', detail: 'Detail', actorId: 'Actor ID', requestId: 'Request ID', ip: 'IP', userAgent: 'User Agent', previous: 'Previous', new: 'New' };
  const lines = [
    `${labels.time}: ${formatTimestamp(log.timestamp)}`,
    `${labels.action}: ${actionLabel(log.action, lang)}`,
    `${labels.actor}: ${[actor, actorMeta].filter(Boolean).join(' ')}`
  ];
  if (target) lines.push(`${labels.target}: ${target}`);
  if (outcome) lines.push(`${labels.outcome}: ${statusLabel(outcome, lang)}`);
  lines.push(`${labels.detail}: ${formatLogDetails(log.details, lang) || '-'}`);
  if (log.actorUserId) lines.push(`${labels.actorId}: ${log.actorUserId}`);
  if (log.requestId) lines.push(`${labels.requestId}: ${log.requestId}`);
  if (log.ipAddress) lines.push(`${labels.ip}: ${log.ipAddress}`);
  if (log.userAgent) lines.push(`${labels.userAgent}: ${log.userAgent}`);
  if (log.previousValue) lines.push(`${labels.previous}: ${log.previousValue}`);
  if (log.newValue) lines.push(`${labels.new}: ${log.newValue}`);
  return lines.join('\n');
}

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function downloadLogsCsv(logs: ActivityLogEntry[], lang: ActivityLogLang = 'id') {
  const headers = lang === 'en'
    ? [
        'ID', 'Time', 'Action', 'Actor', 'Actor Email', 'Actor Role', 'Actor User ID',
        'Booking ID', 'Target Type', 'Target ID', 'Status', 'Outcome',
        'Previous Value', 'New Value', 'Request ID', 'IP', 'User Agent', 'Detail'
      ]
    : [
        'ID', 'Waktu', 'Aksi', 'Aktor', 'Email Aktor', 'Role Aktor', 'User ID Aktor',
        'Booking ID', 'Target Type', 'Target ID', 'Status', 'Outcome',
        'Previous Value', 'New Value', 'Request ID', 'IP', 'User Agent', 'Detail'
      ];
  const rows = logs.map((log) => [
    log.id,
    log.timestamp,
    log.action,
    log.actor,
    log.actorEmail || '',
    log.actorRole || '',
    log.actorUserId || '',
    log.bookingId || '',
    log.targetType || '',
    log.targetId || '',
    log.status || '',
    log.outcome || '',
    log.previousValue || '',
    log.newValue || '',
    log.requestId || '',
    log.ipAddress || '',
    log.userAgent || '',
    formatLogDetails(log.details, lang)
  ]);
  const csv = '\ufeff' + [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  a.href = url;
  a.download = `${lang === 'en' ? 'activity-log' : 'log-aktivitas'}-rans-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface Filters {
  search: string;
  action: string;
  actor: string;
  from: string;
  to: string;
  outcome: string;
  targetType: string;
}

export const EMPTY_FILTERS: Filters = { search: '', action: '', actor: '', from: '', to: '', outcome: '', targetType: '' };

export function truncate(text: string, max = 80): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}
