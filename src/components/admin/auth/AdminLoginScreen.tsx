import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { AdminLoginResult, DataMode } from '../../../types/booking';
import type { TestStatus } from '../types';
import { pingAppsScript } from '../utils/pingAppsScript';

interface AdminLoginScreenProps {
  webhookUrl: string;
  dataMode: DataMode | null;
  syncError: string;
  onLogin: (key: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
}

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
        ? `${result.message}${result.version ? ` (versi ${result.version})` : ''} Silakan masukkan kunci akses admin.`
        : result.message
    });
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 sm:px-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 border border-slate-200 shadow-2xs p-1.5">
          <img
            src="/assets/aistudio/rumahanaksurga_09862866.jpg"
            alt="Rumah Anak Surga Logo"
            className="w-full h-full object-contain rounded-xl"
          />
        </div>

        <h2 className="text-xl font-bold text-center text-slate-900 mb-1">
          Portal Pengurus (Buna)
        </h2>
        <p className="text-xs text-center text-slate-500 mb-6">
          Akses khusus pengurus Rumah Anak Surga Semarang untuk verifikasi dan kelola kunjungan.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-800 mb-1">
              Kunci Akses Admin
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={e => setKeyInput(e.target.value)}
                placeholder="Masukkan kunci akses pengurus"
                autoComplete="current-password"
                className="w-full px-3 py-2 pr-9 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                aria-label={showKey ? 'Sembunyikan kunci' : 'Tampilkan kunci'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              Kunci akses dibuat otomatis oleh Google Apps Script. Jalankan fungsi{' '}
              <code className="text-[#C2185B]">showAdminKey</code> di editor Apps Script untuk melihatnya.
            </p>
          </div>

          {authError && (
            <p className="text-xs text-red-500 bg-red-50 p-2.5 rounded-lg border border-red-200">
              {authError}
            </p>
          )}

          {syncError && (
            <p className="text-xs text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
              {syncError}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-2.5 text-xs font-bold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-xl transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoggingIn ? 'Memverifikasi kunci...' : 'Masuk Dashboard Pengurus'}
          </button>
        </form>

        <details className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <summary className="text-xs font-semibold text-slate-700 cursor-pointer select-none">
            Pengaturan Koneksi Google Apps Script
          </summary>
          <div className="mt-3 space-y-2">
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Tempel URL Web App yang berakhiran <code>/exec</code>. Setelah mengubah kode,
              buat <strong>versi deployment baru</strong> agar URL ini menjalankan kode terbaru.
            </p>
            <input
              type="url"
              value={webhookInput}
              onChange={e => setWebhookInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-3 py-2 text-[11px] font-mono bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
            />
            <button
              type="button"
              onClick={handleSaveConnection}
              disabled={connectionStatus.testing}
              className="w-full py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors disabled:opacity-60"
            >
              {connectionStatus.testing ? 'Menguji koneksi...' : 'Simpan & Uji Koneksi'}
            </button>
            {connectionStatus.message && (
              <p
                className={`text-[11px] p-2.5 rounded-lg border leading-relaxed ${
                  connectionStatus.success
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-red-50 text-red-800 border-red-200'
                }`}
              >
                {connectionStatus.message}
              </p>
            )}
          </div>
        </details>

        <div className="mt-6 pt-4 border-t border-slate-200 text-center">
          <p className="text-[11px] text-slate-500">
            {dataMode === 'local'
              ? 'Mode lokal aktif: kunci default hanya berlaku di browser ini.'
              : 'Akses diverifikasi langsung oleh server, bukan di dalam browser.'}
          </p>
        </div>
      </div>
    </div>
  );
};
