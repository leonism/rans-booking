type SearchEntry = {
  title: string;
  path: string;
  locale: string;
  source: string;
  content: string;
};

type SearchIndex = {
  version: number;
  entries: SearchEntry[];
};

type SearchContext = {
  request: Request;
  env?: {
    ASSETS?: {
      fetch(input: Request | URL | string): Promise<Response>;
    };
  };
};

const MAX_QUERY_LENGTH = 200;
const MAX_RESULTS = 10;
const INDEX_PATH = '/.well-known/search-index.json';

function normalize(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function queryTerms(query: string): string[] {
  return normalize(query).match(/[\p{L}\p{N}]+/gu) ?? [];
}

function countOccurrences(text: string, term: string): number {
  let count = 0;
  let offset = 0;
  while ((offset = text.indexOf(term, offset)) !== -1) {
    count += 1;
    offset += term.length;
    if (count >= 8) break;
  }
  return count;
}

function scoreEntry(entry: SearchEntry, terms: string[], phrase: string): number {
  const title = normalize(entry.title);
  const path = normalize(entry.path);
  const content = normalize(entry.content);
  let score = 0;
  let matchedTerms = 0;

  for (const term of terms) {
    let termMatched = false;
    if (title.includes(term)) {
      score += 12;
      termMatched = true;
    }
    if (path.includes(term)) {
      score += 7;
      termMatched = true;
    }
    const occurrences = countOccurrences(content, term);
    if (occurrences > 0) {
      score += Math.min(occurrences, 5) * 2;
      termMatched = true;
    }
    if (termMatched) matchedTerms += 1;
  }

  if (matchedTerms === 0) return 0;
  score += matchedTerms * 3;
  if (phrase.length > 2 && (title.includes(phrase) || content.includes(phrase))) score += 10;
  return score;
}

function makeSnippet(content: string, terms: string[], maxLength = 240): string {
  const normalized = normalize(content);
  let matchAt = -1;
  for (const term of terms) {
    const index = normalized.indexOf(term);
    if (index >= 0 && (matchAt < 0 || index < matchAt)) matchAt = index;
  }

  if (content.length <= maxLength) return content;
  if (matchAt < 0) return content.slice(0, maxLength).trimEnd() + '…';

  const start = Math.max(0, matchAt - 90);
  const end = Math.min(content.length, start + maxLength);
  return (start > 0 ? '…' : '') + content.slice(start, end).trim() + (end < content.length ? '…' : '');
}

function markdownResponse(
  body: string,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(body.endsWith('\n') ? body : body + '\n', {
    status,
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'accept-query': 'q',
      'access-control-allow-origin': '*',
      'cache-control': status === 200 ? 'public, max-age=300, stale-while-revalidate=60' : 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function isSearchIndex(value: unknown): value is SearchIndex {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as SearchIndex;
  return candidate.version === 1 && Array.isArray(candidate.entries);
}

export const onRequestGet = async (context: SearchContext): Promise<Response> => {
  const url = new URL(context.request.url);
  const rawQuery = url.searchParams.get('q') ?? '';
  const query = rawQuery.replace(/\s+/g, ' ').trim();

  if (!query) {
    return markdownResponse(
      '# Search results\n\nA non-empty q query parameter is required.\n',
      400,
    );
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return markdownResponse(
      '# Search results\n\nThe query is too long. Use 200 characters or fewer.\n',
      400,
    );
  }

  const terms = queryTerms(query);
  if (terms.length === 0) {
    return markdownResponse('# Search results\n\nNo searchable terms were found in the query.\n', 400);
  }

  const assets = context.env?.ASSETS;
  if (!assets) {
    return markdownResponse(
      '# Search results\n\nThe search index is temporarily unavailable. Please retry shortly.\n',
      503,
      { 'retry-after': '60' },
    );
  }

  let indexResponse: Response;
  try {
    indexResponse = await assets.fetch(new URL(INDEX_PATH, url.origin));
  } catch {
    return markdownResponse(
      '# Search results\n\nThe search index is temporarily unavailable. Please retry shortly.\n',
      503,
      { 'retry-after': '60' },
    );
  }

  const contentType = indexResponse.headers.get('content-type') ?? '';
  if (!indexResponse.ok || !contentType.toLowerCase().includes('application/json')) {
    return markdownResponse(
      '# Search results\n\nThe search index is not ready yet. Please retry shortly.\n',
      503,
      { 'retry-after': '60' },
    );
  }

  let index: unknown;
  try {
    index = await indexResponse.json();
  } catch {
    return markdownResponse(
      '# Search results\n\nThe search index could not be read. Please retry shortly.\n',
      503,
      { 'retry-after': '60' },
    );
  }

  if (!isSearchIndex(index)) {
    return markdownResponse(
      '# Search results\n\nThe search index is unavailable or has an unsupported version.\n',
      503,
      { 'retry-after': '60' },
    );
  }

  const phrase = normalize(query);
  const results = index.entries
    .filter((entry) =>
      entry &&
      typeof entry.title === 'string' &&
      typeof entry.path === 'string' &&
      typeof entry.content === 'string' &&
      entry.path.startsWith('/') &&
      !entry.path.startsWith('//'),
    )
    .map((entry) => ({ entry, score: scoreEntry(entry, terms, phrase) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, MAX_RESULTS);

  const lines = [
    '# Search results',
    '',
    'Query: ' + query,
    'Results: ' + results.length,
    '',
  ];

  if (results.length === 0) {
    lines.push('No matching public pages or documentation were found.');
  } else {
    results.forEach(({ entry }, index) => {
      const title = entry.title.replace(/[\[\]]/g, '\\$&');
      const target = new URL(entry.path, url.origin).toString();
      const language = entry.locale === 'id' ? 'Bahasa Indonesia' : entry.locale === 'ja' ? '日本語' : 'English';
      lines.push((index + 1) + '. [' + title + '](' + target + ')');
      lines.push('   - Language: ' + language);
      lines.push('   - Type: ' + entry.source);
      lines.push('   - ' + makeSnippet(entry.content, terms));
    });
  }

  lines.push('', '---', 'Search endpoint: ' + url.origin + '/.well-known/search?q={query}');
  return markdownResponse(lines.join('\n'));
};
