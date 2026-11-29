import { normalizeDigits, normalizeSearchText, parseSearchQuery, scoreKeywords, scoreTextMatch, tokenizeQuery } from '@/src/components/admin/search/searchUtils';
import type { ActionSearchItem, BookingSearchItem, NavigationSearchItem, SearchGroup, SearchItem } from '@/src/components/admin/search/searchTypes';

function scoreBookingItem(item: BookingSearchItem, query: string, tokens: string[]): number {
  const normalizedQuery = normalizeSearchText(query);
  const queryDigits = normalizeDigits(query);
  let score = 0;

  if (normalizedQuery && normalizeSearchText(item.bookingId) === normalizedQuery) score += 220;
  if (queryDigits && normalizeDigits(item.bookingId) === queryDigits) score += 180;
  if (item.keywords.some((k) => normalizeSearchText(k) === normalizedQuery)) score += 120;

  score += scoreTextMatch(item.title, query, tokens) * 2;
  score += scoreKeywords([item.contactLabel, item.subtitle || '', ...item.keywords], query, tokens);

  if (queryDigits) {
    const waDigits = normalizeDigits(item.contactLabel);
    if (waDigits.includes(queryDigits)) score += 80;
  }

  return score;
}

function scoreFeatureItem(item: NavigationSearchItem | ActionSearchItem, query: string, tokens: string[]): number {
  let score = 0;
  score += scoreTextMatch(item.title, query, tokens) * 2;
  score += scoreKeywords([item.subtitle || '', ...item.keywords], query, tokens);
  if (item.kind === 'action' && item.disabled) score -= 20;
  return score;
}

function normalizeStatusFilter(value: string): string {
  return normalizeSearchText(value).replace(/\s+/g, '_');
}

function matchesStatusFilter(booking: BookingSearchItem, wanted: string[]): boolean {
  if (wanted.length === 0) return true;
  const statusAliases: Record<string, string[]> = {
    pending: ['pending', 'menunggu', 'wait', 'waiting'],
    approved: ['approved', 'disetujui', 'approve', 'confirmed', 'terkonfirmasi'],
    declined: ['declined', 'ditolak', 'reject', 'rejected', 'tolak'],
    completed: ['completed', 'selesai', 'done', 'complete', 'hadir_selesai'],
    cancelled: ['cancelled', 'canceled', 'dibatalkan', 'batal', 'cancel'],
    no_show: ['no_show', 'noshow', 'no_show_up', 'tidak_hadir', 'no_show', 'absent', 'tidak_datang']
  };
  const bookingStatus = booking.status;
  return wanted.some((raw) => {
    const n = normalizeStatusFilter(raw);
    if (!n) return false;
    if (n === bookingStatus) return true;
    const aliases = statusAliases[bookingStatus] || [];
    return aliases.some((a) => a === n || normalizeStatusFilter(a) === n);
  });
}

function includesAny(haystack: string, needles: string[]): boolean {
  const h = normalizeSearchText(haystack);
  return needles.some((needle) => {
    const n = normalizeSearchText(needle);
    return n ? h.includes(n) : false;
  });
}

function matchesBookingFilters(item: BookingSearchItem, filters: ReturnType<typeof parseSearchQuery>['filters']): boolean {
  if (filters.status?.length && !matchesStatusFilter(item, filters.status)) return false;
  if (filters.name?.length && !includesAny(item.title, filters.name)) return false;
  if (filters.email?.length && !includesAny(item.contactLabel, filters.email)) return false;
  if (filters.whatsapp?.length) {
    const waHay = normalizeDigits(item.contactLabel) + ' ' + normalizeSearchText(item.contactLabel);
    const ok = filters.whatsapp.some((w) => {
      const digits = normalizeDigits(w);
      if (digits && waHay.replace(/\s/g, '').includes(digits)) return true;
      const n = normalizeSearchText(w);
      return n ? waHay.includes(n) : false;
    });
    if (!ok) return false;
  }
  if (filters.id?.length) {
    const idHay = normalizeSearchText(`${item.bookingId} ${item.title}`);
    const ok = filters.id.some((v) => {
      const n = normalizeSearchText(v);
      return n ? idHay.includes(n) : false;
    });
    if (!ok) return false;
  }
  return true;
}

export function searchAdminItems(items: SearchItem[], query: string, limitPerGroup = 8): SearchGroup[] {
  const parsed = parseSearchQuery(query);
  const textQuery = parsed.text;
  const tokens = tokenizeQuery(textQuery);
  const hasFilters = Object.values(parsed.filters).some((v) => Array.isArray(v) && v.length > 0);
  const hasText = tokens.length > 0;

  if (!hasText && !hasFilters) return [];

  const scored = items
    .map((item) => {
      if (item.kind === 'booking') {
        if (!matchesBookingFilters(item, parsed.filters)) return { item, score: 0 };
        if (!hasText) return { item, score: 30 };
        return { item, score: scoreBookingItem(item, textQuery, tokens) };
      }

      // Navigation/actions: only match on free text; hide when query is filter-only.
      if (!hasText) return { item, score: 0 };
      return { item, score: scoreFeatureItem(item, textQuery, tokens) };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));

  const groups: Array<SearchGroup['id']> = ['bookings', 'navigation', 'actions'];
  const labels: Record<SearchGroup['id'], string> = {
    bookings: 'Reservasi',
    navigation: 'Navigasi',
    actions: 'Aksi'
  };

  return groups
    .map((groupId) => {
      const groupItems = scored
        .filter((entry) => entry.item.group === groupId)
        .slice(0, limitPerGroup)
        .map((entry) => entry.item);
      return { id: groupId, label: labels[groupId], items: groupItems };
    })
    .filter((group) => group.items.length > 0);
}
