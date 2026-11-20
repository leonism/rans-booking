/**
 * Normalizes a phone/WhatsApp number to canonical digits suitable for wa.me links
 * and comparisons. Handles Indonesian formats and repairs common Google Sheets
 * numeric-coercion mangling (e.g. leading 0 stripped: "08123456789" -> "8123456789").
 */
export function normalizeWhatsAppNumber(phone: string | number | null | undefined): string {
  const raw = String(phone ?? '').trim();
  if (!raw) return '';

  let digits = raw.replace(/\D/g, '');
  if (!digits) return '';

  // Indonesia local format: 08xxxxxxxxxx -> 628xxxxxxxxxx
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }

  // Already international Indonesia format (+62 / 62)
  if (digits.startsWith('62')) {
    return digits;
  }

  // Missing leading 0 / mangled local mobile: 8xxxxxxxxx -> 628xxxxxxxxx
  // (typical Indonesian mobile numbers are ~9-13 digits without the leading 0)
  if (digits.startsWith('8') && digits.length >= 9 && digits.length <= 13) {
    return `62${digits}`;
  }

  // Other country codes or already-international numbers: keep cleaned digits.
  return digits;
}

/** Builds a wa.me link for a phone/WhatsApp number, or null when unavailable. */
export function buildWhatsAppLink(phone: string | number | null | undefined): string | null {
  const normalized = normalizeWhatsAppNumber(phone);
  return normalized ? `https://wa.me/${normalized}` : null;
}

/** Backward-compatible alias used by existing imports. */
export function toWhatsAppNumber(phone: string | number | null | undefined): string {
  return normalizeWhatsAppNumber(phone);
}
