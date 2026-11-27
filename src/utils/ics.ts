import type { Booking, SystemConfig } from '@/src/types/booking';
import { normalizeCalendarEventSettings, resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange } from '@/src/utils/date';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toUtcStamp(date: Date): string {
  return (
    date.getUTCFullYear().toString() +
    pad2(date.getUTCMonth() + 1) +
    pad2(date.getUTCDate()) +
    'T' +
    pad2(date.getUTCHours()) +
    pad2(date.getUTCMinutes()) +
    pad2(date.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(value: string): string {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function foldIcsLine(line: string): string {
  // RFC5545 line folding at 75 octets is recommended; simple char-based fold is fine here.
  const limit = 73;
  if (line.length <= limit) return line;
  let out = '';
  for (let i = 0; i < line.length; i += limit) {
    out += (i === 0 ? '' : '\r\n ') + line.slice(i, i + limit);
  }
  return out;
}

function renderCalendarTemplate(template: string, vars: Record<string, string>): string {
  return String(template || '').replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, (_m, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : ''
  );
}

function buildCalendarVars(booking: Booking, config: SystemConfig): Record<string, string> {
  const purpose = resolvePurposeLabel(booking.purpose, config.visitPurposes) || booking.purpose || '';
  return {
    visitorName: booking.visitorName || '',
    bookingId: booking.id || '',
    visitDate: formatDisplayDate(booking.visitDate, config.dateFormat),
    timeSlot: formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat),
    timezone: config.timezone || 'WIB',
    visitorCount: String(booking.visitorCount || ''),
    purpose,
    donationNotes: booking.donationNotes || '-',
    adminNotes: booking.adminNotes || '-',
    orgName: config.organizationName || 'Rumah Anak Surga',
    orgAddress: config.location || '',
    orgPhone: config.contactPhone || ''
  };
}

export function buildBookingIcs(booking: Booking, config: SystemConfig): string | null {
  const { visitDate, timeSlotStart, timeSlotEnd } = booking;
  if (!visitDate || !timeSlotStart || !timeSlotEnd) return null;

  // Booking times use the configured display timezone (default WIB/UTC+7).
  const tzOffset = config.timezone === 'WITA' ? '+08:00' : config.timezone === 'WIT' ? '+09:00' : '+07:00';
  const start = new Date(`${visitDate}T${timeSlotStart}:00${tzOffset}`);
  const end = new Date(`${visitDate}T${timeSlotEnd}:00${tzOffset}`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

  const uid = `${booking.id || 'booking'}@rumah-anak-surga`;
  const now = new Date();
  const cal = normalizeCalendarEventSettings(config.calendarSettings, config);
  const vars = buildCalendarVars(booking, config);
  const summary =
    renderCalendarTemplate(cal.titleTemplate, vars) ||
    `Kunjungan ${config.organizationName || 'Rumah Anak Surga'} - ${booking.visitorName || booking.id || 'Reservasi'}`;
  const location = String(cal.location || config.location || '');
  const description =
    renderCalendarTemplate(cal.descriptionTemplate, vars) ||
    [
      `Kode Booking: ${booking.id || '-'}`,
      booking.visitorName ? `Nama: ${booking.visitorName}` : '',
      booking.visitorCount ? `Jumlah: ${booking.visitorCount} orang` : '',
      booking.organization ? `Instansi/Komunitas: ${booking.organization}` : '',
      vars.purpose ? `Tujuan: ${vars.purpose}` : '',
      booking.whatsapp ? `WhatsApp: ${booking.whatsapp}` : '',
      booking.email ? `Email: ${booking.email}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rumah Anak Surga//RAnS Booking//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    foldIcsLine(`UID:${escapeIcsText(uid)}`),
    `DTSTAMP:${toUtcStamp(now)}`,
    `DTSTART:${toUtcStamp(start)}`,
    `DTEND:${toUtcStamp(end)}`,
    foldIcsLine(`SUMMARY:${escapeIcsText(summary)}`),
    location ? foldIcsLine(`LOCATION:${escapeIcsText(location)}`) : '',
    foldIcsLine(`DESCRIPTION:${escapeIcsText(description)}`),
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  return lines.join('\r\n') + '\r\n';
}

export function openBookingIcs(booking: Booking, config: SystemConfig): void {
  const ics = buildBookingIcs(booking, config);
  if (!ics || typeof window === 'undefined') return;

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  // Omit `download` so supported browsers/OS handlers can open the event in a calendar app.
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Delay revoke to allow the handler to read the blob.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export function openBookingGoogleCalendar(booking: Booking, config: SystemConfig): void {
  const { visitDate, timeSlotStart, timeSlotEnd } = booking;
  if (!visitDate || !timeSlotStart || !timeSlotEnd || typeof window === 'undefined') return;

  // Booking times use the configured display timezone (default WIB/UTC+7).
  const tzOffset = config.timezone === 'WITA' ? '+08:00' : config.timezone === 'WIT' ? '+09:00' : '+07:00';
  const start = new Date(`${visitDate}T${timeSlotStart}:00${tzOffset}`);
  const end = new Date(`${visitDate}T${timeSlotEnd}:00${tzOffset}`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;

  const cal = normalizeCalendarEventSettings(config.calendarSettings, config);
  const vars = buildCalendarVars(booking, config);
  const summary =
    renderCalendarTemplate(cal.titleTemplate, vars) ||
    `Kunjungan ${config.organizationName || 'Rumah Anak Surga'} - ${booking.visitorName || booking.id || 'Reservasi'}`;
  const location = String(cal.location || config.location || '');
  const description =
    renderCalendarTemplate(cal.descriptionTemplate, vars) ||
    [
      `Kode Booking: ${booking.id || '-'}`,
      booking.visitorName ? `Nama: ${booking.visitorName}` : '',
      booking.visitorCount ? `Jumlah: ${booking.visitorCount} orang` : '',
      booking.organization ? `Instansi/Komunitas: ${booking.organization}` : '',
      vars.purpose ? `Tujuan: ${vars.purpose}` : '',
      booking.whatsapp ? `WhatsApp: ${booking.whatsapp}` : '',
      booking.email ? `Email: ${booking.email}` : ''
    ]
      .filter(Boolean)
      .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: summary,
    dates: `${toUtcStamp(start)}/${toUtcStamp(end)}`,
    details: description,
    ctz: 'Asia/Jakarta'
  });
  if (location) params.set('location', location);

  const url = `https://calendar.google.com/calendar/render?${params.toString()}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
