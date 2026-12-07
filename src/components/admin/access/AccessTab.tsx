import React from 'react';
import type { AccessApi } from '@/src/types/rbac';
import type { AdminSession, AdminSessionUser, DataMode } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { useAccessTab } from '@/src/components/admin/access/useAccessTab';
import { AccessUsersSection } from '@/src/components/admin/access/AccessUsersSection';
import { AccessRolesSection } from '@/src/components/admin/access/AccessRolesSection';
import { ViewStatePanel } from '@/src/components/ui/ViewStatePanel';

interface AccessTabProps {
  session: AdminSession | null;
  accessApi: AccessApi;
  isDemo: boolean;
  onProfileUpdated?: (user: AdminSessionUser) => void;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  syncError?: string;
}

export const AccessTab: React.FC<AccessTabProps> = ({ session, accessApi, isDemo, onProfileUpdated, dataMode = null, lastSyncedAt = null, syncError }) => {
  const model = useAccessTab({ session, accessApi, isDemo, onProfileUpdated, dataMode, lastSyncedAt, syncError });
  const {
    notice,
    canViewUsers, canViewRoles,
    suspendTarget, setSuspendTarget, revokeTarget, setRevokeTarget,
    deleteTarget, setDeleteTarget, roleDeleteTarget, setRoleDeleteTarget,
    handleConfirmSuspend, handleConfirmRevokeSessions, handleDeleteUser, handleDeleteRole
  } = model;

  if (isDemo) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <h2 className="text-base font-semibold">Manajemen akses tidak tersedia di mode demo lokal</h2>
        <p className="mt-2 leading-relaxed">
          Mode ini hanya menyimpan data di browser perangkat Anda dan <strong>bukan akun Super Admin</strong>.
          Gunakan Google Sign-In melalui backend webhook/API untuk mengelola akun admin, peran, dan sesi.
        </p>
      </div>
    );
  }

  const showLoadFailure = !model.loading && notice?.tone === 'error' && model.users.length === 0 && model.roles.length === 0;
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;

  return (
    <div className="space-y-6">
      {notice ? (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-sm ring-1 ${
            notice.tone === 'error'
              ? 'bg-red-50 text-red-800 ring-red-200/70'
              : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
          }`}
        >
          <span>{notice.message}</span>
          <div className="flex items-center gap-2">
            {notice.tone === 'error' && (
              <button
                type="button"
                className="inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current"
                onClick={() => void model.load()}
              >
                Coba lagi
              </button>
            )}
            {notice.onUndo && notice.undoLabel ? (
              <button
                type="button"
                className="inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current"
                onClick={() => void notice.onUndo?.()}
              >
                {notice.undoLabel}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {showLoadFailure ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-surface">
          <ViewStatePanel
            kind={offline ? 'offline' : 'error'}
            title={offline ? 'Tidak ada koneksi internet' : 'Gagal memuat data akses'}
            description={offline ? 'Periksa koneksi lalu muat ulang data akses.' : notice?.message}
            actionLabel="Muat ulang"
            onAction={() => void model.load()}
          />
        </div>
      ) : (
        <>
          {canViewUsers && <AccessUsersSection session={session} model={model} />}
          {canViewRoles && <AccessRolesSection model={model} />}
        </>
      )}

      {suspendTarget && (
        <ConfirmDialog
          title="Nonaktifkan akun admin"
          description={`Akun ${suspendTarget.email} akan dinonaktifkan dan sesi aktifnya dapat dicabut oleh sistem. Anda dapat mengaktifkannya kembali.`}
          confirmLabel="Nonaktifkan"
          onCancel={() => setSuspendTarget(null)}
          onConfirm={() => void handleConfirmSuspend()}
        />
      )}

      {revokeTarget && (
        <ConfirmDialog
          title="Cabut sesi admin"
          description={`Semua sesi aktif untuk ${revokeTarget.email} akan dicabut. Pengguna harus login kembali.`}
          confirmLabel="Cabut sesi"
          onCancel={() => setRevokeTarget(null)}
          onConfirm={() => void handleConfirmRevokeSessions()}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Hapus akun admin"
          description={`Akun ${deleteTarget.email} akan dihapus dan sesi aktifnya dicabut. Tindakan ini tidak dapat sepenuhnya diurungkan seperti sebelumnya.`}
          confirmLabel="Hapus akun"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void handleDeleteUser()}
        />
      )}

      {roleDeleteTarget && (
        <ConfirmDialog
          title="Hapus role"
          description={`Role ${roleDeleteTarget.name} akan dihapus. Role yang masih dipakai akun tidak dapat dihapus; pindahkan akun tersebut ke role lain terlebih dahulu.`}
          confirmLabel="Hapus role"
          onCancel={() => setRoleDeleteTarget(null)}
          onConfirm={() => void handleDeleteRole()}
        />
      )}
    </div>
  );
};
