import type { PingResult } from '../types';

/** Pings a deployed Apps Script web app directly from the browser. */
export async function pingAppsScript(url: string): Promise<PingResult> {
  if (!url) {
    return { success: false, message: 'URL webhook Google Apps Script belum diisi.' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      signal: controller.signal,
      body: JSON.stringify({ action: 'ping_test', timestamp: new Date().toISOString() })
    });
    const text = await res.text();

    if (!res.ok) {
      return { success: false, message: `Webhook merespons HTTP ${res.status}.` };
    }

    let data: { success?: boolean; error?: string; message?: string; version?: string } = {};
    try {
      data = JSON.parse(text);
    } catch {
      return {
        success: false,
        message:
          'URL ini tidak mengembalikan JSON Apps Script. Pastikan memakai URL deployment yang berakhiran /exec dan versi deployment terbaru.'
      };
    }

    if (data.success) {
      // Older deployments answer ping_test but do not expose the script
      // version and lack admin_login. Detect that up front so the admin does
      // not get stuck on a misleading "wrong key" error.
      if (!data.version) {
        return {
          success: false,
          message:
            'Webhook aktif, tetapi versi deployment masih lama (tidak melaporkan versi). Buka Apps Script > Deploy > Kelola deployment > edit > Versi: Versi baru > Deploy, lalu uji lagi.'
        };
      }
      return {
        success: true,
        message: data.message || 'Webhook Apps Script aktif dan merespons normal.',
        version: data.version
      };
    }
    return { success: false, message: data.error || 'Webhook merespons, tetapi menolak ping test.' };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error && error.name === 'AbortError'
          ? 'Koneksi ke webhook melebihi batas waktu.'
          : 'Gagal terhubung. Pastikan Web App dideploy dengan akses "Siapa saja (Anyone)".'
    };
  } finally {
    clearTimeout(timeout);
  }
}
