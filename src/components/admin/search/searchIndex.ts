import type { AdminRole, Booking, SystemConfig } from '@/src/types/booking';
import type { AdminTabId } from '@/src/components/admin/types';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, formatWhatsappDisplay } from '@/src/utils/date';
import { normalizeDigits, normalizeSearchText, parseSearchQuery, scoreKeywords, scoreTextMatch, tokenizeQuery } from '@/src/components/admin/search/searchUtils';

export type ConfigSubTabId = 'availability' | 'reservation' | 'quota' | 'identity' | 'notifications' | 'public' | 'security-display';

export type SearchNavigationTarget =
  | { type: 'tab'; tab: AdminTabId }
  | { type: 'config-subtab'; subtab: ConfigSubTabId; sectionId?: string };

export type SearchActionId = 'create-booking' | 'refresh' | 'export-csv' | 'keyboard-shortcuts' | 'logout';

export interface SearchItemBase {
  id: string;
  title: string;
  subtitle?: string;
  keywords: string[];
  group: 'bookings' | 'navigation' | 'actions';
}

export interface BookingSearchItem extends SearchItemBase {
  kind: 'booking';
  group: 'bookings';
  bookingId: string;
  status: Booking['status'];
  statusLabel: string;
  dateLabel: string;
  timeLabel: string;
  contactLabel: string;
}

export interface NavigationSearchItem extends SearchItemBase {
  kind: 'navigation';
  group: 'navigation';
  target: SearchNavigationTarget;
}

export interface ActionSearchItem extends SearchItemBase {
  kind: 'action';
  group: 'actions';
  actionId: SearchActionId;
  disabled?: boolean;
}

export type SearchItem = BookingSearchItem | NavigationSearchItem | ActionSearchItem;

export interface SearchGroup<T extends SearchItem = SearchItem> {
  id: T['group'];
  label: string;
  items: T[];
}

const STATUS_LABELS: Record<Booking['status'], { id: string; en: string }> = {
  pending: { id: 'Menunggu', en: 'Pending' },
  approved: { id: 'Disetujui', en: 'Approved' },
  declined: { id: 'Ditolak', en: 'Declined' },
  completed: { id: 'Selesai', en: 'Completed' },
  cancelled: { id: 'Dibatalkan', en: 'Cancelled' },
  no_show: { id: 'Tidak Hadir', en: 'No show' }
};

const CONFIG_SUBTABS: Array<{ id: ConfigSubTabId; label: string; description: string; keywords: string[] }> = [
  {
    id: 'availability',
    label: 'Ketersediaan',
    description: 'Jadwal, slot, hari operasional, dan tanggal tutup',
    keywords: ['availability', 'schedule', 'jadwal', 'slot', 'jam operasional', 'operating hours', 'blocked date', 'tanggal tutup']
  },
  {
    id: 'reservation',
    label: 'Alur Reservasi',
    description: 'Persetujuan, status, auto-approve, dan layanan mandiri',
    keywords: ['reservation flow', 'approval', 'persetujuan', 'auto approve', 'status', 'self service', 'layanan mandiri']
  },
  {
    id: 'quota',
    label: 'Kuota & Batas',
    description: 'Lead time, kuota slot/harian, dan kode booking',
    keywords: ['quota', 'limits', 'kuota', 'batas', 'lead time', 'capacity', 'kapasitas', 'booking code', 'kode']
  },
  {
    id: 'identity',
    label: 'Formulir & Identitas',
    description: 'Profil organisasi, kontak, dan tujuan kunjungan',
    keywords: ['form', 'identity', 'identitas', 'formulir', 'contact', 'kontak', 'purpose', 'tujuan kunjungan', 'organization', 'profil']
  },
  {
    id: 'notifications',
    label: 'Notifikasi & Otomasi',
    description: 'Email, pengingat, SLA, dan kalender',
    keywords: ['notifications', 'automation', 'notifikasi', 'otomasi', 'email', 'reminder', 'pengingat', 'calendar', 'kalender', 'sla']
  },
  {
    id: 'public',
    label: 'Konten Publik',
    description: 'Banner, pesan sukses, tautan, dan konten publik',
    keywords: ['public content', 'konten publik', 'banner', 'success message', 'pesan sukses', 'faq', 'guidelines', 'donation', 'donasi']
  },
  {
    id: 'security-display',
    label: 'Keamanan & Tampilan',
    description: 'Sesi admin, consent, retensi, format tanggal/jam',
    keywords: ['security', 'display', 'keamanan', 'tampilan', 'session', 'sesi', 'consent', 'retention', 'retensi', 'date format', 'time format', 'format tanggal', 'format jam']
  }
];

const CONFIG_SECTIONS: Array<{ id: string; subtab: ConfigSubTabId; title: string; description: string; keywords: string[] }> = [
  { id: 'operating-hours', subtab: 'availability', title: 'Interval Slot & Jam Operasional Default', description: 'Durasi slot, jam buka/tutup default, dan batas hari pemesanan.', keywords: ['interval slot', 'slot duration', 'jam buka', 'jam tutup', 'opening hours', 'closing hours', 'default hours', 'max booking advance days', 'batas pilih tanggal'] },
  { id: 'operating-days', subtab: 'availability', title: 'Hari & Jam Operasional per Hari', description: 'Hari buka dan jam operasional khusus per hari.', keywords: ['operating days', 'hari operasional', 'per day hours', 'jam khusus', 'weekday', 'weekend'] },
  { id: 'time-slot-blockers', subtab: 'availability', title: 'Waktu Blokir', description: 'Blokir rentang waktu tertentu dalam jam operasional.', keywords: ['time blocker', 'waktu blokir', 'break', 'istirahat', 'blocked time'] },
  { id: 'blocked-slot-policy', subtab: 'availability', title: 'Kebijakan Waktu Blokir', description: 'Aturan override untuk slot yang tumpang tindih dengan waktu blokir.', keywords: ['blocked slot policy', 'kebijakan waktu blokir', 'override', 'pengecualian', 'capacity'] },
  { id: 'blocked-dates', subtab: 'availability', title: 'Penutupan & Blokir Tanggal', description: 'Tanggal tutup penuh hari dan blokir rentang jam pada tanggal tertentu.', keywords: ['blocked dates', 'tanggal libur', 'holiday', 'closed date', 'tutup', 'date specific blocker', 'blokir tanggal tertentu', 'blokir jam tanggal', 'partial closure', 'specific date time block', 'penutupan tanggal', 'blokir slot waktu'] },
  { id: 'recurring-blocked-dates', subtab: 'availability', title: 'Pola Penutupan Berulang', description: 'Aturan penutupan berulang berdasarkan hari/bulan.', keywords: ['recurring blocked dates', 'penutupan berulang', 'recurring closure', 'repeat', 'pola'] },

  { id: 'approval-flow', subtab: 'reservation', title: 'Alur Persetujuan & Perubahan Jadwal', description: 'Mode persetujuan dan izin ubah jadwal.', keywords: ['approval flow', 'alur persetujuan', 'manual approval', 'auto confirm', 'schedule edit', 'ubah jadwal'] },
  { id: 'status-transition-rules', subtab: 'reservation', title: 'Aturan Transisi Status', description: 'Aturan alasan wajib dan batas pembatalan status.', keywords: ['status transition', 'transisi status', 'decline reason', 'cancel reason', 'alasan wajib'] },
  { id: 'public-self-service', subtab: 'reservation', title: 'Layanan Mandiri Publik', description: 'Kelola reservasi sendiri dengan ID dan kode konfirmasi.', keywords: ['self service', 'layanan mandiri', 'public cancel', 'public reschedule', 'kode konfirmasi', 'izinkan pembatalan', 'allow cancel', 'batalkan reservasi', 'cancel booking', 'pembatalan', 'izinkan ubah jadwal', 'reschedule booking', 'ubah jadwal publik', 'kelola reservasi sendiri'] },
  { id: 'auto-approve-conditions', subtab: 'reservation', title: 'Auto-approve Kondisional', description: 'Setujui otomatis reservasi yang memenuhi syarat.', keywords: ['auto approve', 'conditional', 'kondisional', 'syarat', 'automatic approval'] },
  { id: 'completion-mode', subtab: 'reservation', title: 'Penyelesaian Reservasi', description: 'Kapan reservasi selesai dan ucapan terima kasih dikirim.', keywords: ['completion mode', 'penyelesaian', 'auto complete', 'selesai', 'thank you'] },

  { id: 'quota-limits', subtab: 'quota', title: 'Batas Waktu & Kuota', description: 'Lead time, kuota per slot/hari, dan pengecualian admin.', keywords: ['lead time', 'batas waktu', 'max visitors per slot', 'max visitors per day', 'kuota', 'capacity override'] },
  { id: 'booking-code', subtab: 'quota', title: 'Kode Reservasi & Konfirmasi', description: 'Awalan ID booking dan kode konfirmasi.', keywords: ['booking code', 'confirmation code', 'kode reservasi', 'kode konfirmasi', 'prefix'] },

  { id: 'profile-contact', subtab: 'identity', title: 'Profil & Kontak', description: 'Informasi organisasi, alamat, telepon, dan email.', keywords: ['profile', 'contact', 'profil', 'kontak', 'organization name', 'address', 'phone', 'email'] },
  { id: 'visit-purposes', subtab: 'identity', title: 'Tujuan Utama Kunjungan', description: 'Kelola pilihan tujuan kunjungan, batas pengunjung, dan kebijakan field per tujuan.', keywords: ['visit purposes', 'tujuan kunjungan', 'tujuan utama kunjungan', 'purpose options', 'donation dropoff', 'batas pengunjung', 'field wajib'] },
  { id: 'visitor-form-policy', subtab: 'identity', title: 'Kebijakan Formulir Pengunjung', description: 'Atur field wajib/opsional/tersembunyi dan duplikasi.', keywords: ['visitor form', 'form policy', 'kebijakan formulir', 'required field', 'duplicate submission'] },

  { id: 'visitor-notifications', subtab: 'notifications', title: 'Notifikasi Pengunjung', description: 'Email event untuk pengunjung.', keywords: ['visitor notifications', 'notifikasi pengunjung', 'email visitor', 'pending registration', 'approval notification'] },
  { id: 'automation-behavior', subtab: 'notifications', title: 'Perilaku Otomasi', description: 'Pengingat dan ucapan terima kasih.', keywords: ['automation', 'otomasi', 'reminder', 'thank you', 'pengingat', 'ucapan terima kasih'] },
  { id: 'admin-notifications', subtab: 'notifications', title: 'Notifikasi Admin', description: 'Penerima dan event notifikasi admin.', keywords: ['admin notifications', 'notifikasi admin', 'recipients', 'penerima', 'new booking', 'daily digest'] },
  { id: 'calendar-settings', subtab: 'notifications', title: 'Pengaturan Kalender', description: 'Sinkronisasi Google Calendar untuk reservasi disetujui.', keywords: ['calendar settings', 'pengaturan kalender', 'google calendar', 'sync', 'sinkronisasi', 'event'] },

  { id: 'public-banner', subtab: 'public', title: 'Banner & Pesan Publik', description: 'Banner maintenance, pesan sukses, dan konten publik utama.', keywords: ['banner', 'public message', 'pesan publik', 'maintenance', 'success message'] },
  { id: 'public-whatsapp', subtab: 'public', title: 'Judul & Pesan WhatsApp', description: 'Hero title/subtitle dan template share WhatsApp.', keywords: ['whatsapp template', 'pesan whatsapp', 'hero title', 'judul hero', 'share'] },
  { id: 'public-links', subtab: 'public', title: 'Tautan & Informasi Kontak Publik', description: 'Peta, donasi, jam kontak, dan URL booking.', keywords: ['map url', 'donation link', 'tautan', 'contact hours', 'booking url'] },
  { id: 'public-guides', subtab: 'public', title: 'Konten Panduan (Opsional)', description: 'Panduan, FAQ, etika kunjungan, dan wishlist donasi.', keywords: ['guidelines', 'faq', 'etika', 'wishlist', 'panduan'] },

  { id: 'security-session', subtab: 'security-display', title: 'Sesi & Persetujuan', description: 'Sesi admin, versi consent, dan retensi audit.', keywords: ['session', 'sesi', 'consent', 'persetujuan', 'audit retention', 'retensi log'] },
  { id: 'display-format', subtab: 'security-display', title: 'Format Tampilan', description: 'Format tanggal dan jam tampilan.', keywords: ['date format', 'time format', 'format tanggal', 'format jam', 'display format'] }
];

interface BuildFeatureItemsArgs {
  adminRole: AdminRole;
  canRefresh: boolean;
  canLogout: boolean;
  canExportCsv: boolean;
}

export function buildFeatureItems({ adminRole, canRefresh, canLogout, canExportCsv }: BuildFeatureItemsArgs): SearchItem[] {
  const navigation: NavigationSearchItem[] = [
    {
      id: 'nav-bookings',
      kind: 'navigation',
      group: 'navigation',
      title: 'Daftar Reservasi',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'bookings' },
      keywords: ['reservasi', 'bookings', 'reservation', 'daftar', 'list', 'status']
    },
    {
      id: 'nav-calendar',
      kind: 'navigation',
      group: 'navigation',
      title: 'Kalender & Kepadatan',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'calendar' },
      keywords: ['kalender', 'calendar', 'schedule', 'jadwal', 'kepadatan', 'capacity']
    },
    {
      id: 'nav-emails',
      kind: 'navigation',
      group: 'navigation',
      title: 'Template Email Notifikasi',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'emails' },
      keywords: ['email', 'template', 'notifikasi', 'notification', 'surel', 'reminder']
    },
    {
      id: 'nav-logs',
      kind: 'navigation',
      group: 'navigation',
      title: 'Log Aktivitas',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'logs' },
      keywords: ['log', 'aktivitas', 'activity', 'audit', 'history', 'riwayat']
    },
    {
      id: 'nav-config',
      kind: 'navigation',
      group: 'navigation',
      title: 'Konfigurasi Sistem',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'config' },
      keywords: ['konfigurasi', 'config', 'settings', 'pengaturan', 'sistem', 'system']
    },
    {
      id: 'nav-sheets',
      kind: 'navigation',
      group: 'navigation',
      title: 'Google Sheets & Script',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'sheets' },
      keywords: ['sheets', 'spreadsheet', 'google sheets', 'script', 'apps script', 'database', 'integrasi']
    },
    {
      id: 'nav-access',
      kind: 'navigation',
      group: 'navigation',
      title: 'Akses & Peran',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'access' },
      keywords: ['akses', 'peran', 'role', 'roles', 'permission', 'izin', 'rbac', 'user', 'admin', 'akun']
    },
    {
      id: 'nav-access-users',
      kind: 'navigation',
      group: 'navigation',
      title: 'Akun Admin',
      subtitle: 'Akses & Peran',
      target: { type: 'tab', tab: 'access' },
      keywords: ['akun admin', 'admin user', 'users', 'pengguna', 'tambah akun', 'invite', 'suspend', 'username', 'nama tampilan']
    },
    {
      id: 'nav-access-roles',
      kind: 'navigation',
      group: 'navigation',
      title: 'Peran & Izin',
      subtitle: 'Akses & Peran',
      target: { type: 'tab', tab: 'access' },
      keywords: ['peran', 'izin', 'role', 'permission', 'roles', 'permissions', 'rbac', 'hak akses']
    },
    ...CONFIG_SUBTABS.map((subtab) => ({
      id: `nav-config-${subtab.id}`,
      kind: 'navigation' as const,
      group: 'navigation' as const,
      title: `Konfigurasi: ${subtab.label}`,
      subtitle: subtab.description,
      target: { type: 'config-subtab' as const, subtab: subtab.id },
      keywords: ['config', 'konfigurasi', 'settings', 'pengaturan', subtab.label, ...subtab.keywords]
    })),
    ...CONFIG_SECTIONS.map((section) => ({
      id: `nav-config-section-${section.subtab}-${section.id}`,
      kind: 'navigation' as const,
      group: 'navigation' as const,
      title: section.title,
      subtitle: `Konfigurasi > ${CONFIG_SUBTABS.find((s) => s.id === section.subtab)?.label || section.subtab}`,
      target: { type: 'config-subtab' as const, subtab: section.subtab, sectionId: section.id },
      keywords: ['config', 'konfigurasi', 'section', 'bagian', section.title, section.description, ...section.keywords]
    }))
  ];

  const actions: ActionSearchItem[] = [
    {
      id: 'action-create-booking',
      kind: 'action',
      group: 'actions',
      title: 'Buat Reservasi',
      subtitle: 'Tambah reservasi manual',
      actionId: 'create-booking',
      disabled: adminRole === 'viewer',
      keywords: ['buat', 'tambah', 'create', 'new', 'booking', 'reservasi', 'manual']
    },
    {
      id: 'action-refresh',
      kind: 'action',
      group: 'actions',
      title: 'Muat Ulang Data',
      subtitle: 'Sinkronkan data admin',
      actionId: 'refresh',
      disabled: !canRefresh,
      keywords: ['refresh', 'reload', 'muat ulang', 'sinkron', 'sync', 'update']
    },
    {
      id: 'action-export-csv',
      kind: 'action',
      group: 'actions',
      title: 'Ekspor CSV Reservasi',
      subtitle: 'Ekspor hasil filter reservasi',
      actionId: 'export-csv',
      disabled: !canExportCsv,
      keywords: ['export', 'ekspor', 'csv', 'download', 'unduh', 'reservasi', 'bookings']
    },
    {
      id: 'action-shortcuts',
      kind: 'action',
      group: 'actions',
      title: 'Pintasan Keyboard',
      subtitle: 'Lihat daftar pintasan',
      actionId: 'keyboard-shortcuts',
      keywords: ['shortcut', 'pintasan', 'keyboard', 'hotkey', 'help', 'bantuan', '?']
    },
    {
      id: 'action-logout',
      kind: 'action',
      group: 'actions',
      title: 'Keluar Admin',
      subtitle: 'Akhiri sesi admin',
      actionId: 'logout',
      disabled: !canLogout,
      keywords: ['logout', 'keluar', 'sign out', 'exit', 'session', 'sesi']
    }
  ];

  return [...navigation, ...actions];
}

export function buildBookingItems(bookings: Booking[], config: SystemConfig): BookingSearchItem[] {
  return bookings.map((booking) => {
    const statusInfo = STATUS_LABELS[booking.status] || { id: booking.status, en: booking.status };
    const purposeLabel = resolvePurposeLabel(booking.purpose, config.visitPurposes);
    const dateLabel = formatDisplayDate(booking.visitDate, config.dateFormat);
    const timeLabel = formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat);
    const contactLabel = [booking.email, formatWhatsappDisplay(booking.whatsapp)].filter(Boolean).join(' • ');
    const subtitleParts = [dateLabel, timeLabel, statusInfo.id].filter(Boolean);

    return {
      id: `booking-${booking.id}`,
      kind: 'booking',
      group: 'bookings',
      bookingId: booking.id,
      status: booking.status,
      statusLabel: statusInfo.id,
      dateLabel,
      timeLabel,
      contactLabel,
      title: booking.visitorName || booking.id,
      subtitle: subtitleParts.join(' • '),
      keywords: [
        booking.id,
        booking.confirmationCode,
        booking.visitorName,
        booking.email,
        booking.whatsapp,
        normalizeDigits(booking.whatsapp),
        booking.organization || '',
        booking.purpose,
        purposeLabel,
        booking.status,
        statusInfo.id,
        statusInfo.en,
        booking.visitDate,
        dateLabel,
        timeLabel,
        booking.donationNotes || '',
        booking.adminNotes || ''
      ].filter(Boolean)
    };
  });
}

function scoreBookingItem(item: BookingSearchItem, query: string, tokens: string[]): number {
  const normalizedQuery = normalizeSearchText(query);
  const queryDigits = normalizeDigits(query);
  let score = 0;

  if (normalizedQuery && normalizeSearchText(item.bookingId) === normalizedQuery) score += 220;
  if (queryDigits && normalizeDigits(item.bookingId) === queryDigits) score += 180;
  if (item.keywords.some((k) => normalizeSearchText(k) === normalizedQuery)) score += 120;

  score += scoreTextMatch(item.title, query, tokens) * 2;
  score += scoreKeywords([item.contactLabel, item.subtitle || '', ...item.keywords], query, tokens);

  if (queryDigits) {
    const waDigits = normalizeDigits(item.contactLabel);
    if (waDigits.includes(queryDigits)) score += 80;
  }

  return score;
}

function scoreFeatureItem(item: NavigationSearchItem | ActionSearchItem, query: string, tokens: string[]): number {
  let score = 0;
  score += scoreTextMatch(item.title, query, tokens) * 2;
  score += scoreKeywords([item.subtitle || '', ...item.keywords], query, tokens);
  if (item.kind === 'action' && item.disabled) score -= 20;
  return score;
}

function normalizeStatusFilter(value: string): string {
  return normalizeSearchText(value).replace(/\s+/g, '_');
}

function matchesStatusFilter(booking: BookingSearchItem, wanted: string[]): boolean {
  if (wanted.length === 0) return true;
  const statusAliases: Record<string, string[]> = {
    pending: ['pending', 'menunggu', 'wait', 'waiting'],
    approved: ['approved', 'disetujui', 'approve', 'confirmed', 'terkonfirmasi'],
    declined: ['declined', 'ditolak', 'reject', 'rejected', 'tolak'],
    completed: ['completed', 'selesai', 'done', 'complete', 'hadir_selesai'],
    cancelled: ['cancelled', 'canceled', 'dibatalkan', 'batal', 'cancel'],
    no_show: ['no_show', 'noshow', 'no_show_up', 'tidak_hadir', 'no_show', 'absent', 'tidak_datang']
  };
  const bookingStatus = booking.status;
  return wanted.some((raw) => {
    const n = normalizeStatusFilter(raw);
    if (!n) return false;
    if (n === bookingStatus) return true;
    const aliases = statusAliases[bookingStatus] || [];
    return aliases.some((a) => a === n || normalizeStatusFilter(a) === n);
  });
}

function includesAny(haystack: string, needles: string[]): boolean {
  const h = normalizeSearchText(haystack);
  return needles.some((needle) => {
    const n = normalizeSearchText(needle);
    return n ? h.includes(n) : false;
  });
}

function matchesBookingFilters(item: BookingSearchItem, filters: ReturnType<typeof parseSearchQuery>['filters']): boolean {
  if (filters.status?.length && !matchesStatusFilter(item, filters.status)) return false;
  if (filters.name?.length && !includesAny(item.title, filters.name)) return false;
  if (filters.email?.length && !includesAny(item.contactLabel, filters.email)) return false;
  if (filters.whatsapp?.length) {
    const waHay = normalizeDigits(item.contactLabel) + ' ' + normalizeSearchText(item.contactLabel);
    const ok = filters.whatsapp.some((w) => {
      const digits = normalizeDigits(w);
      if (digits && waHay.replace(/\s/g, '').includes(digits)) return true;
      const n = normalizeSearchText(w);
      return n ? waHay.includes(n) : false;
    });
    if (!ok) return false;
  }
  if (filters.id?.length) {
    const idHay = normalizeSearchText(`${item.bookingId} ${item.title}`);
    const ok = filters.id.some((v) => {
      const n = normalizeSearchText(v);
      return n ? idHay.includes(n) : false;
    });
    if (!ok) return false;
  }
  return true;
}

export function searchAdminItems(items: SearchItem[], query: string, limitPerGroup = 8): SearchGroup[] {
  const parsed = parseSearchQuery(query);
  const textQuery = parsed.text;
  const tokens = tokenizeQuery(textQuery);
  const hasFilters = Object.values(parsed.filters).some((v) => Array.isArray(v) && v.length > 0);
  const hasText = tokens.length > 0;

  if (!hasText && !hasFilters) return [];

  const scored = items
    .map((item) => {
      if (item.kind === 'booking') {
        if (!matchesBookingFilters(item, parsed.filters)) return { item, score: 0 };
        if (!hasText) return { item, score: 30 };
        return { item, score: scoreBookingItem(item, textQuery, tokens) };
      }

      // Navigation/actions: only match on free text; hide when query is filter-only.
      if (!hasText) return { item, score: 0 };
      return { item, score: scoreFeatureItem(item, textQuery, tokens) };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));

  const groups: Array<SearchGroup['id']> = ['bookings', 'navigation', 'actions'];
  const labels: Record<SearchGroup['id'], string> = {
    bookings: 'Reservasi',
    navigation: 'Navigasi',
    actions: 'Aksi'
  };

  return groups
    .map((groupId) => {
      const groupItems = scored
        .filter((entry) => entry.item.group === groupId)
        .slice(0, limitPerGroup)
        .map((entry) => entry.item);
      return { id: groupId, label: labels[groupId], items: groupItems };
    })
    .filter((group) => group.items.length > 0);
}
