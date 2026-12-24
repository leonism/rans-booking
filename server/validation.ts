import type { Booking, NewBookingInput, SystemConfig, VisitPurposeOption } from '@/src/types/booking.js';
import { randomBytes, randomInt } from 'node:crypto';
import {
  findSpecialEventDay,
  generateTimeSlots,
  isActiveBookingStatus,
  normalizeOperationPolicies,
  normalizeVisitPurposes,
  normalizeVisitorFormPolicy,
  resolveInitialBookingStatus
} from '@/src/data/mockDatabase.js';
import { isValidDateString } from '@/src/utils/date.js';
import { bookings, getSystemConfig, normalizeBookingCodePrefix, normalizeConfirmationCodePrefix } from '@/server/state.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes free-text input before it is stored, emailed, or rendered in a
 * calendar event: strips control characters and angle brackets so visitor
 * input cannot inject HTML into notification emails or Calendar descriptions.
 */
function sanitizeText(value: unknown, maxLength: number): string {
  const text = String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim();
  return maxLength > 0 ? text.slice(0, maxLength) : text;
}

const PUBLIC_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Generates a high-entropy, human-readable public code (not Math.random). */
function generatePublicCode(length: number): string {
  const bytes = randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) out += PUBLIC_CODE_ALPHABET[bytes[i] % PUBLIC_CODE_ALPHABET.length];
  return out;
}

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
  const formPolicy = normalizeVisitorFormPolicy(cfg.visitorFormPolicy);

  const visitorName = sanitizeText(data.visitorName, 0);
  const email = String(data.email || '').trim().toLowerCase().slice(0, 254);
  const whatsapp = String(data.whatsapp || '').trim().slice(0, 32);
  const phoneDigits = whatsapp.replace(/\D/g, '');
  const visitDate = String(data.visitDate || '').trim();
  const timeSlotStart = String(data.timeSlotStart || '').trim();
  const organizationRaw = sanitizeText((data as NewBookingInput & { organization?: string }).organization, 0);
  const donationNotesRaw = sanitizeText(data.donationNotes, 1000);
  const visitorCount = Math.floor(Number(data.visitorCount) || 0);
  const purposeOptions = normalizeVisitPurposes(cfg.visitPurposes);
  const allowedPurposes = purposeOptions.map((p) => p.id);
  const requestedPurpose = String(data.purpose || '').trim();
  const purpose = allowedPurposes.includes(requestedPurpose)
    ? requestedPurpose
    : allowedPurposes.includes('other')
    ? 'other'
    : allowedPurposes[0] || 'other';
  const selectedPurpose: VisitPurposeOption | undefined = purposeOptions.find((p) => p.id === purpose);

  const organization = actor === 'public' && formPolicy.organization === 'hidden' ? '' : organizationRaw;
  const donationNotes = actor === 'public' && formPolicy.donationNotes === 'hidden' ? '' : donationNotesRaw;

  if (actor === 'public') {
    const bot = (data as any)?.botCheck;
    if (bot && typeof bot === 'object') {
      if (String(bot.website || '').trim()) {
        return { ok: false, error: 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.' };
      }
      const elapsed = Number(bot.elapsedMs);
      if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) {
        return { ok: false, error: 'Formulir dikirim terlalu cepat. Silakan periksa kembali data Anda lalu coba lagi.' };
      }
    }
    const honey = (data as any)?._hp;
    if (honey !== undefined && honey !== null && String(honey).trim() !== '') {
      return { ok: false, error: 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.' };
    }
    const rawFormTs = (data as any)?._formTs;
    if (rawFormTs !== undefined && rawFormTs !== null && rawFormTs !== '') {
      const formTs = Number(rawFormTs);
      if (!Number.isFinite(formTs) || formTs <= 0) {
        return { ok: false, error: 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.' };
      }
      const elapsed = Date.now() - formTs;
      if (elapsed < 2500) {
        return { ok: false, error: 'Formulir dikirim terlalu cepat. Silakan periksa kembali data Anda lalu coba lagi.' };
      }
      if (elapsed < -60_000) {
        return { ok: false, error: 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.' };
      }
    }
  }

  if (visitorName.length < 3 || visitorName.length > 120) {
    return { ok: false, error: 'Nama lengkap wajib diisi (3-120 karakter).' };
  }
  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { ok: false, error: 'Alamat email tidak valid.' };
  }
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return { ok: false, error: 'Nomor WhatsApp tidak valid (9-15 digit).' };
  }
  if (!isValidDateString(visitDate)) {
    return { ok: false, error: 'Tanggal kunjungan tidak valid.' };
  }
  const maxAdvanceDays = Math.min(365, Math.max(1, Math.floor(Number(cfg.maxBookingAdvanceDays) || 90)));
  const todayJakarta = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [ty, tm, td] = todayJakarta.split('-').map(Number);
  const [vy, vm, vd] = visitDate.split('-').map(Number);
  const todayJakartaDate = new Date(ty, tm - 1, td);
  const parsedVisitDate = new Date(vy, vm - 1, vd);
  const diffDays = Math.round((parsedVisitDate.getTime() - todayJakartaDate.getTime()) / 86400000);
  if (actor === 'public' && diffDays > maxAdvanceDays) {
    return { ok: false, error: `Tanggal kunjungan hanya dapat dipilih hingga ${maxAdvanceDays} hari ke depan.` };
  }
  if (organization.length > 150) {
    return { ok: false, error: 'Nama organisasi terlalu panjang (maksimal 150 karakter).' };
  }

  if (actor === 'public' && formPolicy.organization === 'required' && !organization) {
    return { ok: false, error: 'Nama organisasi/komunitas wajib diisi.' };
  }
  if (actor === 'public' && formPolicy.donationNotes === 'required' && !donationNotes) {
    return { ok: false, error: 'Catatan/donasi wajib diisi.' };
  }
  if (selectedPurpose?.requiresOrganization && !organization) {
    return { ok: false, error: 'Nama organisasi/komunitas wajib diisi untuk tujuan kunjungan ini.' };
  }
  if (selectedPurpose?.requiresDonationNotes && !donationNotes) {
    return { ok: false, error: 'Catatan/donasi wajib diisi untuk tujuan kunjungan ini.' };
  }

  const specialEventDay = findSpecialEventDay(visitDate, cfg.specialEventDays);
  if (specialEventDay && specialEventDay.isPublished !== false && purpose !== specialEventDay.purposeId) {
    return { ok: false, error: `Tanggal ini khusus acara "${specialEventDay.title}". Pilih tujuan kunjungan acara tersebut.` };
  }

  if (actor === 'public' && formPolicy.preventDuplicateSubmissions) {
    const scope = formPolicy.duplicateSubmissionScope || 'email_date';
    const duplicate = allBookings.some((b) => {
      if (!isActiveBookingStatus(b.status)) return false;
      if (String(b.visitDate || '') !== visitDate) return false;
      if (scope === 'email_slot') {
        return String(b.email || '').trim().toLowerCase() === email && String(b.timeSlotStart || '') === timeSlotStart;
      }
      if (scope === 'whatsapp_date') {
        return String(b.whatsapp || '').replace(/\D/g, '') === phoneDigits;
      }
      return String(b.email || '').trim().toLowerCase() === email;
    });
    if (duplicate) {
      return {
        ok: false,
        error:
          scope === 'email_slot'
            ? 'Anda sudah memiliki reservasi aktif untuk email dan slot waktu ini.'
            : scope === 'whatsapp_date'
              ? 'Nomor WhatsApp ini sudah memiliki reservasi aktif pada tanggal tersebut.'
              : 'Anda sudah memiliki reservasi aktif pada tanggal tersebut. Hubungi pengurus jika perlu perubahan.'
      };
    }
  }

  const globalMaxPerSlot = Number(cfg.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(cfg.maxVisitorsPerDay) || 25;
  const allowSlotOverMax = actor === 'admin' && policies.slotCapacityOverride.allowAdmin;
  const allowDayOverMax = actor === 'admin' && policies.dailyCapacityOverride.allowAdmin;
  const purposeMin = Math.max(1, Number(selectedPurpose?.minVisitors) || 1);
  const purposeMaxRaw = Number(selectedPurpose?.maxVisitors);
  const purposeMax = Number.isFinite(purposeMaxRaw) && purposeMaxRaw > 0 ? Math.floor(purposeMaxRaw) : globalMaxPerSlot;
  const effectiveMaxPerSlot = Math.max(purposeMin, Math.min(globalMaxPerSlot, purposeMax));

  if (visitorCount < 1) {
    return { ok: false, error: 'Jumlah pengunjung minimal 1 orang.' };
  }
  if (visitorCount < purposeMin) {
    return { ok: false, error: `Jumlah pengunjung untuk tujuan ini minimal ${purposeMin} orang.` };
  }
  if (!allowSlotOverMax && visitorCount > effectiveMaxPerSlot) {
    return {
      ok: false,
      error:
        effectiveMaxPerSlot === purposeMin
          ? `Jumlah pengunjung untuk tujuan ini harus ${effectiveMaxPerSlot} orang.`
          : `Jumlah pengunjung untuk tujuan ini harus antara ${purposeMin} dan ${effectiveMaxPerSlot} orang.`
    };
  }

  const slots = generateTimeSlots(visitDate, cfg, allBookings, new Date(), { actor, purpose });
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
    slotUsed + visitorCount <= globalMaxPerSlot ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
    policies.slotCapacityOverride.allowAdmin;
  if (!slotCapAllowed) {
    const remaining = Math.max(0, globalMaxPerSlot - slotUsed);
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
    const candidate = `${codePrefix}-${monthPrefix}-${randomInt(100, 1000)}`;
    if (!allBookings.some((b) => b.id === candidate)) {
      bookingId = candidate;
      break;
    }
  }
  if (!bookingId) {
    bookingId = `${codePrefix}-${monthPrefix}-${String(Date.now()).slice(-6)}`;
  }

  const consentVersion = String((data as any).consentVersion || (cfg as any).securitySettings?.consentVersion || 'v1').trim().slice(0, 40) || 'v1';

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
      status: resolveInitialBookingStatus(cfg, { purpose, visitorCount, visitDate }),
      adminNotes: '',
      reminderSent: false,
      thankYouSent: false,
      confirmationCode: `${normalizeConfirmationCodePrefix(cfg.confirmationCodePrefix)}-${generatePublicCode(8)}`,
      consentVersion
    }
  };
}
