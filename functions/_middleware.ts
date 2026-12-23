/**
 * Markdown content negotiation for Cloudflare Pages (Free plan, *.pages.dev safe).
 * Serves pre-rendered .md when client explicitly prefers text/markdown.
 */
interface CfContext {
  request: Request;
  next: () => Promise<Response>;
}

function parseAccept(accept: string | null): Array<{ type: string; q: number }> {
  if (!accept) return [];
  return accept
    .split(',')
    .map((part, i) => {
      const bits = part.trim().split(';').map((s) => s.trim());
      const type = bits[0].toLowerCase();
      let q = 1;
      for (let j = 1; j < bits.length; j++) {
        const m = bits[j].match(/^q\s*=\s*([0-9.]+)$/i);
        if (m) q = Math.max(0, Math.min(1, Number(m[1])));
      }
      return { type, q, i };
    })
    .filter((x) => x.type && x.q > 0)
    .sort((a: any, b: any) => b.q - a.q || a.i - b.i)
    .map(({ type, q }) => ({ type, q }));
}

function markdownPreferred(accept: string | null): boolean {
  const entries = parseAccept(accept);
  if (entries.length === 0) return false;
  let mdExplicitQ = 0;
  let htmlExplicitQ = 0;
  for (const e of entries) {
    if (e.type === 'text/markdown' || e.type === 'text/*') mdExplicitQ = Math.max(mdExplicitQ, e.q);
    if (e.type === 'text/html') htmlExplicitQ = Math.max(htmlExplicitQ, e.q);
  }
  // */* alone (or absent markdown) must return HTML.
  return mdExplicitQ > 0 && mdExplicitQ >= htmlExplicitQ;
}

function candidateMdPaths(pathname: string): string[] {
  const p = pathname;
  if (p.endsWith('/')) return [`${p}index.md`];
  if (p.endsWith('.html')) return [p.slice(0, -5) + '.md'];
  // SPA routes like /buna may be requested without trailing slash
  return [`${p}.md`, `${p}/index.md`];
}

function stripBodyHeaders(headers: Headers): Headers {
  const out = new Headers(headers);
  for (const h of ['content-length', 'content-encoding', 'content-range', 'transfer-encoding', 'etag', 'last-modified']) {
    out.delete(h);
  }
  return out;
}

export async function onRequest(context: CfContext): Promise<Response> {
  const url = new URL(context.request.url);
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return context.next();
  }

  // Always set Vary: Accept on HTML-ish page responses; but easiest to only negotiate when preferred.
  if (!markdownPreferred(context.request.headers.get('accept'))) {
    const res = await context.next();
    // preserve HTML default; ensure Vary includes Accept for page responses
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) {
      const headers = new Headers(res.headers);
      const vary = headers.get('vary');
      if (!vary) headers.set('Vary', 'Accept');
      else if (!/\baccept\b/i.test(vary)) headers.set('Vary', `${vary}, Accept`);
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }
    return res;
  }

  for (const mdPath of candidateMdPaths(url.pathname)) {
    const mdUrl = new URL(mdPath, url.origin);
    const mdRes = await context.env?.ASSETS
      ? await context.env.ASSETS.fetch(new Request(mdUrl.toString(), { method: 'GET' }))
      : await fetch(mdUrl.toString());
    if (mdRes && mdRes.ok) {
      const headers = stripBodyHeaders(new Headers(mdRes.headers));
      headers.set('Content-Type', 'text/markdown; charset=utf-8');
      const vary = headers.get('vary');
      if (!vary) headers.set('Vary', 'Accept');
      else if (!/\baccept\b/i.test(vary)) headers.set('Vary', `${vary}, Accept`);
      // Optional token estimate headers
      const body = await mdRes.text();
      const estTokens = String(Math.max(1, Math.round(body.length / 4)));
      headers.set('x-markdown-tokens', estTokens);
      return new Response(context.request.method === 'HEAD' ? null : body, {
        status: 200,
        headers
      });
    }
  }

  // No markdown variant: fall through to HTML.
  const res = await context.next();
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('text/html')) {
    const headers = new Headers(res.headers);
    const vary = headers.get('vary');
    if (!vary) headers.set('Vary', 'Accept');
    else if (!/\baccept\b/i.test(vary)) headers.set('Vary', `${vary}, Accept`);
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
  return res;
}
