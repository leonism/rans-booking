import React from 'react';
import { Clock, Info, LogOut, Plus, RefreshCw, Shield, Trash2, UserX, Users } from 'lucide-react';
import { canMutateSuperAdmin } from '@/src/utils/rbac';
import type { AdminSession } from '@/src/types/booking';
import { Button } from '@/src/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/src/components/ui/native-select';
import { Skeleton } from '@/src/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { formatDate, getInitials } from '@/src/components/admin/access/accessTabUtils';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';
import { CONFIG_COMPACT_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';

interface Props { session: AdminSession | null; model: AccessTabModel }
export const AccessUsersDesktopTable: React.FC<Props> = ({ session, model }) => {
  const { users, loading, roleOptions, canAssignRoles, canSuspendUsers, canDeleteUsers, canManageSessions, editingProfileId, profileDraft, setProfileDraft, savingProfile, setDeleteTarget, setSuspendTarget, setRevokeTarget, handleUpdateUser, startEditOwnProfile, cancelEditOwnProfile, handleSaveOwnProfile } = model;
  return (
      <div className="hidden overflow-x-auto font-jakarta md:block">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-3 text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">Akun</th>
              <th className="px-3 py-3 text-center text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">
                <Tooltip>
                  <TooltipTrigger>
                    <span tabIndex={0} className="inline-flex items-center gap-1 cursor-help rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Role <Info className="h-3 w-3 text-slate-500" aria-hidden="true" /></span>
                  </TooltipTrigger>
                  <TooltipContent>Peran menentukan izin yang dimiliki akun.</TooltipContent>
                </Tooltip>
              </th>
              <th className="px-3 py-3 text-center text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">
                <Tooltip>
                  <TooltipTrigger>
                    <span tabIndex={0} className="inline-flex items-center gap-1 cursor-help rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Status <Info className="h-3 w-3 text-slate-500" aria-hidden="true" /></span>
                  </TooltipTrigger>
                  <TooltipContent>Aktif bisa login; Suspended diblokir sampai diaktifkan kembali.</TooltipContent>
                </Tooltip>
              </th>
              <th className="px-3 py-3 text-center text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">
                <Tooltip>
                  <TooltipTrigger>
                    <span tabIndex={0} className="inline-flex items-center gap-1 cursor-help rounded-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary">Login terakhir <Info className="h-3 w-3 text-slate-500" aria-hidden="true" /></span>
                  </TooltipTrigger>
                  <TooltipContent>Waktu terakhir akun berhasil login dengan Google.</TooltipContent>
                </Tooltip>
              </th>
              <th className="px-3 py-3 text-center text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">Aksi</th>
            </tr>
          </thead>
          <tbody key={loading ? 'users-loading' : 'users-ready'} className="divide-y divide-slate-200 text-slate-700 animate-enter motion-reduce:animate-none">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={`user-skeleton-${i}`} aria-hidden="true">
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-3 w-48 max-w-full" />
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4"><div className="flex justify-center"><Skeleton className="h-9 w-36 rounded-lg" /></div></td>
                  <td className="px-3 py-4"><div className="flex justify-center"><Skeleton className="h-6 w-20 rounded-full" /></div></td>
                  <td className="px-3 py-4"><div className="flex justify-center"><Skeleton className="h-4 w-28" /></div></td>
                  <td className="px-3 py-4">
                    <div className="flex justify-center gap-2">
                      <Skeleton className="h-8 w-20 rounded-lg" />
                      <Skeleton className="h-8 w-20 rounded-lg" />
                    </div>
                  </td>
                </tr>
              ))
            ) : users.length === 0 ? (
              <tr><td className="px-3 py-8 text-center text-slate-500" colSpan={5}>Belum ada akun admin.</td></tr>
            ) : (
              users.map((user) => {
                const isSelf = session?.user?.id === user.id;
                const guard = canMutateSuperAdmin({ users, targetId: user.id, nextStatus: 'suspended' });
                const isActive = user.status === 'active';
                const initials = getInitials(user.displayName, user.email);
                const options = roleOptions.some((r) => r.id === user.roleId)
                  ? roleOptions
                  : [{ id: user.roleId, name: user.roleName || user.roleId }, ...roleOptions];
                return (
                  <tr key={user.id} className="group align-middle transition-colors hover:bg-slate-50/60">
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand-dark ring-1 ring-brand-primary/10" aria-hidden="true">
                          {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <div className="font-semibold text-slate-900">{user.displayName || user.email}</div>
                            {isSelf ? (
                              <span className="inline-flex rounded-full bg-brand-light/70 px-2 py-0.5 text-2xs font-medium text-brand-dark ring-1 ring-brand-primary/15">
                                Akun Anda
                              </span>
                            ) : null}
                          </div>
                          <div className="text-xs text-slate-500">{user.email}</div>
                          {isSelf && editingProfileId === user.id ? (
                            <div className="mt-2 grid gap-2 sm:max-w-sm">
                              <label className="text-2xs font-medium text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  Nama tampilan
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Nama tampilan"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">Nama yang ditampilkan di dashboard dan log aktivitas.</TooltipContent>
                                  </Tooltip>
                                </span>
                                <input
                                  value={profileDraft.displayName}
                                  onChange={(e) => setProfileDraft((p) => ({ ...p, displayName: e.target.value }))}
                                  className={`${CONFIG_COMPACT_INPUT_CLASS} mt-1`}
                                  autoComplete="name"
                                />
                              </label>
                              <label className="text-2xs font-medium text-slate-600">
                                <span className="inline-flex items-center gap-1">
                                  Username
                                  <Tooltip>
                                    <TooltipTrigger>
                                      <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label="Info Username"><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">Username unik (3-32 karakter). Boleh huruf, angka, titik, underscore, atau strip.</TooltipContent>
                                  </Tooltip>
                                </span>
                                <input
                                  value={profileDraft.username}
                                  onChange={(e) => setProfileDraft((p) => ({ ...p, username: e.target.value }))}
                                  className={`${CONFIG_COMPACT_INPUT_CLASS} mt-1`}
                                  autoComplete="username"
                                  spellCheck={false}
                                />
                              </label>
                              <p className="text-2xs text-slate-500">3-32 karakter, huruf/angka/titik/underscore/strip, tanpa spasi.</p>
                            </div>
                          ) : user.username ? (
                            <div className="text-2xs text-slate-500">@{user.username}</div>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <div className="flex justify-center">
                        <NativeSelect
                          size="sm"
                          value={user.roleId}
                          disabled={!canAssignRoles || isSelf}
                          onChange={(e) => void handleUpdateUser(user, { roleId: e.target.value })}
                          className="min-w-[10rem]"
                        >
                          {options.map((r) => (
                            <NativeSelectOption key={r.id} value={r.id}>{r.name}</NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-2xs font-semibold ring-1 ring-inset ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                            : 'bg-slate-100 text-slate-600 ring-slate-200/80'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-slate-400'}`} aria-hidden="true" />
                        {isActive ? 'Aktif' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center text-xs text-slate-600">
                      <span className="mt-0.5 inline-flex items-center justify-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        {formatDate(user.lastLoginAt)}
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <div className="flex flex-wrap justify-center gap-2">
                        {isSelf && editingProfileId !== user.id && (
                          <Button size="sm" variant="outline" onClick={() => startEditOwnProfile(user)}>
                            Edit profil
                          </Button>
                        )}
                        {isSelf && editingProfileId === user.id && (
                          <>
                            <Button size="sm" loading={savingProfile} onClick={() => void handleSaveOwnProfile(user)}>
                              Simpan
                            </Button>
                            <Button size="sm" variant="outline" disabled={savingProfile} onClick={cancelEditOwnProfile}>
                              Batal
                            </Button>
                          </>
                        )}
                        {canSuspendUsers && (
                          <Tooltip>
                            <TooltipTrigger>
                              <span className="inline-flex">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={isSelf || !guard.ok}
                                  onClick={() => user.status === 'active' ? setSuspendTarget(user) : void handleUpdateUser(user, { status: 'active' })}
                                >
                                  <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                  {user.status === 'active' ? 'Suspend' : 'Aktifkan'}
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>{user.status === 'active' ? 'Nonaktifkan akun ini agar tidak bisa login. Bisa diurungkan.' : 'Aktifkan kembali akun ini.'}</TooltipContent>
                          </Tooltip>
                        )}
                        {canManageSessions && !isSelf && (
                          <Tooltip>
                            <TooltipTrigger>
                              <span className="inline-flex">
                                <Button size="sm" variant="outline" onClick={() => setRevokeTarget(user)}>
                                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                                  Cabut sesi
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>Paksa logout semua sesi aktif akun ini.</TooltipContent>
                          </Tooltip>
                        )}
                        {canDeleteUsers && !isSelf && (
                          <Tooltip>
                            <TooltipTrigger>
                              <span className="inline-flex">
                                <Button size="sm" variant="danger-soft" disabled={!guard.ok} onClick={() => setDeleteTarget(user)}>
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Hapus
                                </Button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>Hapus akun admin ini secara permanen. Akan ada konfirmasi dan opsi urungkan.</TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
  );
};
