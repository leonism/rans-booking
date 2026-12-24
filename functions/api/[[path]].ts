interface Env {
  RANS_BOOKING_GATEWAY_ORIGIN?: string;
  BOOKING_MCP?: { fetch: (request: Request) => Promise<Response> };
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);

  // Service binding preferred (no public hop).
  if (env.BOOKING_MCP && typeof env.BOOKING_MCP.fetch === 'function') {
    return env.BOOKING_MCP.fetch(request);
  }

  const origin = String(env.RANS_BOOKING_GATEWAY_ORIGIN || '').trim().replace(/\/+$/, '');
  if (!origin) {
    return new Response(JSON.stringify({
      success: false,
      code: 'SERVICE_UNAVAILABLE',
      error: 'Gateway booking belum dikonfigurasi untuk Pages Functions.'
    }), { status: 503, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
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
