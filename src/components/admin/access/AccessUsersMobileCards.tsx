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
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface Props { session: AdminSession | null; model: AccessTabModel }
export const AccessUsersMobileCards: React.FC<Props> = ({ session, model }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const { users, loading, roleOptions, canAssignRoles, canSuspendUsers, canDeleteUsers, canManageSessions, editingProfileId, profileDraft, setProfileDraft, savingProfile, setDeleteTarget, setSuspendTarget, setRevokeTarget, handleUpdateUser, startEditOwnProfile, cancelEditOwnProfile, handleSaveOwnProfile } = model;
  return (
      <div className="space-y-3 md:hidden">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={`user-card-skeleton-${i}`} className="rounded-card border border-slate-200/80 bg-white p-4 shadow-surface" aria-hidden="true">
              <div className="flex items-start gap-3">
                <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-48 max-w-full" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                <Skeleton className="h-9 w-full rounded-xl" />
                <Skeleton className="h-3 w-32" />
                <div className="flex gap-2">
                  <Skeleton className="h-8 w-24 rounded-lg" />
                  <Skeleton className="h-8 w-24 rounded-lg" />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div key="users-mobile-ready" className="animate-enter motion-reduce:animate-none space-y-3">
            {users.length === 0 ? (
              <div className="rounded-card border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center">
                <Users className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
                <p className="text-sm text-slate-500">{tr('Belum ada akun admin.')}</p>
              </div>
            ) : (
              users.map((user) => {
                const isSelf = session?.user?.id === user.id;
                const guard = canMutateSuperAdmin({ users, targetId: user.id, nextStatus: 'suspended' });
                const roleSelectOptions = roleOptions.some((r) => r.id === user.roleId)
                  ? roleOptions
                  : [{ id: user.roleId, name: user.roleName || user.roleId }, ...roleOptions];
                const initials = getInitials(user.displayName, user.email);
                const isActive = user.status === 'active';
                return (
                  <article
                    key={user.id}
                    className="group rounded-card border border-slate-200/80 bg-white p-4 shadow-surface transition-[box-shadow,border-color,transform] duration-150 hover:border-slate-300/70 hover:shadow-surface-hover"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand-dark ring-1 ring-brand-primary/10" aria-hidden="true">
                        {initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <div className="truncate font-semibold text-slate-900">{user.displayName || user.email}</div>
                          {isSelf ? (
                            <span className="inline-flex rounded-full bg-brand-light/70 px-2 py-0.5 text-2xs font-medium text-brand-dark ring-1 ring-brand-primary/15">
                              Akun Anda
                            </span>
                          ) : null}
                        </div>
                        <div className="truncate text-xs text-slate-500">{user.email}</div>
                        {isSelf && editingProfileId === user.id ? (
                          <div className="mt-2 grid gap-2">
                            <label className="text-2xs font-medium text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                Nama tampilan
                                <Tooltip>
                                  <TooltipTrigger>
                                    <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label={String(t('admin.a11y.infoDisplayName'))}><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">{tr('Nama yang ditampilkan di dashboard dan log aktivitas.')}</TooltipContent>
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
                                {tr('Username')}
                                <Tooltip>
                                  <TooltipTrigger>
                                    <button type="button" className="inline-flex text-slate-400 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label={String(t('admin.a11y.infoUsername'))}><Info className="h-3.5 w-3.5" aria-hidden="true" /></button>
                                  </TooltipTrigger>
                                  <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">{tr('Username unik (3-32 karakter). Boleh huruf, angka, titik, underscore, atau strip.')}</TooltipContent>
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
                        <div className="mt-2 flex flex-wrap items-center gap-2">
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
                          <span className="inline-flex items-center gap-1 text-2xs text-slate-500">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>{String(t('admin.access.lastLogin'))}: {formatDate(user.lastLoginAt)}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 rounded-panel bg-slate-50/70 p-3 ring-1 ring-inset ring-slate-200/60">
                      <label className="block text-2xs font-semibold uppercase tracking-[0.05em] text-slate-500">
                        Role
                        <NativeSelect
                          size="sm"
                          className="mt-1.5 normal-case tracking-normal"
                          value={user.roleId}
                          disabled={!canAssignRoles || isSelf}
                          onChange={(e) => void handleUpdateUser(user, { roleId: e.target.value })}
                        >
                          {roleSelectOptions.map((r) => (
                            <NativeSelectOption key={r.id} value={r.id}>{r.name}</NativeSelectOption>
                          ))}
                        </NativeSelect>
                      </label>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {isSelf && editingProfileId !== user.id && (
                        <Button size="sm" variant="outline" onClick={() => startEditOwnProfile(user)}>
                          Edit profil
                        </Button>
                      )}
                      {isSelf && editingProfileId === user.id && (
                        <>
                          <Button size="sm" loading={savingProfile} onClick={() => void handleSaveOwnProfile(user)}>
                            {tr('Simpan')}
                          </Button>
                          <Button size="sm" variant="outline" disabled={savingProfile} onClick={cancelEditOwnProfile}>
                            {tr('Batal')}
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
                          <TooltipContent>{user.status === 'active' ? String(t('admin.a11y.disableAccountHint')) : String(t('admin.a11y.enableAccountHint'))}</TooltipContent>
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
                          <TooltipContent>{tr('Paksa logout semua sesi aktif akun ini.')}</TooltipContent>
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
                          <TooltipContent>{tr('Hapus akun admin ini secara permanen. Akan ada konfirmasi dan opsi urungkan.')}</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>
  );
};
