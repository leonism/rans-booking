import React, { useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, RotateCcw, Save, Shield } from 'lucide-react';
import { useI18n } from '@/src/i18n/LanguageContext';
import type { AccessApi } from '@/src/types/rbac';
import type { AdminSession, AdminSessionUser, DataMode } from '@/src/types/booking';
import { ConfirmDialog } from '@/src/components/admin/shared/ConfirmDialog';
import { useAccessTab } from '@/src/components/admin/access/useAccessTab';
import { AccessUsersSection } from '@/src/components/admin/access/AccessUsersSection';
import { AccessRolesSection } from '@/src/components/admin/access/AccessRolesSection';
import { ViewStatePanel } from '@/src/components/ui/ViewStatePanel';
import { Tabs } from '@/src/components/ui/Tabs';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface AccessTabProps {
  session: AdminSession | null;
  accessApi: AccessApi;
  isDemo: boolean;
  onProfileUpdated?: (user: AdminSessionUser) => void;
  dataMode?: DataMode | null;
  lastSyncedAt?: number | null;
  syncError?: string;
}

type AccessSubTab = 'users' | 'roles';

export const AccessTab: React.FC<AccessTabProps> = ({ session, accessApi, isDemo, onProfileUpdated, dataMode = null, lastSyncedAt = null, syncError }) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const model = useAccessTab({ session, accessApi, isDemo, onProfileUpdated, dataMode, lastSyncedAt, syncError });
  const {
    notice,
    canViewUsers, canViewRoles,
    suspendTarget, setSuspendTarget, revokeTarget, setRevokeTarget,
    deleteTarget, setDeleteTarget, roleDeleteTarget, setRoleDeleteTarget,
    handleConfirmSuspend, handleConfirmRevokeSessions, handleDeleteUser, handleDeleteRole
  } = model;
  const tabs: Array<{ id: AccessSubTab; label: string; visible: boolean }> = [
    { id: 'users', label: tr('Akses & Peran'), visible: canViewUsers },
    { id: 'roles', label: String(t('admin.nav.rolesPerms')), visible: canViewRoles },
  ];
  const visibleTabs = tabs.filter((tab) => tab.visible);
  const [activeSubTab, setActiveSubTab] = useState<AccessSubTab>('users');
  const resolvedSubTab = visibleTabs.some((tab) => tab.id === activeSubTab) ? activeSubTab : (visibleTabs[0]?.id ?? 'users');

  if (isDemo) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <h2 className="text-base font-semibold">{tr('Manajemen akses tidak tersedia di mode demo lokal')}</h2>
        <p className="mt-2 leading-relaxed">{tr('Mode ini hanya menyimpan data di browser perangkat Anda dan')}<strong>bukan akun Super Admin</strong>{tr('. Gunakan Google Sign-In melalui backend webhook/API untuk mengelola akun admin, peran, dan sesi.')}</p>
      </div>
    );
  }

  const showLoadFailure = !model.loading && notice?.tone === 'error' && model.users.length === 0 && model.roles.length === 0;
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 pb-3 sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className="hidden min-w-0 md:block">
          <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <Shield className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>{tr('Akses & Peran')}</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">{tr('Kelola akun admin Google, peran, dan izin. Perubahan peran/suspensi mencabut sesi aktif.')}</p>
        </div>
        <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => void model.load()}
            disabled={model.loading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:text-[length:var(--text-13)]"
            aria-label={tr('Segarkan')}
            title={tr('Segarkan')}
          >
            <RefreshCw className={`h-4 w-4 shrink-0 ${model.loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">{tr('Segarkan')}</span>
          </button>
          {resolvedSubTab === 'users' && model.canCreateUsers && (
            <>
              <button type="button" onClick={model.resetUserForm} disabled={model.savingUser || !(model.userForm.email || model.userForm.displayName || model.userForm.username)} className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100">
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{String(t('admin.config.cancel'))}</span>
              </button>
              <button type="submit" form="access-user-form" disabled={model.savingUser} aria-busy={model.savingUser || undefined} className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100">
                {model.savingUser ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{model.savingUser ? String(t('admin.config.saving')) : String(t('admin.config.save'))}</span>
              </button>
            </>
          )}
          {resolvedSubTab === 'roles' && (model.canCreateRoles || model.canEditRoles) && (
            <>
              <button type="button" onClick={model.resetRoleForm} disabled={model.savingRole || !model.roleFormActive} className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100">
                <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{String(t('admin.config.cancel'))}</span>
              </button>
              <button type="submit" form="access-role-form" disabled={model.savingRole} aria-busy={model.savingRole || undefined} className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[color,background-color,transform] duration-150 hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press-xs)] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:w-[11.75rem] sm:flex-none sm:text-[length:var(--text-13)] motion-reduce:transition-none motion-reduce:active:scale-100">
                {model.savingRole ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{model.savingRole ? String(t('admin.config.saving')) : String(t('admin.config.save'))}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {notice ? (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-sm ring-1 ${
            notice.tone === 'error' ? 'bg-red-50 text-red-800 ring-red-200/70' : 'bg-emerald-50 text-emerald-800 ring-emerald-200/70'
          }`}
        >
          <span className="inline-flex items-start gap-2">{notice.tone === 'error' ? null : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />}{notice.message}</span>
          <div className="flex items-center gap-2">
            {notice.tone === 'error' && (
              <button type="button" className="inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current" onClick={() => void model.load()}>
                {tr('Coba lagi')}
              </button>
            )}
            {notice.onUndo && notice.undoLabel ? (
              <button type="button" className="inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current" onClick={() => void notice.onUndo?.()}>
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
            title={offline ? String(t('admin.dashboard.loadOfflineTitle')) : tr('Gagal memuat data akses')}
            description={offline ? String(t('admin.dashboard.loadOfflineDesc')) : notice?.message}
            actionLabel={String(t('admin.dashboard.retry'))}
            onAction={() => void model.load()}
          />
        </div>
      ) : (
        <>
          {visibleTabs.length > 1 && (
            <Tabs selectedKey={resolvedSubTab} onSelectionChange={(key) => setActiveSubTab(key as AccessSubTab)}>
              <Tabs.ListContainer className="overflow-x-auto scrollbar-none rounded-xl bg-slate-100/80 p-1">
                <Tabs.List aria-label={tr('Akses & Peran')} className="flex min-w-max flex-nowrap items-center gap-1" indicatorClassName="rounded-lg bg-white shadow-sm ring-2 ring-brand-primary">
                  {visibleTabs.map((tab) => {
                    const isActive = resolvedSubTab === tab.id;
                    return (
                      <Tabs.Tab key={tab.id} id={tab.id} className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-[length:var(--text-13)] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}>
                        {tab.label}
                      </Tabs.Tab>
                    );
                  })}
                </Tabs.List>
              </Tabs.ListContainer>
            </Tabs>
          )}

          <div key={resolvedSubTab} className="animate-enter pt-1">
            {resolvedSubTab === 'users' && canViewUsers && <AccessUsersSection session={session} model={model} />}
            {resolvedSubTab === 'roles' && canViewRoles && <AccessRolesSection model={model} />}
          </div>
        </>
      )}

      {suspendTarget && (
        <ConfirmDialog title={String(t('admin.a11y.disableAdminAccount'))} description={`Akun ${suspendTarget.email} akan dinonaktifkan dan sesi aktifnya dapat dicabut oleh sistem. Anda dapat mengaktifkannya kembali.`} confirmLabel="Nonaktifkan" onCancel={() => setSuspendTarget(null)} onConfirm={() => void handleConfirmSuspend()} />
      )}
      {revokeTarget && (
        <ConfirmDialog title={String(t('admin.a11y.revokeAdminSession'))} description={`Semua sesi aktif untuk ${revokeTarget.email} akan dicabut. Pengguna harus login kembali.`} confirmLabel="Cabut sesi" onCancel={() => setRevokeTarget(null)} onConfirm={() => void handleConfirmRevokeSessions()} />
      )}
      {deleteTarget && (
        <ConfirmDialog title={String(t('admin.a11y.deleteAdminAccount'))} description={`Akun ${deleteTarget.email} akan dihapus dan sesi aktifnya dicabut. Tindakan ini tidak dapat sepenuhnya diurungkan seperti sebelumnya.`} confirmLabel="Hapus akun" onCancel={() => setDeleteTarget(null)} onConfirm={() => void handleDeleteUser()} />
      )}
      {roleDeleteTarget && (
        <ConfirmDialog title={String(t('admin.a11y.deleteRole'))} description={`Role ${roleDeleteTarget.name} akan dihapus. Role yang masih dipakai akun tidak dapat dihapus; pindahkan akun tersebut ke role lain terlebih dahulu.`} confirmLabel="Hapus role" onCancel={() => setRoleDeleteTarget(null)} onConfirm={() => void handleDeleteRole()} />
      )}
    </div>
  );
};
