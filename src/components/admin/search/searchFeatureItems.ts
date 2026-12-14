import type { AdminRole } from '@/src/types/booking';
import type { ActionSearchItem, ConfigSubTabId, NavigationSearchItem, SearchItem } from '@/src/components/admin/search/searchTypes';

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
    label: 'Formulir',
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
    id: 'emails',
    label: 'Template Email Notifikasi',
    description: 'Template email untuk pending, persetujuan, penolakan, perubahan jadwal, dan ucapan terima kasih',
    keywords: ['email', 'template', 'notifikasi', 'notification', 'pending', 'approval', 'rejection', 'reminder', 'test email']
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
  },
  {
    id: 'sheets',
    label: 'Google Sheets & Script',
    description: 'Spreadsheet, webhook Apps Script, dan koneksi integrasi data',
    keywords: ['sheets', 'spreadsheet', 'google sheets', 'script', 'apps script', 'webhook', 'integrasi', 'database']
  }
];

const CONFIG_SECTIONS: Array<{ id: string; subtab: ConfigSubTabId; title: string; description: string; keywords: string[] }> = [
  {
    id: 'operating-hours',
    subtab: 'availability',
    title: 'Interval Slot & Jam Operasional Default',
    description: 'Durasi slot, jam buka/tutup default, dan batas hari pemesanan.',
    keywords: [
      'interval slot', 'slot duration', 'jam buka', 'jam tutup', 'opening hours', 'closing hours', 'default hours',
      'max booking advance days', 'batas pilih tanggal'
    ]
  },
  {
    id: 'operating-days',
    subtab: 'availability',
    title: 'Hari & Jam Operasional per Hari',
    description: 'Hari buka dan jam operasional khusus per hari.',
    keywords: [
      'operating days', 'hari operasional', 'per day hours', 'jam khusus', 'weekday', 'weekend'
    ]
  },
  {
    id: 'time-slot-blockers',
    subtab: 'availability',
    title: 'Waktu Blokir',
    description: 'Blokir rentang waktu tertentu dalam jam operasional.',
    keywords: [
      'time blocker', 'waktu blokir', 'break', 'istirahat', 'blocked time'
    ]
  },
  {
    id: 'blocked-slot-policy',
    subtab: 'blocked-dates',
    title: 'Kebijakan Waktu Blokir',
    description: 'Aturan override untuk slot yang tumpang tindih dengan waktu blokir.',
    keywords: [
      'blocked slot policy', 'kebijakan waktu blokir', 'override', 'pengecualian', 'capacity'
    ]
  },
  {
    id: 'blocked-dates',
    subtab: 'blocked-dates',
    title: 'Penutupan & Blokir Tanggal',
    description: 'Tanggal tutup penuh hari dan blokir rentang jam pada tanggal tertentu.',
    keywords: [
      'blocked dates', 'tanggal libur', 'holiday', 'closed date', 'tutup', 'date specific blocker',
      'blokir tanggal tertentu', 'blokir jam tanggal', 'partial closure', 'specific date time block',
      'penutupan tanggal', 'blokir slot waktu'
    ]
  },
  {
    id: 'recurring-blocked-dates',
    subtab: 'blocked-dates',
    title: 'Pola Penutupan Berulang',
    description: 'Aturan penutupan berulang berdasarkan hari/bulan.',
    keywords: [
      'recurring blocked dates', 'penutupan berulang', 'recurring closure', 'repeat', 'pola'
    ]
  },
  {
    id: 'approval-flow',
    subtab: 'reservation',
    title: 'Alur Persetujuan & Perubahan Jadwal',
    description: 'Mode persetujuan dan izin ubah jadwal.',
    keywords: [
      'approval flow', 'alur persetujuan', 'manual approval', 'auto confirm', 'schedule edit', 'ubah jadwal'
    ]
  },
  {
    id: 'status-transition-rules',
    subtab: 'reservation',
    title: 'Aturan Transisi Status',
    description: 'Aturan alasan wajib dan batas pembatalan status.',
    keywords: [
      'status transition', 'transisi status', 'decline reason', 'cancel reason', 'alasan wajib'
    ]
  },
  {
    id: 'public-self-service',
    subtab: 'reservation-automation',
    title: 'Layanan Mandiri Publik',
    description: 'Kelola reservasi sendiri dengan ID dan kode konfirmasi.',
    keywords: [
      'self service', 'layanan mandiri', 'public cancel', 'public reschedule', 'kode konfirmasi', 'izinkan pembatalan',
      'allow cancel', 'batalkan reservasi', 'cancel booking', 'pembatalan', 'izinkan ubah jadwal', 'reschedule booking',
      'ubah jadwal publik', 'kelola reservasi sendiri'
    ]
  },
  {
    id: 'auto-approve-conditions',
    subtab: 'reservation',
    title: 'Auto-approve Kondisional',
    description: 'Setujui otomatis reservasi yang memenuhi syarat.',
    keywords: [
      'auto approve', 'conditional', 'kondisional', 'syarat', 'automatic approval'
    ]
  },
  {
    id: 'completion-mode',
    subtab: 'reservation',
    title: 'Penyelesaian Reservasi',
    description: 'Kapan reservasi selesai dan ucapan terima kasih dikirim.',
    keywords: [
      'completion mode', 'penyelesaian', 'auto complete', 'selesai', 'thank you'
    ]
  },
  {
    id: 'quota-limits',
    subtab: 'quota',
    title: 'Batas Waktu & Kuota',
    description: 'Lead time, kuota per slot/hari, dan pengecualian admin.',
    keywords: [
      'lead time', 'batas waktu', 'max visitors per slot', 'max visitors per day', 'kuota', 'capacity override'
    ]
  },
  {
    id: 'booking-code',
    subtab: 'quota',
    title: 'Kode Reservasi & Konfirmasi',
    description: 'Awalan ID booking dan kode konfirmasi.',
    keywords: [
      'booking code', 'confirmation code', 'kode reservasi', 'kode konfirmasi', 'prefix'
    ]
  },
  {
    id: 'profile-contact',
    subtab: 'identity',
    title: 'Profil & Kontak',
    description: 'Informasi organisasi, alamat, telepon, dan email.',
    keywords: [
      'profile', 'contact', 'profil', 'kontak', 'organization name', 'address', 'phone', 'email'
    ]
  },
  {
    id: 'visit-purposes',
    subtab: 'identity',
    title: 'Tujuan Utama Kunjungan',
    description: 'Kelola pilihan tujuan kunjungan, batas pengunjung, dan kebijakan field per tujuan.',
    keywords: [
      'visit purposes', 'tujuan kunjungan', 'tujuan utama kunjungan', 'purpose options', 'donation dropoff',
      'batas pengunjung', 'field wajib'
    ]
  },
  {
    id: 'visitor-form-policy',
    subtab: 'identity',
    title: 'Kebijakan Formulir Pengunjung',
    description: 'Atur field wajib/opsional/tersembunyi dan duplikasi.',
    keywords: [
      'visitor form', 'form policy', 'kebijakan formulir', 'required field', 'duplicate submission'
    ]
  },
  {
    id: 'visitor-notifications',
    subtab: 'notifications',
    title: 'Notifikasi Pengunjung',
    description: 'Email event untuk pengunjung.',
    keywords: [
      'visitor notifications', 'notifikasi pengunjung', 'email visitor', 'pending registration', 'approval notification'
    ]
  },
  {
    id: 'automation-behavior',
    subtab: 'notifications',
    title: 'Perilaku Otomasi',
    description: 'Pengingat dan ucapan terima kasih.',
    keywords: [
      'automation', 'otomasi', 'reminder', 'thank you', 'pengingat', 'ucapan terima kasih'
    ]
  },
  {
    id: 'admin-notifications',
    subtab: 'notifications',
    title: 'Notifikasi Admin',
    description: 'Penerima dan event notifikasi admin.',
    keywords: [
      'admin notifications', 'notifikasi admin', 'recipients', 'penerima', 'penerima tambahan', 'additional recipients',
      'new booking', 'daily digest', 'test email'
    ]
  },
  {
    id: 'calendar-settings',
    subtab: 'notifications',
    title: 'Pengaturan Kalender',
    description: 'Sinkronisasi Google Calendar untuk reservasi disetujui.',
    keywords: [
      'calendar settings', 'pengaturan kalender', 'google calendar', 'sync', 'sinkronisasi', 'event'
    ]
  },
  {
    id: 'public-banner',
    subtab: 'public',
    title: 'Banner & Pesan Publik',
    description: 'Banner maintenance, pesan sukses, konfeti perayaan, dan konten publik utama.',
    keywords: [
      'banner', 'public message', 'pesan publik', 'maintenance', 'success message', 'confetti', 'konfeti',
      'celebration', 'perayaan', 'fireworks', 'kembang api'
    ]
  },
  {
    id: 'public-whatsapp',
    subtab: 'public-whatsapp',
    title: 'Judul & Pesan WhatsApp',
    description: 'Hero title/subtitle dan template share WhatsApp.',
    keywords: [
      'whatsapp template', 'pesan whatsapp', 'hero title', 'judul hero', 'share'
    ]
  },
  {
    id: 'public-links',
    subtab: 'profile-contact',
    title: 'Tautan & Informasi Kontak Publik',
    description: 'Peta, donasi, jam kontak, dan URL booking.',
    keywords: [
      'map url', 'donation link', 'tautan', 'contact hours', 'booking url'
    ]
  },
  {
    id: 'public-guides',
    subtab: 'public',
    title: 'Konten Panduan (Opsional)',
    description: 'Panduan, FAQ, etika kunjungan, dan wishlist donasi.',
    keywords: [
      'guidelines', 'faq', 'etika', 'wishlist', 'panduan'
    ]
  },
  {
    id: 'security-session',
    subtab: 'security-display',
    title: 'Sesi & Persetujuan',
    description: 'Sesi admin, versi consent, dan retensi audit.',
    keywords: [
      'session', 'sesi', 'consent', 'persetujuan', 'audit retention', 'retensi log'
    ]
  },
  {
    id: 'display-format',
    subtab: 'security-display',
    title: 'Format Tampilan',
    description: 'Format tanggal dan jam tampilan.',
    keywords: [
      'date format', 'time format', 'format tanggal', 'format jam', 'display format'
    ]
  }
];

interface BuildFeatureItemsArgs {
  adminRole: AdminRole;
  canRefresh: boolean;
  canLogout: boolean;
  canExportCsv: boolean;
  tr: (text: string) => string;
}

export function buildFeatureItems({ adminRole, canRefresh, canLogout, canExportCsv, tr }: BuildFeatureItemsArgs): SearchItem[] {
  const navigation: NavigationSearchItem[] = [
    {
      id: 'nav-bookings',
      kind: 'navigation',
      group: 'navigation',
      title: 'Beranda',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'bookings' },
      keywords: ['beranda', 'home', 'reservasi', 'bookings', 'reservation', 'daftar', 'list', 'status']
    },
    {
      id: 'nav-calendar',
      kind: 'navigation',
      group: 'navigation',
      title: 'Kalender',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'calendar' },
      keywords: ['kalender', 'calendar', 'schedule', 'jadwal', 'kepadatan', 'capacity']
    },
    {
      id: 'nav-reservation',
      kind: 'navigation',
      group: 'navigation',
      title: 'Reservasi',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'reservation' },
      keywords: ['reservasi', 'reservation', 'slot', 'kuota', 'formulir', 'aturan', 'availability', 'quota', 'booking flow']
    },
    {
      id: 'nav-notifications',
      kind: 'navigation',
      group: 'navigation',
      title: 'Notifikasi',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'notifications' },
      keywords: ['notifikasi', 'notifications', 'email', 'template', 'otomasi', 'automation', 'reminder', 'calendar sync']
    },
    {
      id: 'nav-emails',
      kind: 'navigation',
      group: 'navigation',
      title: 'Template Email Notifikasi',
      subtitle: 'Sub-tab notifikasi',
      target: { type: 'config-subtab', subtab: 'emails' },
      keywords: ['email', 'template', 'notifikasi', 'notification', 'surel', 'reminder', 'kirim uji coba', 'test email', 'kirim', 'penerima tambahan', 'additional recipients', 'admin recipients']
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
      id: 'nav-settings',
      kind: 'navigation',
      group: 'navigation',
      title: 'Pengaturan',
      subtitle: 'Tab admin',
      target: { type: 'tab', tab: 'settings' },
      keywords: ['pengaturan', 'settings', 'konten publik', 'keamanan', 'sheets', 'integrasi']
    },
    {
      id: 'nav-sheets',
      kind: 'navigation',
      group: 'navigation',
      title: 'Google Sheets & Script',
      subtitle: 'Sub-tab pengaturan',
      target: { type: 'config-subtab', subtab: 'sheets' },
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
      title: `${tr('Konfigurasi')}: ${tr(subtab.label)}`,
      subtitle: tr(subtab.description),
      target: { type: 'config-subtab' as const, subtab: subtab.id },
      keywords: ['config', 'konfigurasi', 'settings', 'pengaturan', subtab.label, ...subtab.keywords]
    })),
    ...CONFIG_SECTIONS.map((section) => ({
      id: `nav-config-section-${section.subtab}-${section.id}`,
      kind: 'navigation' as const,
      group: 'navigation' as const,
      title: tr(section.title),
      subtitle: `${tr('Konfigurasi')} > ${tr(CONFIG_SUBTABS.find((s) => s.id === section.subtab)?.label || section.subtab)}`,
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

  return [...navigation, ...actions].map((item) => ({
    ...item,
    title: tr(item.title),
    subtitle: item.subtitle ? tr(item.subtitle) : item.subtitle
  }));
}

