import React from 'react';
import type { AdminLoginResult, DataMode } from '@/src/types/booking';
import { Skeleton } from '@/src/components/ui/skeleton';
import { LabelHint } from '@/src/components/admin/config/shared/LabelHint';
import { CONFIG_INPUT_CLASS } from '@/src/components/admin/config/shared/fieldStyles';
import { useAdminLoginScreen } from '@/src/components/admin/auth/useAdminLoginScreen';
import { useI18n } from '@/src/i18n/LanguageContext';

interface AdminLoginScreenProps {
  webhookUrl: string;
  dataMode: DataMode | null;
  syncError: string;
  googleClientId?: string;
  onGoogleLogin: (credential: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
}



export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  webhookUrl,
  dataMode,
  syncError,
  googleClientId,
  onGoogleLogin,
  onSetWebhookUrl
}) => {
  const { t } = useI18n();
  const vm = useAdminLoginScreen({ webhookUrl, googleClientId, onGoogleLogin, onSetWebhookUrl });

  return (
    <div className="mx-auto flex min-h-svh max-w-md items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full rounded-3xl bg-white p-6 shadow-elevated ring-1 ring-slate-200/70 sm:p-8">
        {vm.bootstrapping ? (
          <div aria-busy="true" aria-label={String(t('admin.a11y.loadingLogin'))}>
            <div className="mb-6 flex flex-col items-center">
              <Skeleton className="mb-4 h-16 w-16 rounded-2xl sm:h-20 sm:w-20" />
              <Skeleton className="h-7 w-40 sm:h-8 sm:w-44" />
              <Skeleton className="mt-2 h-4 w-64 max-w-full" />
              <Skeleton className="mt-1 h-4 w-52 max-w-full" />
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-200/70">
                <div className="mb-3 flex items-center gap-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <Skeleton className="h-4 w-36" />
                </div>
                <div className="flex flex-col items-center gap-3">
                  <Skeleton className="h-11 w-full max-w-[320px] rounded-full" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 sm:p-4">
              <Skeleton className="h-4 w-56" />
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3 text-center sm:p-4">
              <img src="/assets/img/rans-logo.png" alt={String(t('admin.login.logoAlt'))} className="mx-auto mb-4 h-20 w-auto sm:h-24" />
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-[1.35rem]">{String(t('admin.login.portalTitle'))}</h2>
              <p className="mt-1.5 text-sm leading-snug text-slate-500">
                {String(t('admin.login.subtitle'))}
              </p>
            </div>
            <div className="px-4 pt-4">
              {!vm.clientId ? (
                <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200/70">
                  {String(t('admin.login.oauthMissing'))}
                </p>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  {vm.isLoggingIn ? (
                    <p className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700" role="status" aria-live="polite">
                      <svg className="h-3.5 w-3.5 shrink-0 animate-spin text-brand-primary" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                      </svg>
                      <span className="animate-pulse">{String(t('admin.login.verifying'))}</span>
                    </p>
                  ) : null}
                  {vm.authError ? (
                    <p
                      role="alert"
                      className="flex h-11 w-full items-center justify-center rounded-full bg-red-50 px-4 text-center text-sm text-red-800 ring-1 ring-red-200/70"
                    >
                      {vm.authError}
                    </p>
                  ) : null}
                  <div className="group relative min-h-11 w-full" aria-busy={vm.isLoggingIn}>
                    <div
                      className="pointer-events-none flex h-11 w-full items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors group-hover:bg-slate-50 group-focus-within:ring-2 group-focus-within:ring-brand-primary/20 group-focus-within:border-brand-primary/40"
                      aria-hidden="true"
                    >
                      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.2-.9 2.2-1.9 2.9l3 2.3c1.8-1.6 2.8-4 2.8-6.8 0-.7-.1-1.3-.2-1.9H12z" />
                        <path fill="#34A853" d="M12 22c2.7 0 5-0.9 6.6-2.5l-3-2.3c-.8.6-1.9.9-3.6.9-2.7 0-5-1.8-5.8-4.3H3.1v2.4C4.7 19.8 8.1 22 12 22z" />
                        <path fill="#4A90E2" d="M6.2 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.8H3.1A10 10 0 0 0 2 12c0 1.6.4 3.1 1.1 4.2l3.1-2.4z" />
                        <path fill="#FBBC05" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C17 3 14.7 2 12 2 8.1 2 4.7 4.2 3.1 7.8l3.1 2.4c.8-2.5 3.1-4.3 5.8-4.3z" />
                      </svg>
                      <span>{String(t('admin.login.continueWithGoogle'))}</span>
                    </div>
                    <div
                      ref={vm.buttonRef}
                      className="absolute inset-0 overflow-hidden rounded-full opacity-[0.01] [&_iframe]:h-full [&_iframe]:w-full [&>div]:!w-full"
                      aria-label={String(t('admin.login.continueWithGoogle'))}
                    />
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {!vm.bootstrapping && (
          <details className="mx-4 mt-3">
            <summary className="flex h-11 cursor-pointer select-none items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
              {String(t('admin.login.settings'))}
            </summary>
            <div className="mt-2 space-y-2.5 px-1 pb-1">
              <LabelHint
                htmlFor="admin-webhook-url"
                label={String(t('admin.login.webhookLabel'))}
                hint={String(t('admin.login.webhookHint'))}
              />
              <input
                id="admin-webhook-url"
                type="url"
                value={vm.webhookInput}
                onChange={e => vm.setWebhookInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className={`${CONFIG_INPUT_CLASS} h-11 font-mono text-xs placeholder:font-sans placeholder:text-slate-500 sm:text-[length:var(--text-13)]`}
              />
              <button
                type="button"
                onClick={() => void vm.handleSaveConnection()}
                disabled={vm.connectionStatus.testing}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100 disabled:opacity-60 sm:text-[length:var(--text-13)]"
              >
                {vm.connectionStatus.testing ? String(t('admin.login.testing')) : String(t('admin.login.saveAndTest'))}
              </button>
              {vm.connectionStatus.message ? (
                <p
                  role={vm.connectionStatus.success ? 'status' : 'alert'}
                  className={`rounded-xl p-3 text-sm leading-snug ${vm.connectionStatus.success ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70' : 'bg-red-50 text-red-800 ring-1 ring-red-200/70'}`}
                >
                  {vm.connectionStatus.message}
                </p>
              ) : null}
            </div>
          </details>
        )}



        {!vm.bootstrapping && syncError ? (
          <div role="alert" className="mx-4 mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200/70">
            <p className="font-semibold text-amber-900">{String(t('admin.common.attention'))}</p>
            <p className="mt-0.5 leading-snug text-amber-800 sm:text-[length:var(--text-13)]">{syncError}</p>
          </div>
        ) : null}

        {!vm.bootstrapping && (
          <div className="mt-4 pt-1 text-center">
            <p className="text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
              {dataMode === 'local'
                ? String(t('admin.login.modeLocal'))
                : String(t('admin.login.modeRemote'))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
