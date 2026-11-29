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
  slots: PublicAvailabilityMap[string]
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config);
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  const totalVisitors = slots.reduce((sum, slot) => {
    const remaining = Math.max(0, Number(slot.remainingCapacity) || 0);
    return sum + Math.max(0, maxPerSlot - remaining);
  }, 0);

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (globalState.isClosedDay || globalState.isBlocked) {
    status = 'closed';
  } else if (totalVisitors >= maxPerDay) {
    status = 'full';
  } else if (totalVisitors >= maxPerDay * 0.7) {
    status = 'moderate';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings: 0,
    confirmedVisitors: totalVisitors,
    pendingVisitors: 0,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay,
    status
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
