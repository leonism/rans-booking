export const onRequestGet: PagesFunction = async (context) => {
  const url = new URL(context.request.url);
  const q = (url.searchParams.get('q') || '').trim().toLowerCase();
  const origin = url.origin;

  const docs = [
    { path: '/index.md', title: 'RAnS Booking', url: `${origin}/` },
    { path: '/docs/index.md', title: 'Documentation', url: `${origin}/docs` },
    { path: '/docs/openapi.yaml', title: 'OpenAPI spec', url: `${origin}/docs/openapi.yaml` },
    { path: '/llms.txt', title: 'LLMs', url: `${origin}/llms.txt` }
  ];

  const terms = q ? q.split(/\s+/).filter(Boolean) : [];
  const results: Array<{ title: string; url: string; snippet: string }> = [];

  for (const doc of docs) {
    let text = '';
    try {
      const res = await context.env.ASSETS.fetch(new URL(doc.path, origin));
      if (res.ok) text = await res.text();
    } catch {
      // ignore missing asset
    }
    const hay = text.toLowerCase();
    const matched = terms.length === 0 || terms.every((t) => hay.includes(t));
    if (!matched && q) continue;
    let snippet = '';
    if (q && text) {
      const idx = hay.indexOf(terms[0]);
      const start = Math.max(0, idx - 80);
      snippet = text.slice(start, start + 220).replace(/\s+/g, ' ').trim();
    } else {
      snippet = text.slice(0, 180).replace(/\s+/g, ' ').trim();
    }
    results.push({ title: doc.title, url: doc.url, snippet: snippet || doc.title });
    if (results.length >= 10) break;
  }

  const lines = ['# Search results', '', `Query: ${q || '(empty)'}`, ''];
  if (results.length === 0) {
    lines.push('No results found.');
  } else {
    for (const r of results) {
      lines.push(`- [${r.title}](${r.url})`);
      if (r.snippet) lines.push(`  - ${r.snippet}`);
    }
  }
  lines.push('', '---', `Endpoint: ${origin}/.well-known/search?q={query}`);

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=300',
      'vary': 'Accept',
      'accept-query': 'q'
    }
  });
};
