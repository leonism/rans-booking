import type { PermissionId, RoleDefinition } from '@/src/types/rbac';

export interface PermissionDef {
  id: PermissionId;
  group: string;
  label: string;
  description: string;
}

export const PERMISSION_CATALOG: PermissionDef[] = [
  { id: 'dashboard.view', group: 'Dashboard', label: 'Lihat dashboard', description: 'Melihat ringkasan dashboard admin.' },
  { id: 'dashboard.export', group: 'Dashboard', label: 'Ekspor dashboard', description: 'Mengekspor data/ringkasan dashboard.' },

  { id: 'bookings.view', group: 'Bookings', label: 'Lihat reservasi', description: 'Melihat daftar dan detail reservasi.' },
  { id: 'bookings.create', group: 'Bookings', label: 'Buat reservasi', description: 'Membuat reservasi manual.' },
  { id: 'bookings.edit', group: 'Bookings', label: 'Ubah reservasi', description: 'Mengubah data reservasi.' },
  { id: 'bookings.delete', group: 'Bookings', label: 'Hapus reservasi', description: 'Menghapus reservasi.' },
  { id: 'bookings.approve', group: 'Bookings', label: 'Setujui reservasi', description: 'Menyetujui reservasi.' },
  { id: 'bookings.decline', group: 'Bookings', label: 'Tolak reservasi', description: 'Menolak reservasi.' },
  { id: 'bookings.cancel', group: 'Bookings', label: 'Batalkan reservasi', description: 'Membatalkan reservasi.' },
  { id: 'bookings.complete', group: 'Bookings', label: 'Selesaikan reservasi', description: 'Menandai reservasi selesai.' },
  { id: 'bookings.reschedule', group: 'Bookings', label: 'Jadwal ulang reservasi', description: 'Mengubah jadwal reservasi.' },
  { id: 'bookings.export', group: 'Bookings', label: 'Ekspor reservasi', description: 'Mengekspor data reservasi.' },

  { id: 'calendar.view', group: 'Calendar', label: 'Lihat kalender', description: 'Melihat kalender dan kepadatan.' },
  { id: 'calendar.manage', group: 'Calendar', label: 'Kelola kalender', description: 'Mengelola operasi kalender.' },
  { id: 'calendar.block_dates', group: 'Calendar', label: 'Blokir tanggal', description: 'Menutup/blokir tanggal operasional.' },

  { id: 'emails.view', group: 'Email', label: 'Lihat template email', description: 'Melihat template email notifikasi.' },
  { id: 'emails.edit_templates', group: 'Email', label: 'Ubah template email', description: 'Mengubah template email.' },
  { id: 'emails.send_test', group: 'Email', label: 'Kirim email uji', description: 'Mengirim email uji coba.' },

  { id: 'config.view', group: 'Configuration', label: 'Lihat konfigurasi', description: 'Melihat konfigurasi sistem.' },
  { id: 'config.edit', group: 'Configuration', label: 'Ubah konfigurasi', description: 'Mengubah konfigurasi sistem.' },
  { id: 'config.manage_integrations', group: 'Configuration', label: 'Kelola integrasi', description: 'Mengelola integrasi webhook/calendar/sheets.' },
  { id: 'config.manage_security', group: 'Configuration', label: 'Kelola keamanan', description: 'Mengelola pengaturan keamanan.' },

  { id: 'audit.view', group: 'Activity Logs', label: 'Lihat log aktivitas', description: 'Melihat log aktivitas/audit.' },
  { id: 'audit.export', group: 'Activity Logs', label: 'Ekspor log aktivitas', description: 'Mengekspor log aktivitas.' },

  { id: 'users.view', group: 'User Management', label: 'Lihat pengguna', description: 'Melihat akun administrator.' },
  { id: 'users.create', group: 'User Management', label: 'Buat pengguna', description: 'Menambah akun administrator.' },
  { id: 'users.edit', group: 'User Management', label: 'Ubah pengguna', description: 'Mengubah akun administrator.' },
  { id: 'users.suspend', group: 'User Management', label: 'Suspend/aktifkan pengguna', description: 'Menonaktifkan atau mengaktifkan akun.' },
  { id: 'users.delete', group: 'User Management', label: 'Hapus pengguna', description: 'Menghapus akun administrator.' },
  { id: 'users.assign_roles', group: 'User Management', label: 'Tetapkan peran pengguna', description: 'Mengubah peran akun administrator.' },

  { id: 'roles.view', group: 'Role Management', label: 'Lihat peran', description: 'Melihat peran dan izin.' },
  { id: 'roles.create', group: 'Role Management', label: 'Buat peran', description: 'Membuat peran baru.' },
  { id: 'roles.edit', group: 'Role Management', label: 'Ubah peran', description: 'Mengubah peran dan izin.' },
  { id: 'roles.delete', group: 'Role Management', label: 'Hapus peran', description: 'Menghapus peran.' },
  { id: 'roles.assign_permissions', group: 'Role Management', label: 'Tetapkan izin peran', description: 'Mengubah izin pada peran.' },

  { id: 'system.view', group: 'System', label: 'Lihat sistem', description: 'Melihat status/informasi sistem.' },
  { id: 'system.manage', group: 'System', label: 'Kelola sistem', description: 'Mengelola operasi sistem.' },
  { id: 'system.manage_sessions', group: 'System', label: 'Kelola sesi', description: 'Mencabut/mengelola sesi admin.' }
];

export const ALL_PERMISSION_IDS: PermissionId[] = PERMISSION_CATALOG.map((p) => p.id);

const nowIso = () => new Date().toISOString();

export function buildDefaultRoles(): RoleDefinition[] {
  const ts = nowIso();
  return [
    {
      id: 'role_super_admin',
      name: 'Super Admin',
      description: 'Akses penuh sistem. Tidak dapat dihapus.',
      permissions: [...ALL_PERMISSION_IDS],
      isSystem: true,
      protected: true,
      createdAt: ts,
      updatedAt: ts,
      createdBy: 'system',
      updatedBy: 'system'
    },
    {
      id: 'role_administrator',
      name: 'Administrator',
      description: 'Administrasi operasional penuh kecuali manajemen peran/sistem sensitif tertentu.',
      permissions: ALL_PERMISSION_IDS.filter((p) => (!p.startsWith('roles.') || p === 'roles.view') && p !== 'system.manage_sessions' && p !== 'users.delete'),
      isSystem: true,
      createdAt: ts,
      updatedAt: ts,
      createdBy: 'system',
      updatedBy: 'system'
    },
    {
      id: 'role_booking_manager',
      name: 'Booking Manager',
      description: 'Mengelola reservasi, kalender, dan komunikasi operasional.',
      permissions: [
        'dashboard.view',
        'bookings.view', 'bookings.create', 'bookings.edit', 'bookings.approve', 'bookings.decline', 'bookings.cancel', 'bookings.complete', 'bookings.reschedule', 'bookings.export',
        'calendar.view', 'calendar.manage', 'calendar.block_dates',
        'emails.view', 'emails.send_test',
        'audit.view'
      ],
      isSystem: true,
      createdAt: ts,
      updatedAt: ts,
      createdBy: 'system',
      updatedBy: 'system'
    },
    {
      id: 'role_viewer',
      name: 'Viewer',
      description: 'Akses baca-saja untuk pemantauan.',
      permissions: ['dashboard.view', 'bookings.view', 'calendar.view', 'emails.view', 'config.view', 'audit.view', 'users.view', 'roles.view', 'system.view'],
      isSystem: true,
      createdAt: ts,
      updatedAt: ts,
      createdBy: 'system',
      updatedBy: 'system'
    }
  ];
}

export const DEFAULT_ROLES: RoleDefinition[] = buildDefaultRoles();

export const SUPER_ADMIN_ROLE_ID = 'role_super_admin';
export const BOOTSTRAP_SUPERADMIN_EMAIL = 'optikalbahari@gmail.com';

/**
 * Synthetic role used only by the browser-local demo mode. It is deliberately
 * not `role_super_admin`, so the UI can label it as a demo and no code path
 * mistakes it for a provisioned Super Admin account.
 */
export const LOCAL_DEMO_ROLE_ID = 'role_local_demo';
export const LOCAL_DEMO_ROLE_NAME = 'Demo Lokal (bukan Super Admin)';
export const LOCAL_DEMO_PERMISSIONS: PermissionId[] = [...ALL_PERMISSION_IDS];

export function hasPermission(permissions: readonly string[] | undefined, permission: PermissionId): boolean {
  if (!permissions) return false;
  return permissions.includes(permission);
}

export function isSuperAdminRole(roleId: string | undefined): boolean {
  return roleId === SUPER_ADMIN_ROLE_ID;
}