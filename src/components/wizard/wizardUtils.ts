import type { Booking, SystemConfig, VisitPurposeOption } from '@/src/types/booking';
import { DEFAULT_VISIT_PURPOSES, normalizeCalendarEventSettings, resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, toLocalDateString, toWhatsAppNumber, normalizeTimezone } from '@/src/utils/date';

export function purposeLabel(
  t: (path: string, vars?: Record<string, string | number>) => any,
  p: string,
  purposes?: VisitPurposeOption[]
): string {
  const id = String(p || '').trim();
  const resolved = resolvePurposeLabel(id, purposes);
  const defaultMatch = DEFAULT_VISIT_PURPOSES.find((item) => item.id === id);

  // For uncustomized default purposes, prefer i18n so the label follows UI language.
  if (defaultMatch && resolved === defaultMatch.label) {
    const translated = t(`wizard.purpose_${id}`);
    if (typeof translated === 'string' && translated !== `wizard.purpose_${id}`) {
      return translated;
    }
  }

  if (resolved && resolved !== id) return resolved;
  const translated = t(`wizard.purpose_${id}`);
  return typeof translated === 'string' && translated !== `wizard.purpose_${id}` ? translated : resolved || id;
}

function renderCalendarTemplate(template: string, vars: Record<string, string>): string {
  return String(template || '').replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, (_m, key) =>
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : ''
  );
}

function buildCalendarVars(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): Record<string, string> {
  const purpose = purposeLabel(t, b.purpose, config.visitPurposes);
  return {
    visitorName: b.visitorName || '',
    bookingId: b.id || '',
    visitDate: formatDisplayDate(b.visitDate, config.dateFormat),
    timeSlot: formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat),
    timezone: normalizeTimezone(config.timezone),
    visitorCount: String(b.visitorCount || ''),
    purpose,
    donationNotes: b.donationNotes || '-',
    adminNotes: b.adminNotes || '-',
    orgName: config.organizationName || 'Rumah Anak Surga',
    orgAddress: config.location || '',
    orgPhone: config.contactPhone || ''
  };
}

export function generateGoogleCalendarUrl(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): string {
  const startIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
  const endIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
  const cal = normalizeCalendarEventSettings(config.calendarSettings, config);
  const vars = buildCalendarVars(b, config, t);
  const title = encodeURIComponent(
    renderCalendarTemplate(cal.titleTemplate, vars) || String(t('wizard.calendarTitle', { name: b.visitorName || '' }))
  );
  const details = encodeURIComponent(
    renderCalendarTemplate(cal.descriptionTemplate, vars) ||
      String(
        t('wizard.calendarDetails', {
          id: b.id,
          count: b.visitorCount,
          purpose: purposeLabel(t, b.purpose, config.visitPurposes),
          notes: b.donationNotes || '-'
        })
      )
  );
  const location = encodeURIComponent(String(cal.location || config.location || ''));
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${endIso}&details=${details}&location=${location}`;
}

export function getWhatsAppShareUrl(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): string {
  const customTemplate = String(config.publicContent?.whatsappShareTemplate || '').trim();
  const message = customTemplate
    ? renderCalendarTemplate(customTemplate, buildCalendarVars(b, config, t))
    : String(
        t('wizard.waShareText', {
          id: b.id,
          name: b.visitorName || '',
          date: formatDisplayDate(b.visitDate, config.dateFormat),
          start: b.timeSlotStart,
          end: b.timeSlotEnd,
          timezone: normalizeTimezone(config.timezone),
          count: b.visitorCount,
          purpose: purposeLabel(t, b.purpose, config.visitPurposes)
        })
      );

  return `https://wa.me/${toWhatsAppNumber(config.contactPhone)}?text=${encodeURIComponent(message)}`;
}

export function downloadIcsFile(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): void {
  const startStr = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
  const endStr = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
  const cal = normalizeCalendarEventSettings(config.calendarSettings, config);
  const vars = buildCalendarVars(b, config, t);
  const purposeText = purposeLabel(t, b.purpose, config.visitPurposes);
  const summary = renderCalendarTemplate(cal.titleTemplate, vars) || String(t('wizard.icsSummary'));
  const descriptionRaw =
    renderCalendarTemplate(cal.descriptionTemplate, vars) ||
    String(t('wizard.icsDescription', { id: b.id, count: b.visitorCount, phone: config.contactPhone, purpose: purposeText }));
  const description = descriptionRaw.replace(/\n/g, '\\n');
  const location = String(cal.location || config.location || '');
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rumah Anak Surga//Sistem Booking Kunjungan//ID',
    'BEGIN:VEVENT',
    `UID:${b.id}@rumahanaksurga.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kunjungan-rans-${b.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export interface NextDayOption {
  dateStr: string;
  dayName: string;
  dayNum: number;
  monthName: string;
}

export function getNextDays(
  t: (path: string, vars?: Record<string, string | number>) => any,
  maxDays = 21
): NextDayOption[] {
  const days: NextDayOption[] = [];
  const base = new Date();
  const dayNames = t('wizard.dayShort') as string[];
  const monthNames = t('wizard.monthShort') as string[];
  const limit = Math.min(365, Math.max(1, Math.floor(Number(maxDays) || 21)));
  for (let i = 0; i < limit; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const dateStr = toLocalDateString(d);
    days.push({
      dateStr,
      dayName: dayNames[d.getDay()],
      dayNum: d.getDate(),
      monthName: monthNames[d.getMonth()]
    });
  }
  return days;
}
