export class ApiError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export function isAuthError(error: unknown): boolean {
  return error instanceof ApiError && (error.code === 'AUTH_REQUIRED' || error.status === 401);
}

export async function fetchJson(
  url: string,
  init?: RequestInit,
  timeoutMs: number = 12000
): Promise<any> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { credentials: 'same-origin', ...init, signal: controller.signal });
    const text = await response.text();
    let data: any;
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError(
        'Respons server tidak valid (bukan JSON). Periksa URL deployment Apps Script dan pastikan versi terbaru sudah dideploy.',
        'INVALID_RESPONSE',
        response.status
      );
    }

    if (!response.ok) {
      throw new ApiError(
        data?.error || `Permintaan gagal (HTTP ${response.status}).`,
        data?.code,
        response.status
      );
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Permintaan terlalu lama. Periksa koneksi internet Anda, lalu coba lagi.', 'TIMEOUT');
    }
    const message = error instanceof Error ? error.message : String(error);
    if (/failed to fetch|networkerror|load failed/i.test(message)) {
      throw new ApiError(
        'Tidak dapat terhubung ke server. Periksa koneksi internet atau URL webhook Google Apps Script, lalu coba lagi.',
        'NETWORK_ERROR'
      );
    }
    throw new ApiError(message || 'Permintaan gagal.', 'NETWORK_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}

export async function callWebhook(_url: string, payload: unknown, timeoutMs: number = 25000): Promise<any> {
  // Never call Apps Script directly from browser: PR #18 requires server-side webhook secret.
  // Same-origin proxy injects RANS_BOOKING_WEBHOOK_SECRET server-side.
  void _url;
  const requestPayload =
    payload && typeof payload === 'object' && !Array.isArray(payload)
      ? {
          ...(payload as Record<string, unknown>),
          clientUserAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
          clientId: getClientId()
        }
      : payload;
  if (requestPayload && typeof requestPayload === 'object' && !Array.isArray(requestPayload)) {
    delete (requestPayload as any).webhookSecret;
  }
  const data = await fetchJson(
    '/api/webhook/proxy',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestPayload)
    },
    timeoutMs
  );
  if (!data || data.success !== true) {
    throw new ApiError(data?.error || 'Webhook menolak permintaan.', data?.code);
  }
  return data;
}

export function authHeader(token: string): Record<string, string> {
  // Express API mode uses the HttpOnly same-origin session cookie.
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Stable, anonymous browser id used only as a coarse rate-limit bucket key for
 * the public Apps Script endpoints (which cannot see the caller IP). It is not
 * an identity or authentication token.
 */
function getClientId(): string {
  if (typeof localStorage === 'undefined') return '';
  const key = 'rans-public-client-id';
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `c-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, id);
    return id;
  } catch {
    return '';
  }
}
