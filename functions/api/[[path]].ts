interface Env {
  RANS_BOOKING_GATEWAY_ORIGIN?: string;
  BOOKING_MCP?: { fetch: (request: Request) => Promise<Response> };
}

function isLoopOrigin(requestUrl: URL, origin: string): boolean {
  try {
    const upstream = new URL(origin);
    if (upstream.origin === requestUrl.origin) return true;
    // Common misconfig: points to same host without scheme normalization.
    if (upstream.host === requestUrl.host) return true;
    return false;
  } catch {
    return true; // invalid origin is unsafe
  }
}

export const onRequest = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;
  const url = new URL(request.url);

  // Service binding preferred (no public hop).
  if (env.BOOKING_MCP && typeof env.BOOKING_MCP.fetch === 'function') {
    return env.BOOKING_MCP.fetch(request);
  }
  if (env.BOOKING_MCP && typeof (env.BOOKING_MCP as any).fetch !== 'function') {
    return new Response(JSON.stringify({
      success: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Binding BOOKING_MCP tidak valid.'
    }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  }

  const origin = String(env.RANS_BOOKING_GATEWAY_ORIGIN || '').trim().replace(/\/+$/, '');
  if (!origin) {
    return new Response(JSON.stringify({
      success: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Gateway booking belum dikonfigurasi untuk Pages Functions.'
    }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  }
  if (isLoopOrigin(url, origin)) {
    return new Response(JSON.stringify({
      success: false,
      code: 'CONFIG_ERROR',
      error: 'Konfigurasi gateway tidak valid: origin gateway tidak boleh mengarah ke host yang sama.'
    }), { status: 500, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
  }

  const upstream = new URL(url.pathname + url.search, origin);
  const headers = new Headers(request.headers);
  headers.delete('host');
  return fetch(new Request(upstream.toString(), {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
    redirect: 'manual'
  }));
};
