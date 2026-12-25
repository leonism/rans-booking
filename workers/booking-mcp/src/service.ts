export interface Env {
  RANS_BOOKING_API_BASE?: string;
  RANS_BOOKING_WEBHOOK_URL?: string;
  RANS_BOOKING_WEBHOOK_SECRET?: string;
  MCP_CONFIRMATION_SECRET?: string;
  RANS_BOOKING_ALLOWED_ORIGINS?: string;
}

export interface RequestContext {
  clientId?: string;
  requestId?: string;
}

export interface ServiceSuccess {
  ok: true;
  status: number;
  body: Record<string, unknown>;
}

export interface ServiceFailure {
  ok: false;
  status: number;
  code: string;
  message: string;
  retryAfter?: number;
}

export type ServiceResult = ServiceSuccess | ServiceFailure;

export interface ServiceDeps {
  fetchImpl?: typeof fetch;
  now?: () => number;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IDEMPOTENCY_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_IDEMPOTENCY_ENTRIES = 2000;
const MAX_UPSTREAM_TEXT = 2_000_000;

type JsonRecord = Record<string, unknown>;

interface IdemEntry {
  fingerprint: string;
  expiresAt: number;
  promise: Promise<ServiceResult>;
}

function fail(status: number, code: string, message: string, retryAfter?: number): ServiceFailure {
  return { ok: false, status, code, message, ...(retryAfter !== undefined ? { retryAfter } : {}) };
}

function asRecord(value: unknown): JsonRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as JsonRecord) : null;
}

function cleanText(value: unknown, maxLength: number): string {
  const text = String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .trim();
  return maxLength > 0 ? text.slice(0, maxLength) : text;
}

function safeText(value: unknown, maxLength = 300): string {
  return cleanText(value, maxLength);
}

export function isValidDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isValidTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function parseFlag(value: unknown): { ok: true; value: boolean } | { ok: false; failure: ServiceFailure } {
  if (value === undefined || value === null || value === '' || value === false || value === 'false') {
    return { ok: true, value: false };
  }
  if (value === true || value === 'true') return { ok: true, value: true };
  return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Parameter dryRun tidak valid.') };
}

function validateIdempotencyKey(
  value: unknown
): { ok: true; value?: string } | { ok: false; failure: ServiceFailure } {
  if (value === undefined || value === null || value === '') return { ok: true };
  if (typeof value !== 'string') {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Idempotency key tidak valid.') };
  }
  const key = value.trim();
  if (!key) return { ok: true };
  if (key.length > 128 || !/^[\x21-\x7E]+$/.test(key)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Idempotency key tidak valid.') };
  }
  return { ok: true, value: key };
}

function validateBotSignals(input: JsonRecord, nowMs: number): ServiceFailure | null {
  const hp = input._hp;
  if (hp !== undefined && hp !== null && String(hp).trim() !== '') {
    return fail(400, 'VALIDATION_ERROR', 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.');
  }
  const rawTs = input._formTs;
  if (rawTs !== undefined && rawTs !== null && rawTs !== '') {
    const ts = Number(rawTs);
    if (!Number.isFinite(ts) || ts <= 0) {
      return fail(400, 'VALIDATION_ERROR', 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.');
    }
    const elapsed = nowMs - ts;
    if (elapsed < 2500) {
      return fail(
        400,
        'VALIDATION_ERROR',
        'Formulir dikirim terlalu cepat. Silakan periksa kembali data Anda lalu coba lagi.'
      );
    }
    if (elapsed < -60_000) {
      return fail(400, 'VALIDATION_ERROR', 'Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi.');
    }
  }
  return null;
}

interface CreateBookingInput {
  visitorName: string;
  whatsapp: string;
  email: string;
  organization: string;
  visitorCount: number;
  visitDate: string;
  timeSlotStart: string;
  timeSlotEnd: string;
  purpose: string;
  donationNotes: string;
  source: string;
  idempotencyKey?: string;
  dryRun: boolean;
}

function validateCreateInput(
  raw: unknown,
  nowMs: number
): { ok: true; value: CreateBookingInput } | { ok: false; failure: ServiceFailure } {
  const input = asRecord(raw);
  if (!input) return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Data reservasi tidak valid.') };

  const botFailure = validateBotSignals(input, nowMs);
  if (botFailure) return { ok: false, failure: botFailure };

  const visitorName = cleanText(input.visitorName, 0);
  if (visitorName.length < 3 || visitorName.length > 120) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Nama lengkap wajib diisi (3-120 karakter).') };
  }

  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL_REGEX.test(email)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Alamat email tidak valid.') };
  }

  const whatsapp = typeof input.whatsapp === 'string' ? input.whatsapp.trim() : '';
  const phoneDigits = whatsapp.replace(/\D/g, '');
  if (whatsapp.length > 32 || phoneDigits.length < 9 || phoneDigits.length > 15) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Nomor WhatsApp tidak valid (9-15 digit).') };
  }

  const visitDate = typeof input.visitDate === 'string' ? input.visitDate.trim() : '';
  if (!isValidDate(visitDate)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Tanggal kunjungan tidak valid.') };
  }

  const timeSlotStart = typeof input.timeSlotStart === 'string' ? input.timeSlotStart.trim() : '';
  const timeSlotEnd = typeof input.timeSlotEnd === 'string' ? input.timeSlotEnd.trim() : '';
  if (!isValidTime(timeSlotStart) || !isValidTime(timeSlotEnd)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Slot waktu kunjungan tidak valid.') };
  }
  if (timeToMinutes(timeSlotEnd) <= timeToMinutes(timeSlotStart)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Slot waktu kunjungan tidak valid.') };
  }

  const visitorCountRaw = input.visitorCount;
  if (
    typeof visitorCountRaw !== 'number' ||
    !Number.isInteger(visitorCountRaw) ||
    visitorCountRaw < 1
  ) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Jumlah pengunjung minimal 1 orang.') };
  }
  if (visitorCountRaw > 1000) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Jumlah pengunjung tidak valid.') };
  }

  if (input.organization !== undefined && input.organization !== null && typeof input.organization !== 'string') {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Nama organisasi tidak valid.') };
  }
  const organization = cleanText(input.organization, 0);
  if (organization.length > 150) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Nama organisasi terlalu panjang (maksimal 150 karakter).') };
  }

  if (input.purpose !== undefined && input.purpose !== null && typeof input.purpose !== 'string') {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Tujuan kunjungan tidak valid.') };
  }
  const purpose = typeof input.purpose === 'string' ? input.purpose.trim() : '';
  if (!purpose || purpose.length > 80) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Tujuan kunjungan tidak valid.') };
  }

  if (
    input.donationNotes !== undefined &&
    input.donationNotes !== null &&
    typeof input.donationNotes !== 'string'
  ) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Catatan kunjungan tidak valid.') };
  }
  const donationNotes = cleanText(input.donationNotes, 1000);

  if (input.source !== undefined && input.source !== null && typeof input.source !== 'string') {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Sumber permintaan tidak valid.') };
  }
  const source = cleanText(input.source, 64);

  const idem = validateIdempotencyKey(input.idempotencyKey);
  if (!idem.ok) return { ok: false, failure: idem.failure };

  const dryRun = parseFlag(input.dryRun);
  if (!dryRun.ok) return { ok: false, failure: dryRun.failure };

  return {
    ok: true,
    value: {
      visitorName,
      whatsapp,
      email,
      organization,
      visitorCount: visitorCountRaw,
      visitDate,
      timeSlotStart,
      timeSlotEnd,
      purpose,
      donationNotes,
      source,
      ...(idem.value ? { idempotencyKey: idem.value } : {}),
      dryRun: dryRun.value
    }
  };
}

interface CapabilityInput {
  bookingId: string;
  confirmationCode: string;
}

function validateCapability(
  raw: unknown
): { ok: true; value: CapabilityInput } | { ok: false; failure: ServiceFailure } {
  const input = asRecord(raw);
  if (!input) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'ID reservasi dan kode konfirmasi wajib diisi.') };
  }
  const bookingId = typeof input.bookingId === 'string' ? input.bookingId.trim() : '';
  const confirmationCode = typeof input.confirmationCode === 'string' ? input.confirmationCode.trim() : '';
  if (!bookingId || !confirmationCode || bookingId.length > 160 || confirmationCode.length > 160) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'ID reservasi dan kode konfirmasi wajib diisi.') };
  }
  return { ok: true, value: { bookingId, confirmationCode } };
}

interface CancelInput extends CapabilityInput {
  reason: string;
  dryRun: boolean;
  idempotencyKey?: string;
}

function validateCancelInput(
  raw: unknown
): { ok: true; value: CancelInput } | { ok: false; failure: ServiceFailure } {
  const cap = validateCapability(raw);
  if (!cap.ok) return cap;
  const input = raw as JsonRecord;
  if (input.reason !== undefined && input.reason !== null && typeof input.reason !== 'string') {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Alasan pembatalan tidak valid.') };
  }
  const reason = cleanText(input.reason, 500);
  const idem = validateIdempotencyKey(input.idempotencyKey);
  if (!idem.ok) return { ok: false, failure: idem.failure };
  const dryRun = parseFlag(input.dryRun);
  if (!dryRun.ok) return { ok: false, failure: dryRun.failure };
  return {
    ok: true,
    value: {
      ...cap.value,
      reason,
      dryRun: dryRun.value,
      ...(idem.value ? { idempotencyKey: idem.value } : {})
    }
  };
}

interface RescheduleInput extends CapabilityInput {
  visitDate: string;
  timeSlotStart: string;
  dryRun: boolean;
  idempotencyKey?: string;
}

function validateRescheduleInput(
  raw: unknown
): { ok: true; value: RescheduleInput } | { ok: false; failure: ServiceFailure } {
  const cap = validateCapability(raw);
  if (!cap.ok) return cap;
  const input = raw as JsonRecord;
  const visitDate = typeof input.visitDate === 'string' ? input.visitDate.trim() : '';
  const timeSlotStart = typeof input.timeSlotStart === 'string' ? input.timeSlotStart.trim() : '';
  if (!isValidDate(visitDate)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Tanggal kunjungan tidak valid.') };
  }
  if (!isValidTime(timeSlotStart)) {
    return { ok: false, failure: fail(400, 'VALIDATION_ERROR', 'Slot waktu kunjungan tidak valid.') };
  }
  const idem = validateIdempotencyKey(input.idempotencyKey);
  if (!idem.ok) return { ok: false, failure: idem.failure };
  const dryRun = parseFlag(input.dryRun);
  if (!dryRun.ok) return { ok: false, failure: dryRun.failure };
  return {
    ok: true,
    value: {
      ...cap.value,
      visitDate,
      timeSlotStart,
      dryRun: dryRun.value,
      ...(idem.value ? { idempotencyKey: idem.value } : {})
    }
  };
}

export function sanitizePublicConfig(raw: JsonRecord): JsonRecord {
  const safe: JsonRecord = {};
  for (const key of Object.keys(raw)) {
    if (
      key === 'googleSheetId' ||
      key === 'googleSheetWebhookUrl' ||
      key === 'emailTemplates' ||
      key === 'notificationSettings' ||
      key === 'automationSettings'
    ) {
      continue;
    }
    const value = raw[key];
    if (key === 'approvalWorkflow' && asRecord(value)) {
      const wf = value as JsonRecord;
      safe.approvalWorkflow = {
        publicSelfServiceEnabled: wf.publicSelfServiceEnabled === true,
        publicCancelEnabled: wf.publicCancelEnabled !== false,
        publicRescheduleEnabled: wf.publicRescheduleEnabled !== false
      };
      continue;
    }
    if (key === 'calendarSettings' && asRecord(value)) {
      const cal = { ...(value as JsonRecord) };
      delete cal.calendarId;
      safe.calendarSettings = cal;
      continue;
    }
    if (key === 'securitySettings') {
      const security = asRecord(value);
      safe.securitySettings = { consentVersion: String(security?.consentVersion || 'v1') };
      continue;
    }
    if (key === 'specialEventDays' && Array.isArray(value)) {
      safe.specialEventDays = value
        .filter((ev) => asRecord(ev) && (ev as JsonRecord).isPublished !== false)
        .map((ev) => {
          const event = ev as JsonRecord;
          const out: JsonRecord = {
            id: event.id,
            date: event.date,
            title: event.title,
            purposeId: event.purposeId
          };
          if (event.description) out.description = event.description;
          if (event.startTime) out.startTime = event.startTime;
          if (event.endTime) out.endTime = event.endTime;
          if (event.slotIntervalMinutes) out.slotIntervalMinutes = event.slotIntervalMinutes;
          if (event.maxVisitorsPerSlot) out.maxVisitorsPerSlot = event.maxVisitorsPerSlot;
          if (event.maxVisitorsTotal) out.maxVisitorsTotal = event.maxVisitorsTotal;
          return out;
        });
      continue;
    }
    safe[key] = value;
  }
  return safe;
}

function sanitizeCreatedBooking(booking: JsonRecord, includeConfirmationCode = true): JsonRecord {
  const out: JsonRecord = {
    id: String(booking.id || ''),
    visitorName: String(booking.visitorName || ''),
    visitDate: String(booking.visitDate || ''),
    timeSlotStart: String(booking.timeSlotStart || ''),
    timeSlotEnd: String(booking.timeSlotEnd || ''),
    visitorCount: Number(booking.visitorCount) || 1,
    status: String(booking.status || 'pending')
  };
  if (booking.createdAt) out.createdAt = String(booking.createdAt);
  if (typeof booking.email === 'string') out.email = booking.email;
  if (typeof booking.whatsapp === 'string') out.whatsapp = booking.whatsapp;
  if (typeof booking.organization === 'string') out.organization = booking.organization;
  if (typeof booking.purpose === 'string') out.purpose = booking.purpose;
  if (typeof booking.donationNotes === 'string') out.donationNotes = booking.donationNotes;
  if (includeConfirmationCode && typeof booking.confirmationCode === 'string') out.confirmationCode = booking.confirmationCode;
  return out;
}

function sanitizePublicManagedBooking(booking: JsonRecord): JsonRecord {
  const out: JsonRecord = {
    id: String(booking.id || ''),
    visitorName: String(booking.visitorName || ''),
    organization: typeof booking.organization === 'string' ? booking.organization : '',
    visitDate: String(booking.visitDate || ''),
    timeSlotStart: String(booking.timeSlotStart || ''),
    timeSlotEnd: String(booking.timeSlotEnd || ''),
    visitorCount: Number(booking.visitorCount) || 1,
    purpose: String(booking.purpose || ''),
    donationNotes: typeof booking.donationNotes === 'string' ? booking.donationNotes : '',
    status: String(booking.status || '')
  };
  if (booking.createdAt) out.createdAt = String(booking.createdAt);
  return out;
}

const SIDE_EFFECT_STATUSES = new Set(['ok', 'failed', 'skipped']);
const SIDE_EFFECT_WARNINGS = new Set(['NOTIFICATION_FAILED', 'CALENDAR_SYNC_FAILED']);

function sanitizeSideEffectStatus(value: unknown): string | undefined {
  return typeof value === 'string' && SIDE_EFFECT_STATUSES.has(value) ? value : undefined;
}

function sanitizeSideEffects(raw: unknown): JsonRecord | undefined {
  const source = asRecord(raw);
  if (!source || source.committed !== true) return undefined;
  const out: JsonRecord = { committed: true };
  const notification = asRecord(source.notification);
  if (notification) {
    const safeNotification: JsonRecord = {};
    const visitor = sanitizeSideEffectStatus(notification.visitor);
    const admin = sanitizeSideEffectStatus(notification.admin);
    if (visitor) safeNotification.visitor = visitor;
    if (admin) safeNotification.admin = admin;
    if (Object.keys(safeNotification).length) out.notification = safeNotification;
  } else {
    const status = sanitizeSideEffectStatus(source.notification);
    if (status) out.notification = status;
  }
  const calendar = sanitizeSideEffectStatus(source.calendar);
  if (calendar) out.calendar = calendar;
  return out;
}

function sanitizeSideEffectWarnings(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const warnings = raw.filter((item): item is string => typeof item === 'string' && SIDE_EFFECT_WARNINGS.has(item));
  return warnings.length ? Array.from(new Set(warnings)) : undefined;
}

function sanitizeSlot(raw: unknown): JsonRecord | null {
  const slot = asRecord(raw);
  if (!slot) return null;
  const start = String(slot.start || '');
  const end = String(slot.end || '');
  if (!isValidTime(start) || !isValidTime(end)) return null;
  const out: JsonRecord = { start, end, isAvailable: slot.isAvailable === true };
  if (typeof slot.formatted === 'string') out.formatted = slot.formatted;
  if (typeof slot.currentBookedVisitors === 'number') out.currentBookedVisitors = slot.currentBookedVisitors;
  if (typeof slot.remainingCapacity === 'number') out.remainingCapacity = slot.remainingCapacity;
  if (typeof slot.reason === 'string') out.reason = slot.reason;
  if (typeof slot.warning === 'string') out.warning = slot.warning;
  return out;
}

function mapFailure(raw: JsonRecord): ServiceFailure {
  const explicitCode = typeof raw.code === 'string' ? raw.code.trim() : '';
  const rawMessage = safeText(raw.error ?? raw.message ?? '', 300);
  const retryAfterRaw = Number(raw.retryAfter);
  const retryAfter =
    Number.isFinite(retryAfterRaw) && retryAfterRaw > 0 ? Math.ceil(retryAfterRaw) : undefined;

  if (explicitCode === 'IDEMPOTENCY_CONFLICT') {
    return fail(409, 'IDEMPOTENCY_CONFLICT', 'Idempotency key sudah dipakai dengan payload berbeda.');
  }
  if (explicitCode === 'RATE_LIMITED') {
    return fail(
      429,
      'RATE_LIMITED',
      rawMessage || 'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.',
      retryAfter || 60
    );
  }
  if (explicitCode === 'VALIDATION_ERROR') {
    return fail(400, 'VALIDATION_ERROR', rawMessage || 'Data permintaan tidak valid.');
  }
  if (explicitCode === 'FORBIDDEN') {
    return fail(403, 'FORBIDDEN', rawMessage || 'Permintaan ini tidak diizinkan.');
  }
  if (explicitCode === 'NOT_FOUND') {
    return fail(404, 'NOT_FOUND', 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.');
  }
  if (explicitCode === 'INVALID_STATE' || explicitCode === 'CONFIRMATION_REQUIRED' || explicitCode === 'CONFIRMATION_MISMATCH') {
    return fail(400, explicitCode, rawMessage || 'Permintaan tidak dapat diproses untuk status saat ini.');
  }
  if (explicitCode === 'SLOT_UNAVAILABLE') {
    return fail(400, 'SLOT_UNAVAILABLE', rawMessage || 'Slot waktu yang dipilih tidak tersedia.');
  }
  if (explicitCode === 'CAPACITY_EXCEEDED') {
    return fail(400, 'CAPACITY_EXCEEDED', rawMessage || 'Kapasitas kunjungan sudah terpenuhi.');
  }
  if (explicitCode === 'SERVICE_UNAVAILABLE') {
    return fail(503, 'SERVICE_UNAVAILABLE', 'Layanan reservasi sedang tidak dapat dihubungi. Silakan coba lagi nanti.', retryAfter || 10);
  }

  const text = rawMessage.toLowerCase();
  if (!text) {
    return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
  }
  if (/terlalu banyak|too many|rate limit/.test(text)) {
    return fail(429, 'RATE_LIMITED', 'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.', retryAfter || 60);
  }
  if (/server sedang sibuk|try again later|sedang sibuk|busy/.test(text)) {
    return fail(503, 'SERVICE_UNAVAILABLE', 'Layanan reservasi sedang sibuk. Silakan coba lagi nanti.', retryAfter || 5);
  }
  if (
    /layanan mandiri publik tidak tersedia|pembatalan publik tidak diaktifkan|perubahan jadwal publik tidak diaktifkan|public self-service is not available|public cancel\w* (is )?not (enabled|available)|public reschedul\w* (is )?not (enabled|available)|not enabled/.test(
      text
    )
  ) {
    return fail(403, 'FORBIDDEN', rawMessage || 'Layanan mandiri publik tidak tersedia.');
  }
  if (/tidak ditemukan|kode konfirmasi tidak sesuai|booking not found|confirmation code does not match/.test(text)) {
    return fail(404, 'NOT_FOUND', 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.');
  }
  if (/tidak dapat dibatalkan|tidak dapat diubah jadwalnya|cannot be cancelled|cannot be rescheduled/.test(text)) {
    return fail(400, 'INVALID_STATE', rawMessage || 'Reservasi tidak dapat diproses untuk status saat ini.');
  }
  if (/kapasitas|capacity/.test(text)) {
    return fail(400, 'CAPACITY_EXCEEDED', rawMessage || 'Kapasitas kunjungan sudah terpenuhi.');
  }
  if (
    /tidak valid|invalid|wajib|harus|minimal|maksimal|terlalu panjang|terlalu cepat|anti-bot|sudah memiliki|sudah terdaftar|sudah tersimpan|khusus acara|dapat dipilih|required|must be|too fast|bot/.test(
      text
    )
  ) {
    return fail(400, 'VALIDATION_ERROR', rawMessage || 'Data permintaan tidak valid.');
  }
  if (/slot waktu|time slot|slot yang dipilih|selected slot|selected time slot/.test(text)) {
    return fail(400, 'SLOT_UNAVAILABLE', rawMessage || 'Slot waktu yang dipilih tidak tersedia.');
  }
  return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null';
  if (Array.isArray(value)) return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  const record = value as JsonRecord;
  return `{${Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`)
    .join(',')}}`;
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function createBookingService(envInput: Env, deps: ServiceDeps = {}) {
  const env = envInput || {};
  const fetchImpl: typeof fetch = deps.fetchImpl || ((input, init) => fetch(input, init));
  const now = deps.now || (() => Date.now());
  const webhookUrl = String(env.RANS_BOOKING_WEBHOOK_URL || '').trim();
  const webhookSecret = String(env.RANS_BOOKING_WEBHOOK_SECRET || '').trim();
  const apiBase = String(env.RANS_BOOKING_API_BASE || 'https://rans-booking.pages.dev').replace(/\/+$/, '');
  const idempotency = new Map<string, IdemEntry>();
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();

  function checkRateLimit(scope: string, key: string, limit: number, windowMs: number): ServiceFailure | null {
    const currentTime = now();
    if (rateBuckets.size > 1000) {
      for (const [bucketKey, bucket] of rateBuckets) {
        if (bucket.resetAt <= currentTime) rateBuckets.delete(bucketKey);
      }
    }
    if (rateBuckets.size > 5000) {
      return fail(429, 'RATE_LIMITED', 'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.', 60);
    }
    const cacheKey = `${scope}:${key}`;
    let bucket = rateBuckets.get(cacheKey);
    if (!bucket || bucket.resetAt <= currentTime) {
      bucket = { count: 0, resetAt: currentTime + windowMs };
      rateBuckets.set(cacheKey, bucket);
    }
    bucket.count += 1;
    if (bucket.count > limit) {
      const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - currentTime) / 1000));
      return fail(
        429,
        'RATE_LIMITED',
        'Terlalu banyak permintaan. Silakan tunggu sebentar lalu coba lagi.',
        retryAfter
      );
    }
    return null;
  }

  function pruneIdempotency(currentTime: number): void {
    if (idempotency.size < MAX_IDEMPOTENCY_ENTRIES) return;
    for (const [key, entry] of idempotency) {
      if (entry.expiresAt <= currentTime) idempotency.delete(key);
    }
  }

  function webhookPayload(action: string, payload: JsonRecord = {}, requestId?: string): { ok: true; body: JsonRecord } | { ok: false; failure: ServiceFailure } {
    if (!webhookSecret) {
      return { ok: false, failure: fail(503, 'SERVICE_UNAVAILABLE', 'Layanan reservasi belum dikonfigurasi.') };
    }
    const body: JsonRecord = { webhookSecret, action, ...payload };
    if (requestId) body.requestId = requestId;
    return { ok: true, body };
  }

  async function callBackend(
    method: 'GET' | 'POST',
    url: string,
    payload?: unknown,
    requestId?: string
  ): Promise<{ ok: true; body: JsonRecord } | { ok: false; failure: ServiceFailure }> {
    let response: Response;
    try {
      const headers: Record<string, string> =
        method === 'POST'
          ? { 'content-type': 'application/json', accept: 'application/json' }
          : { accept: 'application/json' };
      if (requestId) headers['x-request-id'] = requestId;
      response = await fetchImpl(url, {
        method,
        headers,
        ...(method === 'POST' ? { body: JSON.stringify(payload) } : {}),
        redirect: 'follow',
        signal: AbortSignal.timeout(15_000)
      });
    } catch {
      return {
        ok: false,
        failure: fail(
          503,
          'SERVICE_UNAVAILABLE',
          'Layanan reservasi sedang tidak dapat dihubungi. Silakan coba lagi nanti.',
          10
        )
      };
    }

    let text: string;
    try {
      text = await response.text();
    } catch {
      return {
        ok: false,
        failure: fail(
          503,
          'SERVICE_UNAVAILABLE',
          'Layanan reservasi sedang tidak dapat dihubungi. Silakan coba lagi nanti.',
          10
        )
      };
    }

    if (!text || text.length > MAX_UPSTREAM_TEXT) {
      return {
        ok: false,
        failure: fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.')
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return {
        ok: false,
        failure: fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.')
      };
    }
    const body = asRecord(parsed);
    if (!body) {
      return {
        ok: false,
        failure: fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.')
      };
    }

    if (response.status === 429) {
      return { ok: false, failure: mapFailure({ ...body, success: false, code: body.code || 'RATE_LIMITED' }) };
    }
    if (!response.ok) {
      if (body.success === false) return { ok: false, failure: mapFailure(body) };
      return {
        ok: false,
        failure: fail(
          response.status >= 500 ? 503 : 502,
          'UPSTREAM_ERROR',
          'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.'
        )
      };
    }
    return { ok: true, body };
  }

  async function withIdempotency(
    scope: string,
    key: string | undefined,
    fingerprintInput: unknown,
    dryRun: boolean,
    run: () => Promise<ServiceResult>
  ): Promise<ServiceResult> {
    if (!key || dryRun) return run();
    const currentTime = now();
    pruneIdempotency(currentTime);
    const fingerprint = await sha256Hex(stableStringify(fingerprintInput));
    const cacheKey = `${scope}:${key}`;
    const existing = idempotency.get(cacheKey);
    if (existing && existing.expiresAt > now()) {
      if (existing.fingerprint !== fingerprint) {
        return fail(409, 'IDEMPOTENCY_CONFLICT', 'Idempotency key sudah dipakai dengan payload berbeda.');
      }
      return existing.promise;
    }
    let entry: IdemEntry | undefined;
    const promise = (async () => {
      const result = await run();
      if (!result.ok && entry && idempotency.get(cacheKey) === entry) {
        idempotency.delete(cacheKey);
      }
      return result;
    })();
    entry = {
      fingerprint,
      expiresAt: currentTime + IDEMPOTENCY_TTL_MS,
      promise
    };
    idempotency.set(cacheKey, entry);
    return promise;
  }

  async function getPublicFeed(context: RequestContext = {}): Promise<ServiceResult> {
    const limited = checkRateLimit('public-feed', context.clientId || 'anonymous', 60, 60_000);
    if (limited) return limited;
    const url = webhookUrl || `${apiBase}/api/public/bookings`;
    const response = await callBackend('GET', url, undefined, context.requestId);
    if (!response.ok) return response.failure;
    if (response.body.success !== true || !Array.isArray(response.body.bookings)) {
      return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
    }

    // Public feed contains occupancy data only, never personal or capability data.
    const bookings = response.body.bookings.map((value) => {
      const booking = asRecord(value) || {};
      return {
        visitDate: safeText(booking.visitDate, 10),
        timeSlotStart: safeText(booking.timeSlotStart, 5),
        timeSlotEnd: safeText(booking.timeSlotEnd, 5),
        visitorCount: Math.max(0, Number(booking.visitorCount) || 0),
        status: safeText(booking.status, 32)
      };
    }).filter((booking) => isValidDate(booking.visitDate) && isValidTime(booking.timeSlotStart) && isValidTime(booking.timeSlotEnd));

    const rawAvailability = asRecord(response.body.availability);
    const availability: JsonRecord = {};
    if (rawAvailability) {
      for (const [date, value] of Object.entries(rawAvailability)) {
        if (!isValidDate(date) || !Array.isArray(value)) continue;
        availability[date] = value.map((slot) => {
          const item = asRecord(slot) || {};
          return {
            start: safeText(item.start, 5),
            end: safeText(item.end, 5),
            remainingCapacity: Math.max(0, Number(item.remainingCapacity) || 0),
            isAvailable: item.isAvailable === true,
            reason: safeText(item.reason, 300),
            ...(item.warning ? { warning: safeText(item.warning, 300) } : {})
          };
        }).filter((slot) => isValidTime(slot.start) && isValidTime(slot.end));
      }
    }
    return { ok: true, status: 200, body: { success: true, bookings, availability } };
  }

  async function getConfig(context: RequestContext = {}): Promise<ServiceResult> {
    const limited = checkRateLimit('config', context.clientId || 'anonymous', 120, 60_000);
    if (limited) return limited;
    let response;
    if (webhookUrl) {
      const payload = webhookPayload('get_booking_config', {}, context.requestId);
      if (!payload.ok) return payload.failure;
      response = await callBackend('POST', webhookUrl, payload.body, context.requestId);
    } else {
      response = await callBackend('GET', `${apiBase}/api/config`, undefined, context.requestId);
    }
    if (!response.ok) return response.failure;
    if (response.body.success !== true) return mapFailure(response.body);
    const rawConfig = asRecord(response.body.config);
    if (!rawConfig) {
      return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
    }
    return { ok: true, status: 200, body: { success: true, config: sanitizePublicConfig(rawConfig) } };
  }

  async function getSlots(dateInput: unknown, context: RequestContext = {}): Promise<ServiceResult> {
    const limited = checkRateLimit('slots', context.clientId || 'anonymous', 120, 60_000);
    if (limited) return limited;
    const date = typeof dateInput === 'string' ? dateInput.trim() : '';
    if (!isValidDate(date)) {
      return fail(400, 'VALIDATION_ERROR', 'Tanggal kunjungan tidak valid.');
    }
    let response;
    if (webhookUrl) {
      const payload = webhookPayload('get_slots', { date }, context.requestId);
      if (!payload.ok) return payload.failure;
      response = await callBackend('POST', webhookUrl, payload.body, context.requestId);
    } else {
      response = await callBackend('GET', `${apiBase}/api/slots?date=${encodeURIComponent(date)}`, undefined, context.requestId);
    }
    if (!response.ok) return response.failure;
    if (response.body.success !== true) return mapFailure(response.body);
    if (!Array.isArray(response.body.slots)) {
      return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
    }
    const slots = response.body.slots
      .map((slot) => sanitizeSlot(slot))
      .filter((slot): slot is JsonRecord => slot !== null);
    const out: JsonRecord = { success: true, date, slots };
    const capacity = asRecord(response.body.capacity);
    if (capacity) out.capacity = capacity;
    return { ok: true, status: 200, body: out };
  }

  async function createBooking(input: unknown, context: RequestContext = {}): Promise<ServiceResult> {
    const clientKey = context.clientId || 'anonymous';
    const rawRecord = asRecord(input);
    const rawEmail = typeof rawRecord?.email === 'string' ? rawRecord.email.trim().toLowerCase().slice(0, 254) : '';
    const clientLimit = checkRateLimit('create-client', clientKey, 30, 15 * 60_000);
    if (clientLimit) return clientLimit;
    const emailLimit = checkRateLimit('create-email', rawEmail || clientKey, 5, 60 * 60_000);
    if (emailLimit) return emailLimit;
    const globalLimit = checkRateLimit('create-global', 'global', 300, 60 * 60_000);
    if (globalLimit) return globalLimit;
    const validated = validateCreateInput(input, now());
    if (!validated.ok) return validated.failure;
    const data = validated.value;
    const run = async (): Promise<ServiceResult> => {
      const booking = {
        visitorName: data.visitorName,
        email: data.email,
        whatsapp: data.whatsapp,
        organization: data.organization,
        visitorCount: data.visitorCount,
        visitDate: data.visitDate,
        timeSlotStart: data.timeSlotStart,
        timeSlotEnd: data.timeSlotEnd,
        purpose: data.purpose,
        donationNotes: data.donationNotes
      };
      let response;
      if (webhookUrl) {
        const payload = webhookPayload('create_booking', {
          booking,
          ...(data.dryRun ? { dryRun: true } : {}),
          ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {}),
          ...(context.clientId ? { clientId: context.clientId } : {})
        }, context.requestId);
        if (!payload.ok) return payload.failure;
        response = await callBackend('POST', webhookUrl, payload.body, context.requestId);
      } else {
        response = await callBackend('POST', `${apiBase}/api/bookings`, {
          ...booking,
          ...(data.source ? { source: data.source } : {}),
          ...(data.dryRun ? { dryRun: true } : {}),
          ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {})
        });
      }
      if (!response.ok) return response.failure;
      if (response.body.success !== true) return mapFailure(response.body);
      const bookingRaw = asRecord(response.body.booking);
      if (!bookingRaw) {
        return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
      }
      const out: JsonRecord = {
        success: true,
        booking: sanitizeCreatedBooking(bookingRaw, response.body.dryRun !== true)
      };
      const message = safeText(response.body.message, 300);
      if (message) out.message = message;
      if (response.body.dryRun === true) {
        out.dryRun = true;
        out.valid = response.body.valid !== false;
      }
      if (response.body.duplicate === true) out.duplicate = true;
      const sideEffects = sanitizeSideEffects(response.body.sideEffects);
      if (sideEffects) out.sideEffects = sideEffects;
      const warnings = sanitizeSideEffectWarnings(response.body.warnings);
      if (warnings) out.warnings = warnings;
      return { ok: true, status: response.body.dryRun === true ? 200 : 201, body: out };
    };
    return withIdempotency(
      `create:${data.email}`,
      data.idempotencyKey,
      {
        action: 'create',
        visitorName: data.visitorName,
        whatsapp: data.whatsapp,
        email: data.email,
        organization: data.organization,
        visitorCount: data.visitorCount,
        visitDate: data.visitDate,
        timeSlotStart: data.timeSlotStart,
        timeSlotEnd: data.timeSlotEnd,
        purpose: data.purpose,
        donationNotes: data.donationNotes
      },
      data.dryRun,
      run
    );
  }

  async function lookupBooking(raw: unknown, context: RequestContext = {}): Promise<ServiceResult> {
    const clientKey = context.clientId || 'anonymous';
    const clientLimit = checkRateLimit('manage-client', clientKey, 60, 15 * 60_000);
    if (clientLimit) return clientLimit;
    const cap = validateCapability(raw);
    if (!cap.ok) return cap.failure;
    const { bookingId, confirmationCode } = cap.value;
    const bookingLimit = checkRateLimit('manage-booking', bookingId, 30, 15 * 60_000);
    if (bookingLimit) return bookingLimit;
    let response;
    if (webhookUrl) {
      const payload = webhookPayload('lookup_public_booking', {
        bookingId,
        confirmationCode,
        ...(context.clientId ? { clientId: context.clientId } : {})
      }, context.requestId);
      if (!payload.ok) return payload.failure;
      response = await callBackend('POST', webhookUrl, payload.body, context.requestId);
    } else {
      response = await callBackend('POST', `${apiBase}/api/public/bookings/lookup`, {
        bookingId,
        confirmationCode
      });
    }
    if (!response.ok) return response.failure;
    if (response.body.success !== true) return mapFailure(response.body);
    const booking = asRecord(response.body.booking);
    if (!booking) {
      return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
    }
    const permissions = asRecord(response.body.permissions) || {};
    return {
      ok: true,
      status: 200,
      body: {
        success: true,
        booking: sanitizePublicManagedBooking(booking),
        permissions: {
          canCancel: permissions.canCancel === true,
          canReschedule: permissions.canReschedule === true
        }
      }
    };
  }

  function mapMutationSuccess(body: JsonRecord): ServiceResult {
    if (body.success !== true) return mapFailure(body);
    const booking = asRecord(body.booking);
    if (!booking) {
      return fail(502, 'UPSTREAM_ERROR', 'Layanan reservasi sedang bermasalah. Silakan coba lagi nanti.');
    }
    const out: JsonRecord = {
      success: true,
      booking: sanitizePublicManagedBooking(booking)
    };
    const message = safeText(body.message, 300);
    if (message) out.message = message;
    if (body.dryRun === true) {
      out.dryRun = true;
      out.valid = body.valid !== false;
      if (typeof body.action === 'string') out.action = body.action;
      if (isValidDate(body.visitDate)) out.visitDate = body.visitDate;
      if (isValidTime(body.timeSlotStart)) out.timeSlotStart = body.timeSlotStart;
      if (isValidTime(body.timeSlotEnd)) out.timeSlotEnd = body.timeSlotEnd;
    }
    const sideEffects = sanitizeSideEffects(body.sideEffects);
    if (sideEffects) out.sideEffects = sideEffects;
    const warnings = sanitizeSideEffectWarnings(body.warnings);
    if (warnings) out.warnings = warnings;
    return { ok: true, status: 200, body: out };
  }

  async function previewReschedule(data: RescheduleInput, context: RequestContext): Promise<ServiceResult> {
    const lookup = await lookupBooking(
      { bookingId: data.bookingId, confirmationCode: data.confirmationCode },
      context
    );
    if (!lookup.ok) return lookup;
    const booking = lookup.body.booking as JsonRecord;
    const permissions = lookup.body.permissions as JsonRecord;
    if (permissions.canReschedule !== true) {
      const cfg = await getConfig(context);
      if (cfg.ok) {
        const wf = asRecord((asRecord(cfg.body.config) || {}).approvalWorkflow) || {};
        if (wf.publicRescheduleEnabled !== true) {
          return fail(403, 'FORBIDDEN', 'Perubahan jadwal publik tidak diaktifkan.');
        }
        const status = String(booking.status || '');
        if (status !== 'pending' && status !== 'approved') {
          return fail(400, 'INVALID_STATE', 'Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.');
        }
      }
      return fail(403, 'FORBIDDEN', 'Perubahan jadwal publik tidak diaktifkan.');
    }
    const slotsResult = await getSlots(data.visitDate, context);
    if (!slotsResult.ok) return slotsResult;
    const slots = Array.isArray(slotsResult.body.slots) ? (slotsResult.body.slots as JsonRecord[]) : [];
    const selected = slots.find((slot) => slot.start === data.timeSlotStart);
    if (!selected) {
      return fail(400, 'SLOT_UNAVAILABLE', 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.');
    }
    if (selected.isAvailable !== true) {
      return fail(
        400,
        'SLOT_UNAVAILABLE',
        safeText(selected.reason || 'Slot waktu yang dipilih tidak tersedia.', 300)
      );
    }
    const visitorCount = Math.max(1, Number(booking.visitorCount) || 1);
    if (typeof selected.remainingCapacity === 'number' && selected.remainingCapacity < visitorCount) {
      return fail(
        400,
        'CAPACITY_EXCEEDED',
        `Sisa kapasitas slot ini hanya ${Math.max(0, selected.remainingCapacity)} orang.`
      );
    }
    return {
      ok: true,
      status: 200,
      body: {
        success: true,
        dryRun: true,
        valid: true,
        booking,
        action: 'reschedule',
        visitDate: data.visitDate,
        timeSlotStart: String(selected.start),
        timeSlotEnd: String(selected.end),
        message: 'Dry run OK. Booking not rescheduled.'
      }
    };
  }

  async function rescheduleBooking(input: unknown, context: RequestContext = {}): Promise<ServiceResult> {
    const clientLimit = checkRateLimit('manage-client', context.clientId || 'anonymous', 60, 15 * 60_000);
    if (clientLimit) return clientLimit;
    const validated = validateRescheduleInput(input);
    if (!validated.ok) return validated.failure;
    const data = validated.value;
    const bookingLimit = checkRateLimit('manage-booking', data.bookingId, 30, 15 * 60_000);
    if (bookingLimit) return bookingLimit;
    if (data.dryRun) return previewReschedule(data, context);
    const run = async (): Promise<ServiceResult> => {
      let response;
      if (webhookUrl) {
        const payload = webhookPayload('public_reschedule_booking', {
          bookingId: data.bookingId,
          confirmationCode: data.confirmationCode,
          visitDate: data.visitDate,
          timeSlotStart: data.timeSlotStart,
          ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {}),
          ...(context.clientId ? { clientId: context.clientId } : {})
        }, context.requestId);
        if (!payload.ok) return payload.failure;
        response = await callBackend('POST', webhookUrl, payload.body, context.requestId);
      } else {
        response = await callBackend('POST', `${apiBase}/api/public/bookings/reschedule`, {
          bookingId: data.bookingId,
          confirmationCode: data.confirmationCode,
          visitDate: data.visitDate,
          timeSlotStart: data.timeSlotStart,
          ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {})
        });
      }
      if (!response.ok) return response.failure;
      return mapMutationSuccess(response.body);
    };
    return withIdempotency(
      `reschedule:${data.bookingId}`,
      data.idempotencyKey,
      {
        action: 'reschedule',
        bookingId: data.bookingId,
        confirmationCode: data.confirmationCode,
        visitDate: data.visitDate,
        timeSlotStart: data.timeSlotStart
      },
      false,
      run
    );
  }

  async function cancelBooking(input: unknown, context: RequestContext = {}): Promise<ServiceResult> {
    const clientLimit = checkRateLimit('manage-client', context.clientId || 'anonymous', 60, 15 * 60_000);
    if (clientLimit) return clientLimit;
    const validated = validateCancelInput(input);
    if (!validated.ok) return validated.failure;
    const data = validated.value;
    const bookingLimit = checkRateLimit('manage-booking', data.bookingId, 30, 15 * 60_000);
    if (bookingLimit) return bookingLimit;
    const run = async (): Promise<ServiceResult> => {
      let response;
      if (webhookUrl) {
        const payload = webhookPayload('public_cancel_booking', {
          bookingId: data.bookingId,
          confirmationCode: data.confirmationCode,
          reason: data.reason,
          ...(data.dryRun ? { dryRun: true } : {}),
          ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {}),
          ...(context.clientId ? { clientId: context.clientId } : {})
        }, context.requestId);
        if (!payload.ok) return payload.failure;
        response = await callBackend('POST', webhookUrl, payload.body, context.requestId);
      } else {
        response = await callBackend('POST', `${apiBase}/api/public/bookings/cancel`, {
          bookingId: data.bookingId,
          confirmationCode: data.confirmationCode,
          reason: data.reason,
          ...(data.dryRun ? { dryRun: true } : {}),
          ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {})
        });
      }
      if (!response.ok) return response.failure;
      return mapMutationSuccess(response.body);
    };
    return withIdempotency(
      `cancel:${data.bookingId}`,
      data.idempotencyKey,
      {
        action: 'cancel',
        bookingId: data.bookingId,
        confirmationCode: data.confirmationCode,
        reason: data.reason
      },
      data.dryRun,
      run
    );
  }

  return {
    getPublicFeed,
    getConfig,
    getSlots,
    createBooking,
    lookupBooking,
    rescheduleBooking,
    cancelBooking
  };
}

export type BookingService = ReturnType<typeof createBookingService>;
