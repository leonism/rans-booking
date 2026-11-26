export function normalizeSearchText(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s/@._+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ParsedSearchQuery {
  text: string;
  filters: {
    status?: string[];
    email?: string[];
    name?: string[];
    whatsapp?: string[];
    id?: string[];
  };
}

const FILTER_KEYS: Record<string, keyof ParsedSearchQuery['filters']> = {
  status: 'status',
  email: 'email',
  mail: 'email',
  surel: 'email',
  name: 'name',
  nama: 'name',
  wa: 'whatsapp',
  whatsapp: 'whatsapp',
  phone: 'whatsapp',
  tel: 'whatsapp',
  telepon: 'whatsapp',
  hp: 'whatsapp',
  id: 'id',
  booking: 'id',
  reservasi: 'id',
};

export function parseSearchQuery(query: string): ParsedSearchQuery {
  const filters: ParsedSearchQuery['filters'] = {};
  const textParts: string[] = [];
  const regex = /(^|\s)([a-zA-Z_]+):\s*(?:"([^"]+)"|'([^']+)'|(\S+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(query)) !== null) {
    const leading = match[1] || '';
    const start = match.index + leading.length;
    textParts.push(query.slice(lastIndex, start));
    lastIndex = regex.lastIndex;

    const rawKey = String(match[2] || '').toLowerCase();
    const rawValue = (match[3] ?? match[4] ?? match[5] ?? '').trim();
    const key = FILTER_KEYS[rawKey];
    if (key && rawValue) {
      const arr = filters[key] ?? [];
      arr.push(rawValue);
      filters[key] = arr;
    } else {
      textParts.push(match[0].trimStart());
    }
  }
  textParts.push(query.slice(lastIndex));

  return {
    text: textParts.join(' ').replace(/\s+/g, ' ').trim(),
    filters,
  };
}

export function tokenizeQuery(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

export function normalizeDigits(value: string): string {
  return String(value || '').replace(/\D/g, '');
}

function includesToken(haystack: string, token: string): boolean {
  return haystack.includes(token);
}

export function scoreTextMatch(text: string, query: string, tokens: string[]): number {
  const normalized = normalizeSearchText(text);
  if (!normalized || tokens.length === 0) return 0;

  const allMatch = tokens.every((token) => includesToken(normalized, token));
  if (!allMatch) return 0;

  const normalizedQuery = normalizeSearchText(query);
  let score = 0;
  if (normalized === normalizedQuery) score += 120;
  else if (normalized.startsWith(normalizedQuery)) score += 90;
  else if (normalized.includes(normalizedQuery)) score += 60;

  for (const token of tokens) {
    if (normalized === token) score += 24;
    else if (normalized.startsWith(token)) score += 16;
    else if (normalized.includes(token)) score += 8;
  }

  return score;
}

export function scoreKeywords(keywords: string[], query: string, tokens: string[]): number {
  let best = 0;
  for (const keyword of keywords) {
    best = Math.max(best, scoreTextMatch(keyword, query, tokens));
  }
  return best;
}
