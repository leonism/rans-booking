import React from 'react';
import { Info } from 'lucide-react';
import type { AdminLoginResult, DataMode } from '@/src/types/booking';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { Skeleton } from '@/src/components/ui/skeleton';
import { useAdminLoginScreen } from '@/src/components/admin/auth/useAdminLoginScreen';

interface AdminLoginScreenProps {
  webhookUrl: string;
  dataMode: DataMode | null;
  syncError: string;
  googleClientId?: string;
  onGoogleLogin: (credential: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
}

const LabelHint: React.FC<{ label: string; hint: string; htmlFor?: string }> = ({ label, hint, htmlFor }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[length:var(--text-13)]">
    {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span>{label}</span>}
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          className="inline-flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          aria-label={`Info: ${label}`}
        >
          <Info className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow className="max-w-[var(--size-tooltip-max)] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  webhookUrl,
  dataMode,
  syncError,
  googleClientId,
  onGoogleLogin,
  onSetWebhookUrl
}) => {
  const vm = useAdminLoginScreen({ webhookUrl, googleClientId, onGoogleLogin, onSetWebhookUrl });

  return (
    <div className="mx-auto flex min-h-svh max-w-md items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full rounded-3xl bg-white p-6 shadow-elevated ring-1 ring-slate-200/70 sm:p-8">
        {vm.bootstrapping ? (
          <div aria-busy="true" aria-label="Memuat halaman masuk">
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
              <img src="/assets/img/rans-logo.png" alt="Logo Rumah Anak Surga" className="mx-auto mb-4 h-20 w-auto sm:h-24" />
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-[1.35rem]">Portal Pengurus</h2>
              <p className="mt-1.5 text-sm leading-snug text-slate-500">
                Masuk menggunakan akun Google yang telah diberi akses oleh Super Admin.
              </p>
            </div>
            <div className="space-y-3">
              <div className="rounded-2xl px-4 pt-4 pb-0">
                {!vm.clientId ? (
                  <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200/70">
                    Google OAuth Client ID belum dikonfigurasi. Set `VITE_GOOGLE_CLIENT_ID` atau isi `googleOAuthClientId` di konfigurasi sistem.
                  </p>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    {vm.isLoggingIn ? (
                      <p className="flex items-center justify-center gap-2 text-sm font-medium text-slate-700" role="status" aria-live="polite">
                        <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-primary" aria-hidden="true" />
                        <span className="animate-pulse">Memverifikasi akun Google…</span>
                      </p>
                    ) : null}
                    {vm.authError ? (
                      <p role="alert" className="flex h-11 w-full items-center justify-center rounded-full bg-red-50 px-4 text-center text-sm text-red-800 ring-1 ring-red-200/70">{vm.authError}</p>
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
                        <span>Continue with Google</span>
                      </div>
                      <div
                        ref={vm.buttonRef}
                        className="absolute inset-0 overflow-hidden rounded-full opacity-[0.01] [&_iframe]:h-full [&_iframe]:w-full [&>div]:!w-full"
                        aria-label="Continue with Google"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {!vm.bootstrapping && (
          <details className="mx-4 mt-3">
            <summary className="flex h-11 cursor-pointer select-none items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
              Settings
            </summary>
            <div className="mt-2 space-y-2.5 px-1 pb-1">
              <LabelHint
                htmlFor="admin-webhook-url"
                label="URL Webhook Google Apps Script"
                hint="URL Web App deployment (berakhiran /exec) untuk sinkronisasi dan autentikasi admin."
              />
              <input
                id="admin-webhook-url"
                type="url"
                value={vm.webhookInput}
                onChange={e => vm.setWebhookInput(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-500 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[length:var(--text-13)]"
              />
              <button
                type="button"
                onClick={() => void vm.handleSaveConnection()}
                disabled={vm.connectionStatus.testing}
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100 disabled:opacity-60 sm:text-[length:var(--text-13)]"
              >
                {vm.connectionStatus.testing ? 'Menguji koneksi…' : 'Simpan & Uji Koneksi'}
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
          <p role="alert" className="mx-4 mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200/70">
            {syncError}
          </p>
        ) : null}

        {!vm.bootstrapping && (
          <div className="mt-4 pt-1 text-center">
            <p className="text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
              {dataMode === 'local'
                ? 'Mode lokal aktif: Google Sign-In membutuhkan backend webhook/API untuk verifikasi.'
                : 'Akses diverifikasi oleh backend. Hanya akun Google yang diotorisasi yang dapat masuk.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
