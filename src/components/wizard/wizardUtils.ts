import type { Booking, SystemConfig, VisitPurposeOption } from '../../types/booking';
import { DEFAULT_VISIT_PURPOSES, resolvePurposeLabel } from '../../data/mockDatabase';
import { formatDisplayDate, toLocalDateString, toWhatsAppNumber } from '../../utils/date';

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

export function generateGoogleCalendarUrl(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): string {
  const startIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
  const endIso = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
  const title = encodeURIComponent(t('wizard.calendarTitle', { name: b.visitorName || '' }));
  const details = encodeURIComponent(
    t('wizard.calendarDetails', {
      id: b.id,
      count: b.visitorCount,
      purpose: purposeLabel(t, b.purpose, config.visitPurposes),
      notes: b.donationNotes || '-'
    })
  );
  const location = encodeURIComponent(config.location);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startIso}/${endIso}&details=${details}&location=${location}`;
}

export function getWhatsAppShareUrl(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): string {
  const text = encodeURIComponent(
    t('wizard.waShareText', {
      id: b.id,
      name: b.visitorName || '',
      date: formatDisplayDate(b.visitDate, config.dateFormat),
      start: b.timeSlotStart,
      end: b.timeSlotEnd,
      count: b.visitorCount,
      purpose: purposeLabel(t, b.purpose, config.visitPurposes)
    })
  );
  return `https://wa.me/${toWhatsAppNumber(config.contactPhone)}?text=${text}`;
}

export function downloadIcsFile(
  b: Booking,
  config: SystemConfig,
  t: (path: string, vars?: Record<string, string | number>) => any
): void {
  const startStr = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotStart || '').replace(':', '')}00`;
  const endStr = `${(b.visitDate || '').replace(/-/g, '')}T${(b.timeSlotEnd || '').replace(':', '')}00`;
  const purposeText = purposeLabel(t, b.purpose, config.visitPurposes);
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rumah Anak Surga//Sistem Booking Kunjungan//ID',
    'BEGIN:VEVENT',
    `UID:${b.id}@rumahanaksurga.com`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${t('wizard.icsSummary')}`,
    `DESCRIPTION:${String(t('wizard.icsDescription', { id: b.id, count: b.visitorCount, phone: config.contactPhone, purpose: purposeText })).replace(/\n/g, '\\n')}`,
    `LOCATION:${config.location}`,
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
  for (let i = 1; i <= limit; i++) {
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
