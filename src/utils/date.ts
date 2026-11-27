import type { DateFormat, TimeFormat, TimezoneOption } from '@/src/types/booking';

/**
 * Date helpers that work in the user's local timezone.
 *
 * Never use `Date.prototype.toISOString().split('T')[0]` for a calendar date:
 * in Indonesia (UTC+7) that returns the previous day between 00:00 and 06:59.
 */

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const DAY_NAMES_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function todayString(): string {
  return toLocalDateString(new Date());
}

export function parseDateString(dateStr: string): Date {
  const [year, month, day] = String(dateStr || '').split('-').map(Number);
  if (!year || !month || !day) return new Date(NaN);
  return new Date(year, month - 1, day);
}

export function addDays(dateStr: string, days: number): string {
  const date = parseDateString(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  date.setDate(date.getDate() + days);
  return toLocalDateString(date);
}

export function dayOfWeek(dateStr: string): number {
  const date = parseDateString(dateStr);
  if (Number.isNaN(date.getTime())) return -1;
  return date.getDay();
}

export function isValidDateString(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr || ''))) return false;
  const date = parseDateString(dateStr);
  return !Number.isNaN(date.getTime()) && toLocalDateString(date) === dateStr;
}

export function timeToMinutes(time: string): number {
  const match = String(time || '').match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return NaN;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return NaN;
  return hours * 60 + minutes;
}

export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
  const minutes = (totalMinutes % 60).toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function combineDateTime(dateStr: string, time: string): Date {
  const [year, month, day] = String(dateStr || '').split('-').map(Number);
  const [hours, minutes] = String(time || '').split(':').map(Number);
  if (!year || !month || !day || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return new Date(NaN);
  }
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

const SHORT_MONTH_NAMES_ID = MONTH_NAMES_ID.map(name => name.slice(0, 3));

export const DEFAULT_DATE_FORMAT: DateFormat = 'D MMMM YYYY';

export const DATE_FORMAT_OPTIONS: Array<{
  value: DateFormat;
  label: string;
  example: string;
}> = [
  { value: 'DD/MM/YYYY', label: 'Angka dengan garis miring', example: '13/11/2026' },
  { value: 'DD-MM-YYYY', label: 'Angka dengan tanda hubung', example: '13-11-2026' },
  { value: 'DD.MM.YYYY', label: 'Angka dengan titik', example: '13.11.2026' },
  { value: 'D MMM YYYY', label: 'Bulan singkat', example: '13 Nov 2026' },
  { value: 'D MMMM YYYY', label: 'Bulan lengkap', example: '13 November 2026' },
  { value: 'YYYY-MM-DD', label: 'ISO / format data', example: '2026-11-13' },
  { value: 'MMMM D, YYYY', label: 'Bulan di depan (Inggris)', example: 'November 13, 2026' },
  { value: 'dddd, D MMMM YYYY', label: 'Dengan nama hari', example: 'Jumat, 13 November 2026' }
];

export function normalizeDateFormat(value: unknown): DateFormat {
  const found = DATE_FORMAT_OPTIONS.find(option => option.value === value);
  return found ? found.value : DEFAULT_DATE_FORMAT;
}

export const DEFAULT_TIME_FORMAT: TimeFormat = 'HH:mm';

export const TIME_FORMAT_OPTIONS: Array<{
  value: TimeFormat;
  label: string;
  example: string;
}> = [
  { value: 'HH:mm', label: '24 jam', example: '09:00' },
  { value: 'HH.mm', label: '24 jam dengan titik', example: '09.00' },
  { value: 'h:mm A', label: '12 jam (AM/PM)', example: '9:00 AM' }
];

export function normalizeTimeFormat(value: unknown): TimeFormat {
  const found = TIME_FORMAT_OPTIONS.find(option => option.value === value);
  return found ? found.value : DEFAULT_TIME_FORMAT;
}

export const DEFAULT_TIMEZONE: TimezoneOption = 'WIB';

export const TIMEZONE_OPTIONS: Array<{ value: TimezoneOption; label: string; offset: string }> = [
  { value: 'WIB', label: 'WIB — Waktu Indonesia Barat', offset: 'GMT+7' },
  { value: 'WITA', label: 'WITA — Waktu Indonesia Tengah', offset: 'GMT+8' },
  { value: 'WIT', label: 'WIT — Waktu Indonesia Timur', offset: 'GMT+9' }
];

export function normalizeTimezone(value: unknown): TimezoneOption {
  const raw = String(value ?? '').trim().toUpperCase();
  if (raw === 'GMT+7' || raw === 'UTC+7' || raw === 'ASIA/JAKARTA') return 'WIB';
  if (raw === 'GMT+8' || raw === 'UTC+8' || raw === 'ASIA/MAKASSAR') return 'WITA';
  if (raw === 'GMT+9' || raw === 'UTC+9' || raw === 'ASIA/JAYAPURA') return 'WIT';
  const found = TIMEZONE_OPTIONS.find(option => option.value === raw);
  return found ? found.value : DEFAULT_TIMEZONE;
}

export function formatTimezoneLabel(value: unknown): string {
  return normalizeTimezone(value);
}

/**
 * Formats an `HH:mm` time for display. Invalid values are returned unchanged so
 * a bad legacy row never disappears from the dashboard.
 */
export function formatDisplayTime(
  timeStr: string,
  format: TimeFormat | string = DEFAULT_TIME_FORMAT
): string {
  const match = String(timeStr || '').match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(timeStr || '');

  const hours = Number(match[1]);
  const minutes = match[2];
  if (Number.isNaN(hours) || hours > 23) return String(timeStr || '');

  switch (format) {
    case 'HH.mm':
      return `${String(hours).padStart(2, '0')}.${minutes}`;
    case 'h:mm A': {
      const period = hours < 12 ? 'AM' : 'PM';
      const hour12 = hours % 12 || 12;
      return `${hour12}:${minutes} ${period}`;
    }
    case 'HH:mm':
    default:
      return `${String(hours).padStart(2, '0')}:${minutes}`;
  }
}

export function formatDisplayTimeRange(
  start: string,
  end: string,
  format: TimeFormat | string = DEFAULT_TIME_FORMAT
): string {
  return `${formatDisplayTime(start, format)} - ${formatDisplayTime(end, format)}`;
}

/**
 * Formats an ISO date (`YYYY-MM-DD`) for display. Invalid values are returned
 * unchanged so a bad legacy row never disappears from the dashboard.
 */
export function formatDisplayDate(
  dateStr: string,
  format: DateFormat | string = DEFAULT_DATE_FORMAT
): string {
  const date = parseDateString(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr || '');

  return String(format || DEFAULT_DATE_FORMAT).replace(
    /dddd|YYYY|MMMM|MMM|MM|DD|D/g,
    token => {
      switch (token) {
        case 'dddd':
          return DAY_NAMES_ID[date.getDay()];
        case 'YYYY':
          return String(date.getFullYear());
        case 'MMMM':
          return MONTH_NAMES_ID[date.getMonth()];
        case 'MMM':
          return SHORT_MONTH_NAMES_ID[date.getMonth()];
        case 'MM':
          return String(date.getMonth() + 1).padStart(2, '0');
        case 'DD':
          return String(date.getDate()).padStart(2, '0');
        case 'D':
          return String(date.getDate());
        default:
          return token;
      }
    }
  );
}

export function formatDateHuman(dateStr: string): string {
  return formatDisplayDate(dateStr, 'D MMMM YYYY');
}

export function formatDayName(dateStr: string): string {
  const dow = dayOfWeek(dateStr);
  return dow >= 0 ? DAY_NAMES_ID[dow] : '';
}

export function monthName(monthIndex: number): string {
  return MONTH_NAMES_ID[monthIndex] || '';
}

export function toWhatsAppNumber(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

/** Display WhatsApp/phone number with +62 prefix when it looks like an Indonesian number. */
export function formatWhatsappDisplay(phone: string): string {
  const raw = String(phone || '').trim();
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (!digits) return raw;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('8')) return `+62${digits}`;
  return raw.startsWith('+') ? raw : `+${digits}`;
}
