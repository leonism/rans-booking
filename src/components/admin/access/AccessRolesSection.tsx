import React from 'react';
import { Info, Save, Shield, X } from 'lucide-react';
import { canDeleteRole } from '@/src/utils/rbac';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { PERMISSION_GROUPS } from '@/src/components/admin/access/accessTabUtils';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';
import { CONFIG_ERROR_CLASS, CONFIG_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';

interface AccessRolesSectionProps {
  model: AccessTabModel;
}

export const AccessRolesSection: React.FC<AccessRolesSectionProps> = ({ model }) => {
  const {
    users, roles, loading,
    canCreateRoles, canEditRoles, canDeleteRoles, canAssignPermissions,
    roleForm, setRoleForm, savingRole, setRoleDeleteTarget,
    startEditRole, startNewRole, resetRoleForm, toggleRolePermission, handleSaveRole,
    roleError, setRoleError, roleFormActive
  } = model;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 font-jakarta shadow-sm sm:p-5">
      <div className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Shield className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
          <h3 className="font-jakarta font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">Peran & Izin</h3>
          <Tooltip>
            <TooltipTrigger>
              <button type="button" className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary" aria-label="Info Peran & Izin">
                <Info className="h-4 w-4" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-[var(--size-tooltip-lg-max)] text-left">Role adalah kumpulan izin. Izin menentukan aksi apa yang boleh dilakukan, seperti melihat booking, mengubah konfigurasi, atau mengelola user.</TooltipContent>
          </Tooltip>
          {!canEditRoles && !canCreateRoles && !canDeleteRoles && !canAssignPermissions && (
            <Tooltip>
              <TooltipTrigger>
                <span tabIndex={0} className="rounded-full bg-slate-100 px-2 py-0.5 text-[length:var(--text-11)] font-medium text-slate-500 ring-1 ring-slate-200/70 cursor-help focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Hanya lihat</span>
              </TooltipTrigger>
              <TooltipContent>Anda dapat melihat peran dan izin, tetapi tidak dapat mengubahnya.</TooltipContent>
            </Tooltip>
          )}
        </div>
        <p className="mt-0.5 text-[length:var(--text-12)] leading-[1.4] text-slate-500">
          Atur paket izin untuk setiap peran dan kendalikan akses fitur admin.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]" aria-busy="true" aria-label="Memuat peran dan izin">
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={`role-skeleton-${i}`} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-8 w-16 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-4 rounded-xl border border-slate-200 p-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-16" />
              <div className="grid gap-2 sm:grid-cols-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={`perm-skeleton-${i}`} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <div className="space-y-2">
            {roles.map((role) => {
              const deleteGuard = canDeleteRole(role, users);
              const canDeleteThis = canDeleteRoles && deleteGuard.ok;
              const deleteTooltip = canDeleteThis
                ? 'Hapus role ini. Role yang masih dipakai akun tidak bisa dihapus; pindahkan akun ke role lain terlebih dahulu.'
                : 'reason' in deleteGuard ? deleteGuard.reason : 'Role ini tidak dapat dihapus.';
              const active = roleForm.id === role.id;
              return (
                <div key={role.id} className={`rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow] duration-150 ${active ? 'border-brand-primary/40 bg-brand-primary/5 shadow-surface' : 'border-slate-200/80 bg-white hover:border-slate-300/70'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-jakarta font-semibold text-slate-900">{role.name}</div>
                      <div className="mt-0.5 text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">{role.permissions.length} izin</div>
                    </div>
                    <div className="flex gap-1">
                      {(canEditRoles || model.canViewRoles) && (
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="inline-flex">
                              <Button size="sm" variant="ghost" onClick={() => startEditRole(role)}>
                                {canEditRoles ? 'Edit' : 'Lihat'}
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>{canEditRoles ? 'Ubah nama, deskripsi, dan izin role ini.' : 'Lihat detail izin role ini (read-only).'}</TooltipContent>
                        </Tooltip>
                      )}
                      {canDeleteRoles && (
                        <Tooltip>
                          <TooltipTrigger>
                            <span className="inline-flex">
                              <Button size="sm" variant="ghost" disabled={!canDeleteThis} onClick={() => setRoleDeleteTarget(role)}>
                                Hapus
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>{deleteTooltip}</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                  {role.description ? <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{role.description}</p> : null}
                </div>
              );
            })}
            {canCreateRoles && (
              <Tooltip>
                <TooltipTrigger>
                  <span className="inline-flex">
                    <Button variant="outline" size="sm" onClick={startNewRole}>Role baru</Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Buat role baru dengan izin khusus. Isi nama, deskripsi, lalu pilih izin.</TooltipContent>
              </Tooltip>
            )}
          </div>

          <form onSubmit={handleSaveRole} className={`space-y-4 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70 ${!canEditRoles && !canCreateRoles && !canAssignPermissions ? 'opacity-75' : ''}`}>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-medium text-slate-700">
                Nama role
                <input
                  required
                  value={roleForm.name}
                  disabled={roleForm.id === 'role_super_admin' || (!roleForm.id && !canCreateRoles) || (!!roleForm.id && !canEditRoles)}
                  onChange={(e) => { setRoleError(''); setRoleForm((p) => ({ ...p, name: e.target.value })); }}
                  aria-invalid={roleError ? true : undefined}
                  aria-describedby={roleError ? 'role-name-error' : undefined}
                  className={`${CONFIG_INPUT_CLASS} mt-1`}
                />
                {roleError && <span id="role-name-error" role="alert" className={`${CONFIG_ERROR_CLASS} mt-1 block`}>{roleError}</span>}
              </label>
              <label className="text-xs font-medium text-slate-700">
                Deskripsi
                <input
                  value={roleForm.description}
                  disabled={(!roleForm.id && !canCreateRoles) || (!!roleForm.id && !canEditRoles)}
                  onChange={(e) => setRoleForm((p) => ({ ...p, description: e.target.value }))}
                  className={`${CONFIG_INPUT_CLASS} mt-1`}
                />
              </label>
            </div>

            <div className="max-h-[var(--size-panel-scroll-h)] space-y-4 overflow-auto pr-1">
              {PERMISSION_GROUPS.map((group) => (
                <fieldset key={group.group} className="rounded-lg border border-slate-200 bg-white p-3">
                  <legend className="px-1 text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)] text-slate-600">{group.group}</legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {group.items.map((permission) => {
                      const checked = roleForm.id === 'role_super_admin' ? true : roleForm.permissions.includes(permission.id);
                      const disabled =
                        roleForm.id === 'role_super_admin' ||
                        !canAssignPermissions ||
                        (!roleForm.id && !canCreateRoles) ||
                        (!!roleForm.id && !canEditRoles);
                      return (
                        <label key={permission.id} className="flex items-start gap-2 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => toggleRolePermission(permission.id)}
                            className="mt-0.5"
                          />
                          <span>
                            <span className="block font-medium text-slate-800">{permission.label}</span>
                            <span className="block text-2xs leading-snug text-slate-500">{permission.description}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            {(canCreateRoles || canEditRoles) && (
              <div className="flex flex-wrap justify-end gap-2">
                <Tooltip>
                  <TooltipTrigger>
                    <span className="inline-flex">
                      <Button type="submit" loading={savingRole}>
                        <Save className="h-4 w-4" aria-hidden="true" />
                        Simpan role
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{roleForm.id ? 'Simpan perubahan pada role ini.' : 'Buat role baru dengan izin yang dipilih.'}</TooltipContent>
                </Tooltip>
                {roleFormActive && (
                  <Tooltip>
                    <TooltipTrigger>
                      <span className="inline-flex">
                        <Button type="button" variant="outline" onClick={resetRoleForm}>
                          <X className="h-4 w-4" aria-hidden="true" />
                          Batalkan
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{roleForm.id ? 'Batalkan perubahan dan kosongkan form role.' : 'Batalkan pembuatan role baru.'}</TooltipContent>
                  </Tooltip>
                )}
              </div>
            )}
            {roleForm.id === 'role_super_admin' && (
              <p className="text-xs text-slate-500">Super Admin selalu memiliki semua izin dan tidak dapat dikurangi.</p>
            )}
          </form>
        </div>
      )}
    </section>
  );
};
