import type { Express } from 'express';
import { getSystemConfig } from '@/server/state.js';
import { enforceRateLimit } from '@/server/rateLimit.js';

const ALLOWED_ACTIONS = new Set([
  'ping_test',
  'get_booking_config',
  'get_slots',
  'create_booking',
  'admin_login',
  'admin_google_login',
  'get_auth_me',
  'admin_logout',
  'get_admin_data',
  'get_logs',
  'get_booking_status_history',
  'list_admin_users',
  'upload_profile_avatar',
  'create_admin_user',
  'update_admin_user',
  'delete_admin_user',
  'list_roles',
  'upsert_role',
  'delete_role',
  'revoke_admin_sessions',
  'list_admin_sessions',
  'save_config',
  'admin_create_booking',
  'update_status',
  'update_booking_schedule',
  'send_test_email',
  'test_calendar_connection',
  'sync_booking_calendar',
  'lookup_public_booking',
  'public_cancel_booking',
  'public_reschedule_booking'
]);

function getWebhookSecret(): string {
  return String(process.env.RANS_BOOKING_WEBHOOK_SECRET || '').trim();
}

function getWebhookUrl(): string {
  const envUrl = String(process.env.RANS_BOOKING_WEBHOOK_URL || process.env.WEBHOOK_URL || '').trim();
  if (envUrl) return envUrl;
  return String(getSystemConfig().googleSheetWebhookUrl || '').trim();
}

export function registerGasProxyRoutes(app: Express): void {
  app.post('/api/webhook/proxy', async (req, res) => {
    if (!enforceRateLimit(req, res, 'gas-proxy', 120, 60_000)) return;

    const payload = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? { ...(req.body as Record<string, unknown>) }
      : null;
    if (!payload) {
      return res.status(400).json({ success: false, code: 'INVALID_REQUEST', error: 'Payload tidak valid.' });
    }

    const action = String(payload.action || '').trim();
    if (!ALLOWED_ACTIONS.has(action)) {
      return res.status(400).json({ success: false, code: 'INVALID_REQUEST', error: 'Action tidak didukung.' });
    }

    // Lightweight boundary checks; GAS remains authoritative for auth/permissions.
    const token = String((payload as any).token || '').trim();
    const needsToken = new Set([
      'get_auth_me','admin_logout','get_admin_data','get_logs','get_booking_status_history','list_admin_users','upload_profile_avatar','create_admin_user','update_admin_user','delete_admin_user','list_roles','upsert_role','delete_role','revoke_admin_sessions','list_admin_sessions','save_config','admin_create_booking','update_status','update_booking_schedule','send_test_email','test_calendar_connection','sync_booking_calendar'
    ]);
    if (needsToken.has(action) && !token) {
      return res.status(401).json({ success: false, code: 'AUTH_REQUIRED', error: 'Sesi admin diperlukan.' });
    }
    if (action === 'admin_login' && !String((payload as any).key || '').trim()) {
      return res.status(400).json({ success: false, code: 'INVALID_REQUEST', error: 'Kunci admin diperlukan.' });
    }
    if (action === 'admin_google_login' && !String((payload as any).credential || '').trim()) {
      return res.status(400).json({ success: false, code: 'INVALID_REQUEST', error: 'Kredensial Google diperlukan.' });
    }
    if ((action === 'lookup_public_booking' || action === 'public_cancel_booking' || action === 'public_reschedule_booking')) {
      if (!String((payload as any).bookingId || '').trim() || !String((payload as any).confirmationCode || '').trim()) {
        return res.status(400).json({ success: false, code: 'INVALID_REQUEST', error: 'ID reservasi dan kode konfirmasi diperlukan.' });
      }
    }

    const webhookUrl = getWebhookUrl();
    if (!webhookUrl) {
      return res.status(503).json({ success: false, code: 'SERVICE_UNAVAILABLE', error: 'Webhook Apps Script belum dikonfigurasi.' });
    }

    const webhookSecret = getWebhookSecret();
    if (!webhookSecret) {
      return res.status(503).json({ success: false, code: 'SERVICE_UNAVAILABLE', error: 'Webhook secret server belum dikonfigurasi.' });
    }

    // Never trust/forward a client-supplied secret.
    delete (payload as Record<string, unknown>).webhookSecret;
    const forward = { ...payload, action } as Record<string, unknown>;

    const postToGas = async (bodyPayload: Record<string, unknown>) => {
      const upstream = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ ...bodyPayload, webhookSecret }),
        signal: AbortSignal.timeout(20000)
      });
      const text = await upstream.text();
      let data: unknown;
      try { data = JSON.parse(text); } catch { data = null; }
      return { upstream, data: data && typeof data === 'object' ? (data as Record<string, unknown>) : null };
    };

    try {
      // Real admin session verification at proxy layer (GAS authoritative).
      if (needsToken.has(action) && action !== 'get_auth_me') {
        const authCheck = await postToGas({ action: 'get_auth_me', token });
        const authData = authCheck.data;
        if (!authData) {
          return res.status(502).json({ success: false, code: 'UPSTREAM_ERROR', error: 'Verifikasi sesi admin gagal.' });
        }
        if (authData.success !== true) {
          const code = String(authData.code || '');
          const authFail = code === 'AUTH_REQUIRED' || code === 'AUTH_INVALID' || code === 'INVALID_TOKEN' || code === 'UNAUTHORIZED';
          if (authFail) {
            return res.status(401).json({
              success: false,
              code: 'AUTH_REQUIRED',
              error: String(authData?.error || 'Sesi admin tidak valid atau kedaluwarsa.')
            });
          }
          return res.status(502).json({ success: false, code: 'UPSTREAM_ERROR', error: 'Verifikasi sesi admin gagal.' });
        }
      }

      const { upstream, data } = await postToGas(forward);
      if (!data) {
        return res.status(502).json({ success: false, code: 'UPSTREAM_ERROR', error: 'Respons webhook tidak valid.' });
      }
      return res.status(upstream.ok ? 200 : 502).json(data);
    } catch {
      return res.status(503).json({ success: false, code: 'SERVICE_UNAVAILABLE', error: 'Layanan webhook sedang tidak dapat dihubungi.' });
    }
  });
}
