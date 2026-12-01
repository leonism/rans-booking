import type { DailyCapacity, SystemConfig } from '@/src/types/booking';
import { getGlobalAvailability } from '@/src/data/mockDatabase';

export type PublicAvailabilityMap = Record<string, Array<{
  start: string;
  end: string;
  remainingCapacity: number;
  isAvailable: boolean;
  reason?: string;
  warning?: string;
}>>;

type TranslateFn = (path: string, vars?: Record<string, string | number>) => string;

export function dailyCapacityFromAvailability(
  dateStr: string,
  config: SystemConfig,
  slots: PublicAvailabilityMap[string],
  purpose?: string
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config, purpose);
  const eventDay = (globalState as any).eventDay;
  const isEventDay = !!(globalState as any).isEventDay;
  const coverage = (eventDay?.coverage === 'time_window' ? 'time_window' : 'full_day') as 'full_day' | 'time_window';
  const purposeValue = String(purpose ?? '').trim();
  const isEventPurpose = !!eventDay && purposeValue !== '' && purposeValue === eventDay.purposeId;
  const eventOverridesApply = !!isEventDay && (coverage === 'full_day' ? (purpose === undefined || isEventPurpose) : isEventPurpose);
  const maxPerSlot = Number(eventOverridesApply ? (config.specialEventDays?.find((e: any) => e.id === eventDay?.id)?.maxVisitorsPerSlot ?? config.maxVisitorsPerSlot) : config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(eventOverridesApply ? (config.specialEventDays?.find((e: any) => e.id === eventDay?.id)?.maxVisitorsTotal ?? config.maxVisitorsPerDay) : config.maxVisitorsPerDay) || 25;
  const totalVisitors = slots.reduce((sum, slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return sum + Math.max(0, maxPerSlot - remaining);
  }, 0);

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (!globalState.available && (globalState.isClosedDay || globalState.isBlocked || (isEventDay && coverage === 'full_day' && purposeValue !== '' && !isEventPurpose))) {
    status = 'closed';
  } else if (totalVisitors >= maxPerDay) {
    status = 'full';
  } else if (totalVisitors >= maxPerDay * 0.7) {
    status = 'moderate';
  } else if (isEventDay && coverage === 'full_day') {
    status = 'event';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings: 0,
    confirmedVisitors: totalVisitors,
    pendingVisitors: 0,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay && !(isEventDay && coverage === 'full_day'),
    status,
    ...(isEventDay ? { isEventDay: true, eventTitle: eventDay?.title, eventPurposeId: eventDay?.purposeId, eventCoverage: coverage } : {})
  };
}

export function localizeSlotReason(t: TranslateFn, reason?: string): string {
  const raw = String(reason || '').trim();
  if (!raw) return '';
  if (raw === 'Slot Penuh') return t('wizard.reasonSlotFull');
  if (raw === 'Kapasitas Harian Terpenuhi') return t('wizard.reasonDayFull');
  if (raw === 'Waktu sudah lewat') return t('wizard.reasonTimePassed');
  if (raw === 'Tanggal sudah lewat') return t('wizard.reasonDatePast');
  if (raw === 'Hari ini panti tutup untuk kunjungan publik') return t('wizard.reasonClosedDay');
  if (raw === 'Tanggal ditutup untuk agenda internal') return t('wizard.reasonDateClosedDefault');
  if (raw.startsWith('Khusus acara:')) {
    const suffix = raw.slice('Khusus acara:'.length).trim();
    return suffix ? `Khusus acara: ${suffix}` : 'Khusus acara';
  }
  if (raw.startsWith('Tanggal ditutup:')) {
    const suffix = raw.slice('Tanggal ditutup:'.length).trim();
    return suffix ? `${t('wizard.reasonDateClosedPrefix')} ${suffix}` : t('wizard.reasonDateClosedDefault');
  }
  const tooSoon = raw.match(/^Minimal (\d+) jam sebelumnya$/);
  if (tooSoon) return t('wizard.reasonTooSoon', { hours: tooSoon[1] });
  return raw;
}

export function localizeSlotWarning(t: TranslateFn, warning?: string): string {
  const raw = String(warning || '').trim();
  if (!raw) return '';
  const parts = raw.split(' • ').map((part) => {
    const text = part.trim();
    if (!text) return '';
    if (text === 'Melewati batas minimal waktu pemesanan') return t('wizard.warningLeadTime');
    if (text === 'Melewati kuota harian') return t('wizard.warningDailyCapacity');
    if (text === 'Melewati kuota per slot') return t('wizard.warningSlotCapacity');
    if (text.startsWith('Masuk waktu blokir:')) {
      const suffix = text.slice('Masuk waktu blokir:'.length).trim();
      return suffix ? `${t('wizard.warningBlockedSlotPrefix')} ${suffix}` : t('wizard.warningBlockedSlotPrefix');
    }
    return text;
  }).filter(Boolean);
  return parts.join(' • ');
}
