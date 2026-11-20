import type { Booking, NewBookingInput, SystemConfig } from '../src/types/booking.js';
import {
  generateTimeSlots,
  isActiveBookingStatus,
  normalizeOperationPolicies,
  normalizeVisitPurposes
} from '../src/data/mockDatabase.js';
import { isValidDateString } from '../src/utils/date.js';
import { bookings, getSystemConfig, normalizeBookingCodePrefix } from './state.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ValidationResult {
  ok: boolean;
  error?: string;
  booking?: Booking;
}

/**
 * Validates a public or admin booking request against slot, capacity, and
 * operation-policy rules, then builds the booking row.
 */
export function validateNewBooking(
  data: NewBookingInput,
  options?: { actor?: 'public' | 'admin'; bookingsList?: Booking[]; config?: SystemConfig }
): ValidationResult {
  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'Data reservasi tidak valid.' };
  }

  const actor = options?.actor === 'admin' ? 'admin' : 'public';
  const cfg = options?.config || getSystemConfig();
  const allBookings = options?.bookingsList || bookings;
  const policies = normalizeOperationPolicies(cfg.operationPolicies);

  const visitorName = String(data.visitorName || '').trim();
  const email = String(data.email || '').trim().toLowerCase();
  const whatsapp = String(data.whatsapp || '').trim();
  const phoneDigits = whatsapp.replace(/\D/g, '');
  const visitDate = String(data.visitDate || '').trim();
  const timeSlotStart = String(data.timeSlotStart || '').trim();
  const organization = String((data as NewBookingInput & { organization?: string }).organization || '').trim();
  const donationNotes = String(data.donationNotes || '').trim().slice(0, 1000);
  const visitorCount = Math.floor(Number(data.visitorCount) || 0);
  const allowedPurposes = normalizeVisitPurposes(cfg.visitPurposes).map((p) => p.id);
  const requestedPurpose = String(data.purpose || '').trim();
  const purpose = allowedPurposes.includes(requestedPurpose)
    ? requestedPurpose
    : allowedPurposes.includes('other')
    ? 'other'
    : allowedPurposes[0] || 'other';

  if (visitorName.length < 3 || visitorName.length > 120) {
    return { ok: false, error: 'Nama lengkap wajib diisi (3-120 karakter).' };
  }
  if (!EMAIL_REGEX.test(email)) {
    return { ok: false, error: 'Alamat email tidak valid.' };
  }
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return { ok: false, error: 'Nomor WhatsApp tidak valid (9-15 digit).' };
  }
  if (!isValidDateString(visitDate)) {
    return { ok: false, error: 'Tanggal kunjungan tidak valid.' };
  }
  if (organization.length > 150) {
    return { ok: false, error: 'Nama organisasi terlalu panjang (maksimal 150 karakter).' };
  }

  const maxPerSlot = Number(cfg.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(cfg.maxVisitorsPerDay) || 25;
  const allowSlotOverMax = actor === 'admin' && policies.slotCapacityOverride.allowAdmin;
  const allowDayOverMax = actor === 'admin' && policies.dailyCapacityOverride.allowAdmin;

  if (visitorCount < 1) {
    return { ok: false, error: 'Jumlah pengunjung minimal 1 orang.' };
  }
  if (!allowSlotOverMax && visitorCount > maxPerSlot) {
    return {
      ok: false,
      error: `Jumlah pengunjung harus antara 1 dan ${maxPerSlot} orang.`
    };
  }

  const slots = generateTimeSlots(visitDate, cfg, allBookings, new Date(), { actor });
  const slot = slots.find((s) => s.start === timeSlotStart);

  if (!slot) {
    return { ok: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' };
  }
  if (!slot.isAvailable) {
    return { ok: false, error: slot.reason || 'Slot waktu yang dipilih tidak tersedia.' };
  }

  const blockedSlotApplied = slot.overridesApplied?.blockedSlot === true;
  const slotUsed = Number(slot.currentBookedVisitors) || 0;
  const slotCapAllowed =
    slotUsed + visitorCount <= maxPerSlot ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
    policies.slotCapacityOverride.allowAdmin;
  if (!slotCapAllowed) {
    const remaining = Math.max(0, maxPerSlot - slotUsed);
    return { ok: false, error: `Sisa kapasitas slot ini hanya ${remaining} orang.` };
  }

  // Enforce the per-day quota too (respecting overrides).
  const activeVisitorsThatDay = allBookings
    .filter((b) => b.visitDate === visitDate && isActiveBookingStatus(b.status))
    .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const dayCapAllowed =
    activeVisitorsThatDay + visitorCount <= maxPerDay ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
    policies.dailyCapacityOverride.allowAdmin;
  if (!dayCapAllowed) {
    const remainingDayCapacity = Math.max(0, maxPerDay - activeVisitorsThatDay);
    return { ok: false, error: `Kapasitas harian tersisa hanya ${remainingDayCapacity} orang.` };
  }

  const now = new Date();
  const monthPrefix = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const codePrefix = normalizeBookingCodePrefix(cfg.bookingCodePrefix);
  let bookingId = '';
  for (let attempt = 0; attempt < 25; attempt++) {
    const candidate = `${codePrefix}-${monthPrefix}-${Math.floor(100 + Math.random() * 900)}`;
    if (!allBookings.some((b) => b.id === candidate)) {
      bookingId = candidate;
      break;
    }
  }
  if (!bookingId) {
    bookingId = `${codePrefix}-${monthPrefix}-${String(Date.now()).slice(-6)}`;
  }

  return {
    ok: true,
    booking: {
      id: bookingId,
      createdAt: new Date().toISOString(),
      visitorName,
      email,
      whatsapp,
      organization: organization || undefined,
      visitDate,
      timeSlotStart: slot.start,
      timeSlotEnd: slot.end,
      visitorCount,
      purpose,
      donationNotes,
      status: cfg.approvalMode === 'auto_confirm' ? 'approved' : 'pending',
      adminNotes: '',
      reminderSent: false,
      thankYouSent: false,
      confirmationCode: `KNF-${Math.floor(10000 + Math.random() * 90000)}`
    }
  };
}
