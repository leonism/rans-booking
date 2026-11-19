import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'node:crypto';
import {
  DEFAULT_CONFIG,
  generateTimeSlots,
  getDailyCapacity,
  BOOKING_STATUSES,
  isActiveBookingStatus,
  normalizeOperationPolicies,
  normalizeTimeSlotBlockers,
  normalizeVisitPurposes
} from './src/data/mockDatabase.js';
import { Booking, BookingStatus, NewBookingInput, SystemConfig, DailyCapacity } from './src/types/booking.js';
import { generateAppsScriptCode } from './src/utils/appsScriptTemplate.server.js';
import { isBookingDueForAutoCompletion } from './src/utils/bookingCompletion.js';
import { isValidDateString } from './src/utils/date.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

/**
 * This Express server is the "self-hosted / local" data mode. The production
 * deployment uses the static frontend + Google Apps Script webhook instead.
 *
 * Set ADMIN_KEY in the environment when self-hosting. The default only exists
 * so `npm run dev` works out of the box on a developer machine.
 */
const ADMIN_KEY = process.env.ADMIN_KEY || 'rans2026';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

// In-memory state for local/self-hosted mode. Google Sheets is the durable store.
let systemConfig: SystemConfig = { ...DEFAULT_CONFIG, blockedDates: [] };
let bookings: Booking[] = [];
const sessions = new Map<string, number>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function normalizeBookingCodePrefix(value: unknown): string {
  const raw = String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return raw || DEFAULT_CONFIG.bookingCodePrefix || 'RANS';
}

interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  bookingId?: string;
  actor: string;
  details: string;
}

const activityLogs: AuditLog[] = [];

function addLog(action: string, actor: string, details: string, bookingId?: string) {
  activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    action,
    actor,
    details,
    bookingId
  });
  if (activityLogs.length > 500) activityLogs.length = 500;
}

function sanitizeBooking(b: Booking) {
  return {
    id: b.id,
    visitDate: b.visitDate,
    timeSlotStart: b.timeSlotStart,
    timeSlotEnd: b.timeSlotEnd,
    visitorCount: b.visitorCount,
    status: b.status
  };
}

function getBearerToken(req: express.Request): string {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : '';
}

function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = getBearerToken(req);
  const expiresAt = token ? sessions.get(token) : undefined;
  const now = Date.now();

  for (const [key, expiry] of sessions) {
    if (expiry <= now) sessions.delete(key);
  }

  if (!token || !expiresAt || expiresAt <= now) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_REQUIRED',
      error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali.'
    });
  }

  next();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ValidationResult {
  ok: boolean;
  error?: string;
  booking?: Booking;
}

function validateNewBooking(
  data: NewBookingInput,
  options?: { actor?: 'public' | 'admin'; bookingsList?: Booking[]; config?: SystemConfig }
): ValidationResult {
  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'Data reservasi tidak valid.' };
  }

  const actor = options?.actor === 'admin' ? 'admin' : 'public';
  const cfg = options?.config || systemConfig;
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

// ================= PUBLIC API ================= //

app.get('/api/health', (_req, res) => {
  res.json({ success: true, mode: 'api', uptime: process.uptime() });
});

app.get('/api/config', (_req, res) => {
  res.json({ success: true, config: systemConfig });
});

app.get('/api/public/bookings', (_req, res) => {
  res.json({ success: true, bookings: bookings.map(sanitizeBooking) });
});

app.get('/api/slots', (req, res) => {
  const { date } = req.query;
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ success: false, error: 'Parameter date (YYYY-MM-DD) wajib diisi.' });
  }
  res.json({
    success: true,
    date,
    capacity: getDailyCapacity(date, systemConfig, bookings),
    slots: generateTimeSlots(date, systemConfig, bookings)
  });
});

app.get('/api/calendar-summary', (req, res) => {
  const year = Number(req.query.year) || new Date().getFullYear();
  const month = Number(req.query.month) || new Date().getMonth() + 1;
  const daysInMonth = new Date(year, month, 0).getDate();
  const summary: Record<string, DailyCapacity> = {};

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    summary[dateStr] = getDailyCapacity(dateStr, systemConfig, bookings);
  }

  res.json({ success: true, year, month, days: summary });
});

app.post('/api/bookings', (req, res) => {
  const result = validateNewBooking(req.body, { actor: 'public' });
  if (!result.ok || !result.booking) {
    return res.status(400).json({ success: false, error: result.error || 'Reservasi tidak valid.' });
  }

  const newBooking = result.booking;
  bookings.unshift(newBooking);
  addLog(
    'BOOKING_CREATE',
    'Public',
    `New booking from ${newBooking.visitorName} for ${newBooking.visitDate} (${newBooking.status})`,
    newBooking.id
  );

  res.status(201).json({
    success: true,
    booking: newBooking,
    message: newBooking.status === 'approved'
      ? 'Kunjungan Anda otomatis terkonfirmasi!'
      : 'Permohonan kunjungan Anda telah diterima dan sedang menunggu persetujuan admin.'
  });
});

app.post('/api/admin/bookings', requireAuth, (req, res) => {
  const result = validateNewBooking(req.body, { actor: 'admin' });
  if (!result.ok || !result.booking) {
    return res.status(400).json({ success: false, error: result.error || 'Reservasi tidak valid.' });
  }

  const newBooking = result.booking;
  bookings.unshift(newBooking);
  addLog(
    'BOOKING_CREATE',
    'Admin',
    `Manual booking created for ${newBooking.visitorName} on ${newBooking.visitDate} (${newBooking.status})`,
    newBooking.id
  );

  res.status(201).json({
    success: true,
    booking: newBooking,
    message: 'Reservasi berhasil ditambahkan.'
  });
});

// ================= ADMIN AUTH ================= //

app.post('/api/admin/login', (req, res) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const attempt = loginAttempts.get(ip);

  if (attempt && attempt.resetAt > now && attempt.count >= 8) {
    return res.status(429).json({
      success: false,
      code: 'RATE_LIMITED',
      error: 'Terlalu banyak percobaan. Coba lagi dalam 10 menit.'
    });
  }

  const key = String(req.body?.key || '').trim();
  if (!key || key !== ADMIN_KEY) {
    const next = attempt && attempt.resetAt > now
      ? { count: attempt.count + 1, resetAt: attempt.resetAt }
      : { count: 1, resetAt: now + 10 * 60 * 1000 };
    loginAttempts.set(ip, next);
    return res.status(401).json({
      success: false,
      code: 'AUTH_FAILED',
      error: 'Kunci akses admin salah.'
    });
  }

  loginAttempts.delete(ip);
  const token = randomUUID().replace(/-/g, '');
  sessions.set(token, now + SESSION_TTL_MS);
  addLog('ADMIN_LOGIN', 'Admin', 'Admin logged in to the local API', '');

  res.json({ success: true, token, expiresInSeconds: Math.floor(SESSION_TTL_MS / 1000) });
});

app.post('/api/admin/logout', requireAuth, (req, res) => {
  sessions.delete(getBearerToken(req));
  res.json({ success: true });
});

// ================= ADMIN API ================= //

app.get('/api/bookings', requireAuth, (req, res) => {
  if (systemConfig.completionMode === 'automatic') {
    const now = new Date();
    const delay = systemConfig.thankYouDelayHours ?? 0;
    for (const booking of bookings) {
      if (booking.status !== 'approved') continue;
      if (!isBookingDueForAutoCompletion(booking, delay, now)) continue;
      booking.status = 'completed';
      addLog('STATUS_CHANGE', 'Automation', `Booking ${booking.id} status changed to completed (auto)`, booking.id);
    }
  }

  const { status, date } = req.query;
  let filtered = [...bookings];

  if (status && typeof status === 'string') {
    filtered = filtered.filter(b => b.status === status);
  }
  if (date && typeof date === 'string') {
    filtered = filtered.filter(b => b.visitDate === date);
  }

  filtered.sort((a, b) =>
    (a.visitDate + a.timeSlotStart).localeCompare(b.visitDate + b.timeSlotStart)
  );

  res.json({ success: true, bookings: filtered });
});

function mergeEmailTemplates(base: any, override: any) {
  const keys = [
    'pendingRegistration',
    'approvalNotification',
    'scheduleChange',
    'rejectionNotification',
    'visitReminder',
    'thankYouNote'
  ] as const;
  const result: any = {};
  const baseTpl = base && typeof base === 'object' ? base : {};
  const overrideTpl = override && typeof override === 'object' ? override : {};
  for (const key of keys) {
    result[key] = {
      ...(baseTpl[key] || {}),
      ...(overrideTpl[key] || {})
    };
  }
  return result;
}

app.put('/api/config', requireAuth, (req, res) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({ success: false, error: 'Payload konfigurasi tidak valid.' });
  }
  const timeSlotBlockers = normalizeTimeSlotBlockers(
    req.body.timeSlotBlockers ?? systemConfig.timeSlotBlockers,
    req.body.breakStartTime ?? systemConfig.breakStartTime,
    req.body.breakEndTime ?? systemConfig.breakEndTime
  );
  const primaryBlocker = timeSlotBlockers[0];
  systemConfig = {
    ...systemConfig,
    ...req.body,
    bookingCodePrefix: normalizeBookingCodePrefix(req.body.bookingCodePrefix ?? systemConfig.bookingCodePrefix),
    approvalMode: req.body.approvalMode === 'auto_confirm' ? 'auto_confirm' : systemConfig.approvalMode,
    completionMode: req.body.completionMode === 'manual' ? 'manual' : 'automatic',
    allowPendingScheduleEdit:
      req.body.allowPendingScheduleEdit === true || req.body.allowPendingScheduleEdit === 'true',
    breakStartTime: primaryBlocker?.startTime || req.body.breakStartTime || systemConfig.breakStartTime || DEFAULT_CONFIG.breakStartTime,
    breakEndTime: primaryBlocker?.endTime || req.body.breakEndTime || systemConfig.breakEndTime || DEFAULT_CONFIG.breakEndTime,
    timeSlotBlockers,
    visitPurposes: normalizeVisitPurposes(req.body.visitPurposes ?? systemConfig.visitPurposes),
    operationPolicies: normalizeOperationPolicies(req.body.operationPolicies ?? systemConfig.operationPolicies),
    emailTemplates: mergeEmailTemplates(systemConfig.emailTemplates, req.body.emailTemplates),
    updatedAt: new Date().toISOString()
  };
  addLog('CONFIG_UPDATE', 'Admin', 'Configuration updated via local API', '');
  res.json({ success: true, config: systemConfig });
});

app.patch('/api/bookings/:id/status', requireAuth, (req, res) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body || {};

  if (!BOOKING_STATUSES.includes(status as BookingStatus)) {
    return res.status(400).json({ success: false, error: 'Status booking tidak valid.' });
  }

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking tidak ditemukan' });
  }

  booking.status = status as BookingStatus;
  if (adminNotes !== undefined) {
    booking.adminNotes = String(adminNotes);
  }

  addLog(
    'STATUS_CHANGE',
    'Admin',
    `Booking ${id} status changed to ${status}${adminNotes ? ` (${adminNotes})` : ''}`,
    id
  );

  res.json({ success: true, booking });
});

app.patch('/api/bookings/:id/schedule', requireAuth, (req, res) => {
  if (systemConfig.allowPendingScheduleEdit !== true) {
    return res.status(403).json({ success: false, error: 'Pengubahan jadwal reservasi menunggu tidak diaktifkan.' });
  }

  const { id } = req.params;
  const visitDate = String(req.body?.visitDate || '').trim();
  const timeSlotStart = String(req.body?.timeSlotStart || '').trim();

  if (!visitDate || !/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return res.status(400).json({ success: false, error: 'Tanggal kunjungan tidak valid.' });
  }
  if (!timeSlotStart || !/^\d{2}:\d{2}$/.test(timeSlotStart)) {
    return res.status(400).json({ success: false, error: 'Slot waktu kunjungan tidak valid.' });
  }

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking tidak ditemukan' });
  }
  if (booking.status !== 'pending') {
    return res.status(400).json({ success: false, error: 'Hanya reservasi berstatus Menunggu yang dapat diubah jadwalnya.' });
  }

  const bookingsExcludingTarget = bookings.filter(b => b.id !== id);
  const slots = generateTimeSlots(visitDate, systemConfig, bookingsExcludingTarget, new Date(), { actor: 'admin' });
  const selectedSlot = slots.find(s => s.start === timeSlotStart);

  if (!selectedSlot) {
    return res.status(400).json({ success: false, error: 'Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.' });
  }
  if (!selectedSlot.isAvailable) {
    return res.status(400).json({ success: false, error: selectedSlot.reason || 'Slot waktu yang dipilih tidak tersedia.' });
  }

  const policies = normalizeOperationPolicies(systemConfig.operationPolicies);
  const blockedSlotApplied = selectedSlot.overridesApplied?.blockedSlot === true;
  const visitorCount = Number(booking.visitorCount) || 1;
  const maxPerSlot = Number(systemConfig.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(systemConfig.maxVisitorsPerDay) || 25;
  const slotUsed = Number(selectedSlot.currentBookedVisitors) || 0;
  const dayUsed = bookingsExcludingTarget
    .filter(b => b.visitDate === visitDate && isActiveBookingStatus(b.status))
    .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);

  const slotCapAllowed =
    slotUsed + visitorCount <= maxPerSlot ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
    policies.slotCapacityOverride.allowAdmin;
  if (!slotCapAllowed) {
    const remaining = Math.max(0, maxPerSlot - slotUsed);
    return res.status(400).json({ success: false, error: `Sisa kapasitas slot ini hanya ${remaining} orang.` });
  }

  const dayCapAllowed =
    dayUsed + visitorCount <= maxPerDay ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
    policies.dailyCapacityOverride.allowAdmin;
  if (!dayCapAllowed) {
    return res.status(400).json({ success: false, error: 'Kapasitas harian pada tanggal tersebut sudah terpenuhi.' });
  }

  const previousVisitDate = booking.visitDate;
  const previousStart = booking.timeSlotStart;
  const previousEnd = booking.timeSlotEnd;

  booking.visitDate = visitDate;
  booking.timeSlotStart = selectedSlot.start;
  booking.timeSlotEnd = selectedSlot.end;

  addLog(
    'SCHEDULE_CHANGE',
    'Admin',
    `Booking ${id} schedule changed from ${previousVisitDate} ${previousStart}-${previousEnd} to ${visitDate} ${selectedSlot.start}-${selectedSlot.end}`,
    id
  );

  // Email notification to registrar is handled by the Google Apps Script webhook mode.
  // Local/API mode updates the booking; external email delivery is not available here.
  res.json({ success: true, booking });
});

app.get('/api/logs', requireAuth, (_req, res) => {
  res.json({ success: true, logs: activityLogs.slice(0, 50) });
});

app.get('/api/apps-script/code', requireAuth, (_req, res) => {
  res.json({
    success: true,
    code: generateAppsScriptCode(systemConfig.googleSheetId, systemConfig.contactEmail)
  });
});

app.post('/api/sheets/test-webhook', requireAuth, async (req, res) => {
  const targetUrl = String(req.body?.webhookUrl || systemConfig.googleSheetWebhookUrl || '').trim();
  if (!targetUrl) {
    return res.status(400).json({ success: false, error: 'URL Webhook Google Apps Script belum dimasukkan.' });
  }

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      redirect: 'follow',
      body: JSON.stringify({
        action: 'ping_test',
        timestamp: new Date().toISOString()
      })
    });
    const text = await response.text();
    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text.slice(0, 300) };
    }

    const payload = data as { success?: boolean; error?: string };
    if (payload && payload.success === false) {
      return res.status(502).json({
        success: false,
        error: payload.error || 'Webhook merespons, tetapi menolak ping test.'
      });
    }

    addLog('WEBHOOK_TEST', 'Admin', `Tested webhook: ${targetUrl.slice(0, 40)}...`, '');
    res.json({
      success: true,
      statusCode: response.status,
      response: data,
      message: 'Koneksi ke Google Apps Script berhasil diuji!'
    });
  } catch (err: any) {
    res.status(502).json({
      success: false,
      error: 'Gagal terhubung ke Google Apps Script: ' + (err?.message || String(err))
    });
  }
});

app.post('/api/admin/email/test', requireAuth, (_req, res) => {
  return res.status(501).json({
    success: false,
    error: 'Pengiriman uji coba email tidak tersedia di mode server lokal/API. Gunakan mode Google Apps Script webhook untuk mengirim email uji coba.'
  });
});

// ================= STATIC OR VITE DEV MIDDLEWARE ================= //

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, () => {
    if (isProduction && !process.env.ADMIN_KEY) {
      console.warn('[security] ADMIN_KEY is not set; the default local key is in use.');
    }
    console.log(
      `Rumah Anak Surga server running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'}, api mode)`
    );
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
