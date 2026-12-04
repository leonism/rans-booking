import React from 'react';
import { Clock, Info, Plus, RefreshCw, Shield, Trash2, UserX, Users, X } from 'lucide-react';
import { canMutateSuperAdmin } from '@/src/utils/rbac';
import type { AdminSession } from '@/src/types/booking';
import { Button } from '@/src/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Skeleton } from '@/src/components/ui/skeleton';
import { CONFIG_INPUT_CLASS, CONFIG_SELECT_ALIGN_CLASS } from '@/src/components/admin/config/shared/fieldStyles';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { formatDate, getInitials } from '@/src/components/admin/access/accessTabUtils';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';

interface Props { session: AdminSession | null; model: AccessTabModel }
export const AccessUserCreateForm: React.FC<Props> = ({ model }) => {
  const { canCreateUsers, userForm, setUserForm, resetUserForm, savingUser, roleOptions, handleCreateUser } = model;
  if (!canCreateUsers) return null;
  const hasUserInput = Boolean(
    userForm.email.trim() ||
    userForm.displayName.trim() ||
    userForm.username.trim() ||
    userForm.roleId !== (roleOptions[0]?.id || '')
  );
  return (
    <form onSubmit={handleCreateUser} className="mb-5 grid gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 sm:grid-cols-2">
          <label className="text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1">
              Email Google
              <Tooltip>
                <TooltipTrigger>
                  <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Email Google"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">Gunakan email Google yang akan dipakai untuk login. Akun hanya bisa masuk jika email ini terdaftar dan aktif.</TooltipContent>
              </Tooltip>
            </span>
            <input required type="email" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} className={`${CONFIG_INPUT_CLASS} mt-1`} />
          </label>
          <label className="text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1">
              Nama tampilan
              <Tooltip>
                <TooltipTrigger>
                  <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Nama tampilan"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">Nama yang ditampilkan di dashboard dan log aktivitas.</TooltipContent>
              </Tooltip>
            </span>
            <input required value={userForm.displayName} onChange={(e) => setUserForm((p) => ({ ...p, displayName: e.target.value }))} className={`${CONFIG_INPUT_CLASS} mt-1`} />
          </label>
          <label className="text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1">
              Username
              <Tooltip>
                <TooltipTrigger>
                  <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Username"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">Username unik (3-32 karakter). Boleh huruf, angka, titik, underscore, atau strip.</TooltipContent>
              </Tooltip>
            </span>
            <input required value={userForm.username} onChange={(e) => setUserForm((p) => ({ ...p, username: e.target.value }))} className={`${CONFIG_INPUT_CLASS} mt-1`} autoComplete="off" spellCheck={false} />
          </label>
          <label className="text-xs font-medium text-slate-700">
            <span className="inline-flex items-center gap-1">
              Role
              <Tooltip>
                <TooltipTrigger>
                  <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Role"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">Role menentukan paket izin. Pilih role sesuai tanggung jawab; izin detail bisa dilihat di bagian Peran & Izin.</TooltipContent>
              </Tooltip>
            </span>
            <NativeSelect value={userForm.roleId} onChange={(e) => setUserForm((p) => ({ ...p, roleId: e.target.value }))} className={`${CONFIG_SELECT_ALIGN_CLASS} mt-1`}>
              {roleOptions.map((r) => (
                <NativeSelectOption key={r.id} value={r.id}>{r.name}</NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
          <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end">
            <Tooltip>
              <TooltipTrigger>
                <span className="inline-flex w-full sm:w-auto">
                  <Button type="submit" loading={savingUser} className="w-full sm:w-auto">
                    <Plus className="h-4 w-4" aria-hidden="true" /> Tambah akun
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>Tambahkan akun admin baru dengan email Google dan peran awal. Email notifikasi akan dikirim ke pengguna baru.</TooltipContent>
            </Tooltip>
            {hasUserInput && (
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
