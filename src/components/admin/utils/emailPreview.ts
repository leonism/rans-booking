import { DEFAULT_CONFIG } from '../../../data/mockDatabase';
import { formatDisplayDate, normalizeDateFormat } from '../../../utils/date';
import type { SystemConfig } from '../../../types/booking';

/** Simulated live render with mock variables. */
export function renderEmailPreview(text: string, config: SystemConfig): string {
  return String(text || '')
    .replace(/\{\{visitorName\}\}/g, 'Budi Santoso & Keluarga')
    .replace(/\{\{bookingId\}\}/g, 'RANS-202611-001')
    .replace(/\{\{visitDate\}\}/g, formatDisplayDate('2026-11-12', normalizeDateFormat(config.dateFormat)))
    .replace(/\{\{timeSlot\}\}/g, '10:00 - 11:00')
    .replace(/\{\{visitorCount\}\}/g, '4')
    .replace(/\{\{purpose\}\}/g, 'Donasi Popok & Susu Formula')
    .replace(/\{\{donationNotes\}\}/g, '5 kardus popok size M dan perlengkapan mandi balita')
    .replace(/\{\{orgAddress\}\}/g, config.location || DEFAULT_CONFIG.location)
    .replace(/\{\{orgPhone\}\}/g, config.contactPhone || DEFAULT_CONFIG.contactPhone)
    .replace(/\{\{orgName\}\}/g, config.organizationName || DEFAULT_CONFIG.organizationName)
    .replace(/\{\{confirmationCode\}\}/g, 'KNF-48213');
}

/** Check if body contains HTML tags, format accordingly for preview. */
export function hasHtmlTags(text: string): boolean {
  return /<[a-z][\s\S]*>/i.test(text);
}

export function renderEmailPreviewHtml(body: string, config: SystemConfig): string {
  const rendered = renderEmailPreview(body, config);
  return hasHtmlTags(body) ? rendered : rendered.replace(/\n/g, '<br/>');
}
