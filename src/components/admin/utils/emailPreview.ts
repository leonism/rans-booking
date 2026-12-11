import { DEFAULT_CONFIG } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, normalizeDateFormat, normalizeTimeFormat } from '@/src/utils/date';
import type { SystemConfig } from '@/src/types/booking';

/** Simulated live render with mock variables. */
export function renderEmailPreview(text: string, config: SystemConfig): string {
  const baseUrl = (config.publicContent?.bookingUrl || 'https://rans-booking.pages.dev/').trim().replace(/\/+$/, '');
  return String(text || '')
    .replace(/\{\{logoUrl\}\}/g, `${baseUrl}/assets/img/rans-logo.png`)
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
  const baseUrl = (config.publicContent?.bookingUrl || 'https://rans-booking.pages.dev/').trim().replace(/\/+$/, '');
  const orgName = escapePreviewHtml(config.organizationName || DEFAULT_CONFIG.organizationName);
  const orgAddress = escapePreviewHtml(config.location || DEFAULT_CONFIG.location);
  const orgPhone = escapePreviewHtml(config.contactPhone || DEFAULT_CONFIG.contactPhone);
  const logoUrl = `${baseUrl}/assets/img/rans-logo.png`;
  if (hasHtmlTags(body)) {
    // Customised HTML saved before the logo header existed: add the brand strip when no logo is present.
    if (/<img[\s>]/i.test(rendered)) return rendered;
    return `<div style="margin:0;padding:16px 24px;background:#fff7fa;border-bottom:1px solid #f1d4e1;text-align:center;"><img src="${logoUrl}" width="48" height="48" alt="${orgName}" style="display:inline-block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;" /></div>${rendered}`;
  }
  return `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:18px 24px;color:#ffffff;">
        <div style="margin:0 0 12px;"><img src="${logoUrl}" width="48" height="48" alt="${orgName}" style="display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;" /></div>
        <h2 style="margin:0;font-size:18px;line-height:1.3;">${orgName}</h2>
      </div>
      <div style="padding:24px;font-size:14px;line-height:1.7;">${escapePreviewHtml(rendered).replace(/\n/g, '<br/>')}</div>
      <div style="border-top:1px solid #f1c4d6;padding:16px 24px;font-size:12px;line-height:1.7;color:#64748b;">
        <p style="margin:0;">${orgName}<br/>${orgAddress}<br/>WhatsApp: ${orgPhone}</p>
        <p style="margin:8px 0 0;"><a href="${baseUrl}" style="color:#BD428D;text-decoration:none;font-weight:600;">${escapePreviewHtml(baseUrl)}</a></p>
      </div>
    </div>
  </div>`;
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
