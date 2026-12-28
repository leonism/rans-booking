import { getSystemConfig } from '@/server/state.js';

export function getGasWebhookUrl(): string {
  const envUrl = String(process.env.RANS_BOOKING_WEBHOOK_URL || process.env.WEBHOOK_URL || '').trim();
  if (envUrl) return envUrl;
  return String(getSystemConfig().googleSheetWebhookUrl || '').trim();
}

export function getGasWebhookSecret(): string {
  return String(process.env.RANS_BOOKING_WEBHOOK_SECRET || '').trim();
}

export function isGasBackendEnabled(): boolean {
  return Boolean(getGasWebhookUrl());
}

export async function callGasJson(payload: unknown, timeoutMs = 25000): Promise<any> {
  const webhookUrl = getGasWebhookUrl();
  if (!webhookUrl) {
    const err: any = new Error('Webhook Apps Script belum dikonfigurasi.');
    err.code = 'SERVICE_UNAVAILABLE';
    err.status = 503;
    throw err;
  }
  const webhookSecret = getGasWebhookSecret();
  const bodyPayload = payload && typeof payload === 'object' && !Array.isArray(payload)
    ? { ...(payload as Record<string, unknown>) }
    : payload;
  if (bodyPayload && typeof bodyPayload === 'object' && !Array.isArray(bodyPayload)) {
    delete (bodyPayload as Record<string, unknown>).webhookSecret;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...(bodyPayload as Record<string, unknown>), ...(webhookSecret ? { webhookSecret } : {}) }),
      signal: controller.signal
    });
    const text = await upstream.text();
    let data: any;
    try { data = JSON.parse(text); } catch { data = null; }
    if (!upstream.ok) {
      const err: any = new Error(data?.error || `Permintaan webhook gagal (HTTP ${upstream.status}).`);
      err.code = data?.code || 'UPSTREAM_ERROR';
      err.status = upstream.status >= 400 ? upstream.status : 502;
      err.data = data;
      throw err;
    }
    if (!data || typeof data !== 'object') {
      const err: any = new Error('Respons webhook tidak valid.');
      err.code = 'UPSTREAM_ERROR';
      err.status = 502;
      throw err;
    }
    return data;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      const err: any = new Error('Permintaan webhook terlalu lama.');
      err.code = 'TIMEOUT';
      err.status = 504;
      throw err;
    }
    if (error?.status) throw error;
    const err: any = new Error(error?.message || 'Layanan webhook sedang tidak dapat dihubungi.');
    err.code = 'SERVICE_UNAVAILABLE';
    err.status = 503;
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function callGasGet(timeoutMs = 15000): Promise<any> {
  const webhookUrl = getGasWebhookUrl();
  if (!webhookUrl) {
    const err: any = new Error('Webhook Apps Script belum dikonfigurasi.');
    err.code = 'SERVICE_UNAVAILABLE';
    err.status = 503;
    throw err;
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const upstream = await fetch(webhookUrl, { method: 'GET', signal: controller.signal });
    const text = await upstream.text();
    let data: any;
    try { data = JSON.parse(text); } catch { data = null; }
    if (!upstream.ok || !data || typeof data !== 'object') {
      const err: any = new Error(data?.error || 'Respons webhook tidak valid.');
      err.code = data?.code || 'UPSTREAM_ERROR';
      err.status = upstream.ok ? 502 : upstream.status;
      throw err;
    }
    return data;
  } catch (error: any) {
    if (error?.name === 'AbortError') {
      const err: any = new Error('Permintaan webhook terlalu lama.');
      err.code = 'TIMEOUT';
      err.status = 504;
      throw err;
    }
    if (error?.status) throw error;
    const err: any = new Error(error?.message || 'Layanan webhook sedang tidak dapat dihubungi.');
    err.code = 'SERVICE_UNAVAILABLE';
    err.status = 503;
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
