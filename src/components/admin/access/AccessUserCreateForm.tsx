import React from 'react';
import { RefreshCw } from 'lucide-react';
import type { AdminSession } from '@/src/types/booking';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { AdminField } from '@/src/components/admin/shared/AdminField';
import { CONFIG_INPUT_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface Props { session: AdminSession | null; model: AccessTabModel }
export const AccessUserCreateForm: React.FC<Props> = ({ model }) => {
  const tr = useAdminGlossary();
  const { canCreateUsers, userForm, setUserForm, resetUserForm, savingUser, roleOptions, handleCreateUser, loading, load } = model;
  if (!canCreateUsers) return null;
  return (
        <form id="access-user-form" onSubmit={handleCreateUser} className="space-y-4 rounded-card border border-slate-200/80 bg-white p-4 shadow-surface sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{tr('Tambah akun admin')}</h3>
              <p className="text-sm text-slate-500">{tr('Daftarkan akun baru dan tentukan peran awalnya.')}</p>
            </div>
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
              aria-label={tr('Segarkan')}
              title={tr('Segarkan')}
            >
              <RefreshCw className={`h-4 w-4 shrink-0 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span className="hidden sm:inline">{tr('Segarkan')}</span>
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField
              label="Email Google"
              htmlFor="access-email"
              hint="Gunakan email Google yang akan dipakai untuk login. Akun hanya bisa masuk jika email ini terdaftar dan aktif."
              required
            >
              <input id="access-email" required type="email" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} className={CONFIG_INPUT_CLASS} autoComplete="email" />
            </AdminField>
            <AdminField
              label="Nama lengkap"
              htmlFor="access-display-name"
              hint="Nama yang ditampilkan di panel admin dan catatan aktivitas."
              required
            >
              <input id="access-display-name" required value={userForm.displayName} onChange={(e) => setUserForm((p) => ({ ...p, displayName: e.target.value }))} className={CONFIG_INPUT_CLASS} />
            </AdminField>
            <AdminField
              label="Username"
              htmlFor="access-username"
              hint="Username internal untuk identifikasi akun. Gunakan huruf/angka/titik/garis bawah."
              required
            >
              <input id="access-username" required value={userForm.username} onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))} className={CONFIG_INPUT_CLASS} autoComplete="off" spellCheck={false} />
            </AdminField>
            <AdminField
              label="Peran awal"
              htmlFor="access-role"
              hint="Tentukan level akses awal akun. Anda masih bisa mengubah peran ini setelah akun dibuat."
              required
            >
              <NativeSelect id="access-role" value={userForm.roleId} onChange={(e) => setUserForm((p) => ({ ...p, roleId: e.target.value }))} className={CONFIG_SELECT_ALIGN_CLASS}>
                {roleOptions.map((role) => (
                  <NativeSelectOption key={role.id} value={role.id}>{role.name}</NativeSelectOption>
                ))}
              </NativeSelect>
            </AdminField>
          </div>

        </form>
  );
};
