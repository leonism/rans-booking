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

export function formatDateHuman(dateStr: string): string {
  const date = parseDateString(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return `${date.getDate()} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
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
  return digits;
}
