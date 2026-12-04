import React from 'react';
import { Plus, X } from 'lucide-react';
import type { AdminSession } from '@/src/types/booking';
import { Button } from '@/src/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { AdminField } from '@/src/components/admin/shared/AdminField';
import { CONFIG_INPUT_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';

interface Props { session: AdminSession | null; model: AccessTabModel }
export const AccessUserCreateForm: React.FC<Props> = ({ model }) => {
  const { canCreateUsers, userForm, setUserForm, resetUserForm, savingUser, roleOptions, handleCreateUser } = model;
  if (!canCreateUsers) return null;
  return (
        <form onSubmit={handleCreateUser} className="space-y-4 rounded-card border border-slate-200/80 bg-white p-4 shadow-surface sm:p-5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Tambah akun admin</h3>
            <p className="text-sm text-slate-500">Daftarkan akun baru dan tentukan peran awalnya.</p>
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
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Tooltip>
              <TooltipTrigger>
                <span className="inline-flex w-full sm:w-auto">
                  <Button type="submit" loading={savingUser} className="w-full sm:w-auto">
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah akun
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>Simpan dan daftarkan akun admin baru.</TooltipContent>
            </Tooltip>
            {(userForm.email || userForm.displayName || userForm.username) && (
              <Tooltip>
                <TooltipTrigger>
                  <span className="inline-flex w-full sm:w-auto">
                    <Button type="button" variant="outline" onClick={resetUserForm} className="w-full sm:w-auto">
                      <X className="h-4 w-4" aria-hidden="true" /> Batalkan
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Kosongkan form dan batalkan penambahan akun.</TooltipContent>
              </Tooltip>
            )}
          </div>
        </form>
  );
};
