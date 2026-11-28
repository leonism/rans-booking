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
    const response = await fetch(url, { ...init, signal: controller.signal });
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
  } finally {
    clearTimeout(timeout);
  }
}

export async function callWebhook(url: string, payload: unknown, timeoutMs: number = 25000): Promise<any> {
  if (!url) throw new ApiError('URL webhook Google Apps Script belum dikonfigurasi.', 'CONFIG');
  const requestPayload =
    payload && typeof payload === 'object' && !Array.isArray(payload)
      ? { ...(payload as Record<string, unknown>), clientUserAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '' }
      : payload;
  const data = await fetchJson(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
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
  return { Authorization: `Bearer ${token}` };
}
