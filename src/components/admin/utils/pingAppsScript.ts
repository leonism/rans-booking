import type { PingResult } from '@/src/components/admin/types';

interface AppsScriptPingPayload {
  success?: boolean;
  error?: string;
  message?: string;
  version?: string;
  buildId?: string;
  buildTimestamp?: string;
  buildProgress?: string;
  serverTime?: string;
  capabilities?: Record<string, boolean>;
}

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

    let data: AppsScriptPingPayload = {};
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
      // Saving the file in the editor does not change the live /exec URL. Only a
      // new deployment version does. These flags are computed from the code that
      // actually runs, so a truncated paste is detected too.
      if (!data.capabilities || !data.capabilities.chunkedConfigStorage) {
        const extra = [
          data.buildProgress ? `Build: ${data.buildProgress}` : data.buildId ? `Build ID: ${data.buildId}` : '',
          data.serverTime ? `Server time: ${data.serverTime}` : ''
        ].filter(Boolean).join(' · ');
        return {
          success: false,
          version: data.version,
          buildId: data.buildId,
          buildTimestamp: data.buildTimestamp,
          buildProgress: data.buildProgress,
          serverTime: data.serverTime,
          message:
            'Webhook aktif, tetapi deployment belum menjalankan penyimpanan konfigurasi terbaru (baris EMAIL_TEMPLATE_* + pemecahan sel >40.000 karakter). Tempel ulang seluruh isi Code.gs (jangan terpotong), lalu Deploy > Kelola deployment > ikon pensil > Versi: Versi baru > Deploy.' +
            (extra ? ` (${extra})` : '')
        };
      }
      const baseMessage = data.message || 'Webhook Apps Script aktif dan merespons normal.';
      const details: string[] = [];
      if (data.buildProgress && !baseMessage.includes(data.buildProgress)) details.push(`Build: ${data.buildProgress}`);
      else if (!data.buildProgress && data.buildId && !baseMessage.includes(data.buildId)) details.push(`Build ID: ${data.buildId}`);
      if (data.serverTime && !baseMessage.includes(data.serverTime)) details.push(`Server time: ${data.serverTime}`);
      if (data.buildTimestamp && !baseMessage.includes(data.buildTimestamp) && !(data.buildProgress || '').includes(data.buildTimestamp)) details.push(`Built: ${data.buildTimestamp}`);
      return {
        success: true,
        message: details.length ? `${baseMessage} (${details.join(' · ')})` : baseMessage,
        version: data.version,
        buildId: data.buildId,
        buildTimestamp: data.buildTimestamp,
        buildProgress: data.buildProgress,
        serverTime: data.serverTime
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
