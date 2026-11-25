import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, normalizeDateFormat, normalizeTimeFormat } from '@/src/utils/date';
import type { SystemConfig } from '@/src/types/booking';

/** Simulated live render with mock variables. */
export function renderEmailPreview(text: string, config: SystemConfig): string {
  return String(text || '')
    .replace(/\{\{visitorName\}\}/g, 'Budi Santoso & Keluarga')
    .replace(/\{\{bookingId\}\}/g, 'RANS-202611-001')
    .replace(/\{\{visitDate\}\}/g, formatDisplayDate('2026-11-12', normalizeDateFormat(config.dateFormat)))
    .replace(/\{\{timeSlot\}\}/g, formatDisplayTimeRange('10:00', '11:00', normalizeTimeFormat(config.timeFormat)))
    .replace(/\{\{previousVisitDate\}\}/g, formatDisplayDate('2026-11-10', normalizeDateFormat(config.dateFormat)))
    .replace(/\{\{previousTimeSlot\}\}/g, formatDisplayTimeRange('09:00', '10:00', normalizeTimeFormat(config.timeFormat)))
    .replace(/\{\{visitorCount\}\}/g, '4')
    .replace(/\{\{purpose\}\}/g, 'Donasi Popok & Susu Formula')
    .replace(/\{\{donationNotes\}\}/g, '5 kardus popok size M dan perlengkapan mandi balita')
    .replace(/\{\{orgAddress\}\}/g, config.location || DEFAULT_CONFIG.location)
    .replace(/\{\{orgPhone\}\}/g, config.contactPhone || DEFAULT_CONFIG.contactPhone)
    .replace(/\{\{orgName\}\}/g, config.organizationName || DEFAULT_CONFIG.organizationName)
    .replace(/\{\{confirmationCode\}\}/g, `${config.confirmationCodePrefix || DEFAULT_CONFIG.confirmationCodePrefix || 'KNF'}-48213`)
    .replace(/\{\{bookingURL\}\}/g, (config.publicContent?.bookingUrl || 'https://rans-booking.pages.dev/').trim() || 'https://rans-booking.pages.dev/')
    .replace(/\{\{bookingUrl\}\}/g, (config.publicContent?.bookingUrl || 'https://rans-booking.pages.dev/').trim() || 'https://rans-booking.pages.dev/')
    .replace(/\{\{adminNotes\}\}/g, 'Mohon maaf, jadwal pada sesi tersebut sedang penuh. Silakan pilih jadwal alternatif.');
}

/** Check if body contains HTML tags, format accordingly for preview. */
export function hasHtmlTags(text: string): boolean {
  return /<[a-z][\s\S]*>/i.test(text);
}

function escapePreviewHtml(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function renderEmailPreviewHtml(body: string, config: SystemConfig): string {
  const rendered = renderEmailPreview(body, config);
  if (hasHtmlTags(body)) return rendered;
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:#334155;white-space:normal;">${escapePreviewHtml(rendered).replace(/\n/g, '<br/>')}</div>`;
}

/** Wrap preview HTML in a document shell for iframe srcDoc rendering. */
export function renderEmailPreviewDocument(body: string, config: SystemConfig): string {
  const content = renderEmailPreviewHtml(body, config);
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <base target="_blank" />
    <style>
      html, body { margin: 0; padding: 0; background: #ffffff; }
      body { -webkit-text-size-adjust: 100%; }
      img { max-width: 100%; height: auto; }
      a { color: #C2185B; }
    </style>
  </head>
  <body>${content}</body>
</html>`;
}
