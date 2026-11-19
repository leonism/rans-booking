import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Info } from 'lucide-react';
import type { AdminLoginResult, DataMode } from '../../../types/booking';
import type { TestStatus } from '../types';
import { pingAppsScript } from '../utils/pingAppsScript';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

interface AdminLoginScreenProps {
  webhookUrl: string;
  dataMode: DataMode | null;
  syncError: string;
  onLogin: (key: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
}

const LabelHint: React.FC<{ label: string; hint: string; htmlFor?: string }> = ({ label, hint, htmlFor }) => (
  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700 sm:text-[13px]">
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
      <TooltipContent showArrow className="max-w-[18rem] text-left font-normal">
        {hint}
      </TooltipContent>
    </Tooltip>
  </span>
);

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  webhookUrl,
  dataMode,
  syncError,
  onLogin,
  onSetWebhookUrl
}) => {
  const [keyInput, setKeyInput] = useState<string>('');
  const [showKey, setShowKey] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [webhookInput, setWebhookInput] = useState<string>(webhookUrl || '');
  const [connectionStatus, setConnectionStatus] = useState<TestStatus>({ testing: false });

  useEffect(() => {
    setWebhookInput(webhookUrl || '');
  }, [webhookUrl]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setAuthError('Masukkan kunci akses admin terlebih dahulu.');
      return;
    }
    setIsLoggingIn(true);
    setAuthError('');
    try {
      const result = await onLogin(keyInput.trim());
      if (!result.ok) {
        setAuthError(result.message || 'Kunci akses admin salah.');
      } else {
        setKeyInput('');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal masuk ke dashboard.';
      setAuthError(
        /unknown action|action tidak dikenal/i.test(message)
          ? 'Deployment Apps Script masih versi lama sehingga belum punya fitur login admin. Buka Apps Script > Deploy > Kelola deployment > edit > Versi: Versi baru > Deploy, lalu coba lagi dengan kunci yang sama.'
          : message
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Save the webhook URL from the login screen, then ping it so the admin can
  // immediately see whether the deployment is usable.
  const handleSaveConnection = async () => {
    const url = webhookInput.trim();
    onSetWebhookUrl(url);
    if (!url) {
      setConnectionStatus({
        testing: false,
        success: false,
        message: 'URL webhook dikosongkan. Aplikasi akan memakai mode lokal/API.'
      });
      return;
    }
    setConnectionStatus({ testing: true });
    const result = await pingAppsScript(url);
    setConnectionStatus({
      testing: false,
      success: result.success,
      message: result.success
        ? `${result.message}${result.version ? ` (versi ${result.version}${result.buildId ? ` · build ${result.buildId}` : ''})` : ''} Silakan masukkan kunci akses admin.`
        : result.message
    });
  };

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-md items-center justify-center px-4 py-10 sm:px-6 sm:py-14">
      <div className="w-full rounded-3xl bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_40px_-24px_rgba(15,23,42,0.2)] ring-1 ring-slate-200/70 sm:p-8">
        <div className="mb-6 text-center">
          <img
            src="/assets/img/rans-logo.png"
            alt="Logo Rumah Anak Surga"
            className="mx-auto mb-4 h-16 w-auto sm:h-20"
          />
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-[1.35rem]">
            Portal Pengurus
          </h2>
          <p className="mt-1.5 text-sm leading-snug text-slate-500">
            Akses khusus pengurus Rumah Anak Surga Semarang untuk verifikasi dan kelola kunjungan.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <LabelHint
              htmlFor="admin-access-key"
              label="Kunci Akses Admin"
              hint="Kunci rahasia pengurus untuk masuk ke dashboard. Dikelola oleh Google Apps Script (bukan disimpan di browser saat verifikasi server)."
            />
            <div className="relative">
              <input
                id="admin-access-key"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder="Masukkan kunci akses pengurus"
                autoComplete="current-password"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-primary"
                aria-label={showKey ? 'Sembunyikan kunci' : 'Tampilkan kunci'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-snug text-slate-500 sm:text-[13px]">
              Kunci dibuat oleh Google Apps Script. Jalankan fungsi{' '}
              <code className="font-mono text-brand-dark">showAdminKey</code> di editor Apps Script untuk melihatnya.
            </p>
          </div>

          {authError && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200/70">
              {authError}
            </p>
          )}

          {syncError && (
            <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200/70">
              {syncError}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoggingIn}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-brand-dark active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoggingIn ? 'Memverifikasi kunci…' : 'Masuk Dashboard Pengurus'}
          </button>
        </form>

        <details className="mt-5 rounded-2xl bg-slate-50/80 p-3 ring-1 ring-slate-200/70 sm:p-4">
          <summary className="cursor-pointer select-none text-xs font-medium text-slate-800 sm:text-[13px]">
            Pengaturan Koneksi Google Apps Script
          </summary>
          <div className="mt-3 space-y-2.5">
            <LabelHint
              htmlFor="admin-webhook-url"
              label="URL Webhook Google Apps Script"
              hint="URL Web App deployment (berakhiran /exec) yang digunakan aplikasi untuk sinkronisasi dan verifikasi admin. Setelah update kode, deploy versi baru."
            />
            <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
              Tempel URL Web App yang berakhiran <code className="font-mono">/exec</code>. Setelah mengubah kode,
              buat <strong className="font-semibold text-slate-700">versi deployment baru</strong> agar URL menjalankan kode terbaru.
            </p>
            <input
              id="admin-webhook-url"
              type="url"
              value={webhookInput}
              onChange={e => setWebhookInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15 sm:text-[13px]"
            />
            <button
              type="button"
              onClick={handleSaveConnection}
              disabled={connectionStatus.testing}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-slate-100 disabled:opacity-60 sm:text-[13px]"
            >
              {connectionStatus.testing ? 'Menguji koneksi…' : 'Simpan & Uji Koneksi'}
            </button>
            {connectionStatus.message && (
              <p
                role={connectionStatus.success ? 'status' : 'alert'}
                className={`rounded-xl p-3 text-sm leading-snug ${
                  connectionStatus.success
                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
                    : 'bg-red-50 text-red-800 ring-1 ring-red-200/70'
                }`}
              >
                {connectionStatus.message}
              </p>
            )}
          </div>
        </details>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <p className="text-xs leading-snug text-slate-500 sm:text-[13px]">
            {dataMode === 'local'
              ? 'Mode lokal aktif: kunci default hanya berlaku di browser ini.'
              : 'Akses diverifikasi langsung oleh server, bukan di dalam browser.'}
          </p>
        </div>
      </div>
    </div>
  );
};
