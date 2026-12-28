import type { Express } from 'express';
import type { DailyCapacity } from '@/src/types/booking.js';
import { generateTimeSlots, getDailyCapacity } from '@/src/data/mockDatabase.js';
import { addLog, bookings, getSystemConfig, sanitizeBooking } from '@/server/state.js';
import { validateNewBooking } from '@/server/validation.js';
import { clientIp, consumeRateLimit, enforceRateLimit } from '@/server/rateLimit.js';
import { normalizeApprovalWorkflow } from '@/src/data/approvalWorkflow.js';
import { attachRequestContext } from '@/server/requestContext.js';
import { isValidDateString } from '@/src/utils/date.js';
import { callGasGet, isGasBackendEnabled } from '@/server/gas.js';

type IdempotencyRecord = { fingerprint: string; status: number; body: any; expiresAt: number };
const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;
const idempotencyStore = new Map<string, IdempotencyRecord>();

function getIdempotencyKey(req: any): string {
  const key = String(req.body?.idempotencyKey || '').trim();
  return key.slice(0, 128);
}
function idempotencyScope(action: string, req: any): string {
  const bookingId = String(req.body?.bookingId || '').trim();
  const ip = clientIp(req);
  return `${action}:${ip}:${bookingId}`;
}
function idempotencyFingerprint(action: string, req: any): string {
  const b = req.body || {};
  if (action === 'create') {
    return JSON.stringify([action, b.visitorName, b.whatsapp, b.email, b.organization, b.visitorCount, b.visitDate, b.timeSlotStart, b.timeSlotEnd, b.purpose, b.donationNotes]);
  }
  if (action === 'reschedule') {
    return JSON.stringify([action, b.bookingId, b.confirmationCode, b.visitDate, b.timeSlotStart]);
  }
  if (action === 'cancel') {
    return JSON.stringify([action, b.bookingId, b.confirmationCode, b.reason || '']);
  }
  return JSON.stringify([action, b]);
}
function checkIdempotency(action: string, req: any, res: any): boolean {
  const key = getIdempotencyKey(req);
  if (!key) return true;
  const now = Date.now();
  for (const [k, v] of idempotencyStore) { if (v.expiresAt <= now) idempotencyStore.delete(k); }
  const storeKey = `${idempotencyScope(action, req)}:${key}`;
  const fp = idempotencyFingerprint(action, req);
  const existing = idempotencyStore.get(storeKey);
  if (existing) {
    if (existing.fingerprint !== fp) {
      res.status(409).json({ success: false, code: 'IDEMPOTENCY_CONFLICT', error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
      return false;
    }
    res.status(existing.status).json(existing.body);
    return false;
  }
  (res.locals as any).__idem = { storeKey, fp };
  return true;
}
function saveIdempotency(res: any, status: number, body: any) {
  const idem = res?.locals?.__idem;
  if (!idem) return;
  idempotencyStore.set(idem.storeKey, { fingerprint: idem.fp, status, body, expiresAt: Date.now() + IDEMPOTENCY_TTL_MS });
}

function sanitizePublicManagedBooking(booking: any) {
  if (!booking) return null;
  return {
    id: booking.id,
    createdAt: booking.createdAt,
    visitorName: booking.visitorName,
    organization: booking.organization || '',
    visitDate: booking.visitDate,
    timeSlotStart: booking.timeSlotStart,
    timeSlotEnd: booking.timeSlotEnd,
    visitorCount: booking.visitorCount,
    purpose: booking.purpose,
    donationNotes: booking.donationNotes || '',
    status: booking.status
  };
}

function getPublicManageableBooking(req: any, res: any) {
  const config = getSystemConfig() as any;
  const workflow = normalizeApprovalWorkflow(config.approvalWorkflow);
  if (workflow.publicSelfServiceEnabled !== true) {
    res.status(403).json({ success: false, code: 'FORBIDDEN', error: 'Layanan mandiri publik tidak tersedia.' });
    return null;
  }
  const bookingId = String(req.body?.bookingId || '').trim();
  const confirmationCode = String(req.body?.confirmationCode || '').trim();
  if (!bookingId || !confirmationCode) {
    res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: 'ID reservasi dan kode konfirmasi wajib diisi.' });
    return null;
  }
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking || String((booking as any).confirmationCode || '').trim() !== confirmationCode) {
    addLog('PUBLIC_SELF_SERVICE_DENIED', 'Public', `Self-service lookup failed for booking ${bookingId.slice(0, 80)}`, '', 'failed', {
      targetType: 'booking',
      targetId: bookingId.slice(0, 80),
      outcome: 'failed'
    });
    res.status(404).json({ success: false, code: 'NOT_FOUND', error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' });
    return null;
  }
  return { booking, config, workflow };
}

function getPublicSystemConfig() {
  const config = getSystemConfig() as any;
  const safe: any = {};
  for (const key of Object.keys(config || {})) {
    if (
      key === 'googleSheetId' ||
      key === 'googleSheetWebhookUrl' ||
      key === 'emailTemplates' ||
      key === 'notificationSettings' ||
      key === 'automationSettings'
    ) continue;
    if (key === 'approvalWorkflow' && config.approvalWorkflow && typeof config.approvalWorkflow === 'object') {
      safe.approvalWorkflow = {
        publicSelfServiceEnabled: config.approvalWorkflow.publicSelfServiceEnabled === true,
        publicCancelEnabled: config.approvalWorkflow.publicCancelEnabled !== false,
        publicRescheduleEnabled: config.approvalWorkflow.publicRescheduleEnabled !== false
      };
      continue;
    }
    if (key === 'calendarSettings' && config.calendarSettings && typeof config.calendarSettings === 'object') {
      const cal = { ...config.calendarSettings };
      delete cal.calendarId;
      safe.calendarSettings = cal;
      continue;
    }
    if (key === 'securitySettings') {
      safe.securitySettings = { consentVersion: String(config?.securitySettings?.consentVersion || 'v1') };
      continue;
    }
    if (key === 'specialEventDays') {
      const events = Array.isArray(config.specialEventDays) ? config.specialEventDays : [];
      safe.specialEventDays = events
        .filter((ev: any) => ev && ev.isPublished !== false)
        .map((ev: any) => {
          const safeEv: any = { id: ev.id, date: ev.date, title: ev.title, purposeId: ev.purposeId };
          if (ev.description) safeEv.description = ev.description;
          if (ev.startTime) safeEv.startTime = ev.startTime;
          if (ev.endTime) safeEv.endTime = ev.endTime;
          if (ev.slotIntervalMinutes) safeEv.slotIntervalMinutes = ev.slotIntervalMinutes;
          if (ev.maxVisitorsPerSlot) safeEv.maxVisitorsPerSlot = ev.maxVisitorsPerSlot;
          if (ev.maxVisitorsTotal) safeEv.maxVisitorsTotal = ev.maxVisitorsTotal;
          return safeEv;
        });
      continue;
    }
    safe[key] = config[key];
  }
  return safe;
}

export function registerPublicRoutes(app: Express) {
  app.use(attachRequestContext);
  app.get('/api/health', (_req, res) => {
    const mode = isGasBackendEnabled() ? 'webhook' : 'api';
    res.json({ success: true, mode, uptime: process.uptime() });
  });

  app.get('/api/config', async (req, res) => {
    if (!enforceRateLimit(req, res, 'public-config', 120, 60_000)) return;
    if (isGasBackendEnabled()) {
      try {
        const data = await callGasGet();
        if (!data?.success || !data?.config) {
          return res.status(502).json({ success: false, code: 'UPSTREAM_ERROR', error: data?.error || 'Konfigurasi publik tidak tersedia.' });
        }
        return res.json({ success: true, config: data.config });
      } catch (error: any) {
        return res.status(error?.status || 503).json({ success: false, code: error?.code || 'SERVICE_UNAVAILABLE', error: error?.message || 'Layanan webhook sedang tidak dapat dihubungi.' });
      }
    }
    res.json({ success: true, config: getPublicSystemConfig() });
  });

  app.get('/api/public/bookings', async (req, res) => {
    if (!enforceRateLimit(req, res, 'public-feed', 60, 60_000)) return;
    if (isGasBackendEnabled()) {
      try {
        const data = await callGasGet();
        if (!data?.success) {
          return res.status(502).json({ success: false, code: 'UPSTREAM_ERROR', error: data?.error || 'Data publik tidak tersedia.' });
        }
        return res.json({
          success: true,
          bookings: [],
          availability: data?.availability && typeof data.availability === 'object' ? data.availability : {}
        });
      } catch (error: any) {
        return res.status(error?.status || 503).json({ success: false, code: error?.code || 'SERVICE_UNAVAILABLE', error: error?.message || 'Layanan webhook sedang tidak dapat dihubungi.' });
      }
    }
    res.json({ success: true, bookings: bookings.map(sanitizeBooking) });
  });

  app.get('/api/slots', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-slots', 120, 60_000)) return;
    const { date } = req.query;
    if (!date || typeof date !== 'string' || !isValidDateString(date)) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        error: 'Parameter date (YYYY-MM-DD) wajib diisi.'
      });
    }
    const config = getSystemConfig();
    res.json({
      success: true,
      date,
      capacity: getDailyCapacity(date, config, bookings),
      slots: generateTimeSlots(date, config, bookings)
    });
  });

  app.get('/api/calendar-summary', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-calendar', 60, 60_000)) return;
    const now = new Date();
    const rawYear = Number(req.query.year) || now.getFullYear();
    const rawMonth = Number(req.query.month) || now.getMonth() + 1;
    const year = Math.min(2100, Math.max(2000, Math.floor(rawYear)));
    const month = Math.min(12, Math.max(1, Math.floor(rawMonth)));
    const daysInMonth = new Date(year, month, 0).getDate();
    const summary: Record<string, DailyCapacity> = {};
    const config = getSystemConfig();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      summary[dateStr] = getDailyCapacity(dateStr, config, bookings);
    }

    res.json({ success: true, year, month, days: summary });
  });

  app.post('/api/bookings', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-create-ip', 30, 15 * 60_000)) return;

    const email = String(req.body?.email || '').trim().toLowerCase();
    const emailLimit = consumeRateLimit(`public-create-email:${email || clientIp(req)}`, 5, 60 * 60_000);
    if (!emailLimit.ok) {
      res.setHeader('Retry-After', String(emailLimit.retryAfter));
      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        error: 'Terlalu banyak pengiriman untuk email ini. Silakan coba lagi nanti.',
        retryAfter: emailLimit.retryAfter
      });
    }
    const globalLimit = consumeRateLimit('public-create-global', 300, 60 * 60_000);
    if (!globalLimit.ok) {
      res.setHeader('Retry-After', String(globalLimit.retryAfter));
      return res.status(429).json({
        success: false,
        code: 'RATE_LIMITED',
        error: 'Layanan reservasi sedang padat. Silakan coba lagi nanti.',
        retryAfter: globalLimit.retryAfter
      });
    }

    const dryRun = req.body?.dryRun === true || req.body?.dryRun === 'true';
    if (!dryRun && !checkIdempotency('create', req, res)) return;

    const result = validateNewBooking(req.body, { actor: 'public' });
    if (!result.ok || !result.booking) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: result.error || 'Reservasi tidak valid.' });
    }
    if (dryRun) {
      return res.json({ success: true, dryRun: true, valid: true, booking: result.booking, message: 'Dry run OK. Booking not created.' });
    }

    const newBooking = result.booking;
    if (bookings.length >= 20000) {
      return res.status(503).json({ success: false, error: 'Kapasitas penyimpanan reservasi sementara penuh. Silakan hubungi admin.' });
    }
    bookings.unshift(newBooking);
    addLog(
      'BOOKING_CREATE',
      'Public',
      `New booking from ${newBooking.visitorName} for ${newBooking.visitDate} (${newBooking.status})`,
      newBooking.id,
      'success',
      {
        targetType: 'booking',
        targetId: newBooking.id,
        outcome: 'success',
        previousValue: JSON.stringify({ status: '' }),
        newValue: JSON.stringify({ status: newBooking.status || 'pending', how: 'public_submit', source: 'public_api' })
      }
    );

    const body = {
      success: true,
      booking: newBooking,
      message: newBooking.status === 'approved'
        ? 'Kunjungan Anda otomatis terkonfirmasi!'
        : 'Permohonan kunjungan Anda telah diterima dan sedang menunggu persetujuan admin.'
    };
    saveIdempotency(res, 201, body);
    res.status(201).json(body);
  });

  // Public self-service (no user account). Capability auth: bookingId + confirmationCode.
  app.post('/api/public/bookings/lookup', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-manage', 60, 15 * 60_000)) return;
    const found = getPublicManageableBooking(req, res);
    if (!found) return;
    const { booking, workflow } = found;
    const canCancel = workflow.publicCancelEnabled === true &&
      ((booking.status === 'pending') || (booking.status === 'approved' && workflow.allowCancelApproved !== false));
    const canReschedule = workflow.publicRescheduleEnabled === true &&
      (booking.status === 'pending' || booking.status === 'approved');
    res.json({ success: true, booking: sanitizePublicManagedBooking(booking), permissions: { canCancel, canReschedule } });
  });

  app.post('/api/public/bookings/cancel', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-manage', 30, 15 * 60_000)) return;
    const dryRun = req.body?.dryRun === true || req.body?.dryRun === 'true';
    if (!dryRun && !checkIdempotency('cancel', req, res)) return;
    const found = getPublicManageableBooking(req, res);
    if (!found) return;
    const { booking, workflow } = found;
    if (workflow.publicCancelEnabled !== true) {
      return res.status(403).json({ success: false, code: 'FORBIDDEN', error: 'Pembatalan publik tidak diaktifkan.' });
    }
    if (booking.status === 'cancelled') {
      const body = { success: true, booking: sanitizePublicManagedBooking(booking), message: 'Reservasi sudah dibatalkan.' };
      if (!dryRun) saveIdempotency(res, 200, body);
      return res.json(body);
    }
    if (!(booking.status === 'pending' || (booking.status === 'approved' && workflow.allowCancelApproved !== false))) {
      return res.status(400).json({ success: false, code: 'INVALID_STATE', error: 'Reservasi ini tidak dapat dibatalkan melalui layanan mandiri.' });
    }
    const reason = String(req.body?.reason || '').trim();
    if (workflow.requireCancelReason === true && !reason) {
      return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: 'Alasan pembatalan wajib diisi.' });
    }
    if (dryRun) {
      return res.json({ success: true, dryRun: true, valid: true, booking: sanitizePublicManagedBooking(booking), action: 'cancel', message: 'Dry run OK. Booking not cancelled.' });
    }
    const prev = booking.status;
    booking.status = 'cancelled';
    if (reason) (booking as any).adminNotes = reason;
    addLog('STATUS_CHANGE', 'Public', `Booking ${booking.id} cancelled by visitor self-service`, booking.id, 'success', {
      targetType: 'booking',
      targetId: booking.id,
      outcome: 'success',
      previousValue: JSON.stringify({ status: prev }),
      newValue: JSON.stringify({ status: 'cancelled', previousStatus: prev, how: 'public_submit', source: 'public_api', reason })
    });
    const body = { success: true, booking: sanitizePublicManagedBooking(booking), message: 'Reservasi berhasil dibatalkan.' };
    saveIdempotency(res, 200, body);
    res.json(body);
  });

  app.post('/api/public/bookings/reschedule', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-manage', 30, 15 * 60_000)) return;
    const dryRun = req.body?.dryRun === true || req.body?.dryRun === 'true';
    if (!dryRun && !checkIdempotency('reschedule', req, res)) return;
    const found = getPublicManageableBooking(req, res);
    if (!found) return;
    const { booking, workflow, config } = found;
    if (workflow.publicRescheduleEnabled !== true) {
      return res.status(403).json({ success: false, code: 'FORBIDDEN', error: 'Perubahan jadwal publik tidak diaktifkan.' });
    }
    if (!(booking.status === 'pending' || booking.status === 'approved')) {
      return res.status(400).json({ success: false, code: 'INVALID_STATE', error: 'Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.' });
    }
    const visitDate = String(req.body?.visitDate || '').trim();
    const timeSlotStart = String(req.body?.timeSlotStart || '').trim();
    if (!isValidDateString(visitDate)) return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: 'Tanggal kunjungan tidak valid.' });
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(timeSlotStart)) return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', error: 'Slot waktu kunjungan tidak valid.' });

    const others = bookings.filter((b) => b.id !== booking.id);
    const slots = generateTimeSlots(visitDate, config as any, others as any);
    const selected = slots.find((s: any) => s.start === timeSlotStart);
    if (!selected || !selected.isAvailable) {
      return res.status(400).json({ success: false, code: 'SLOT_UNAVAILABLE', error: (selected as any)?.reason || 'Slot waktu yang dipilih tidak tersedia.' });
    }
    const maxPerSlot = Number((config as any).maxVisitorsPerSlot) || 10;
    const maxPerDay = Number((config as any).maxVisitorsPerDay) || 25;
    const visitorCount = Number(booking.visitorCount) || 1;
    const slotUsed = Number((selected as any).currentBookedVisitors) || 0;
    const dayUsed = others.filter((b: any) => b.visitDate === visitDate && (b.status === 'approved' || b.status === 'pending')).reduce((sum: number, b: any) => sum + (Number(b.visitorCount) || 0), 0);
    if (slotUsed + visitorCount > maxPerSlot) return res.status(400).json({ success: false, code: 'CAPACITY_EXCEEDED', error: `Sisa kapasitas slot ini hanya ${Math.max(0, maxPerSlot - slotUsed)} orang.` });
    if (dayUsed + visitorCount > maxPerDay) return res.status(400).json({ success: false, code: 'CAPACITY_EXCEEDED', error: `Sisa kapasitas hari ini hanya ${Math.max(0, maxPerDay - dayUsed)} orang.` });
    if (dryRun) {
      return res.json({ success: true, dryRun: true, valid: true, booking: sanitizePublicManagedBooking(booking), action: 'reschedule', visitDate, timeSlotStart: selected.start, timeSlotEnd: selected.end, message: 'Dry run OK. Booking not rescheduled.' });
    }

    const prevDate = booking.visitDate;
    const prevStart = booking.timeSlotStart;
    booking.visitDate = visitDate;
    booking.timeSlotStart = selected.start;
    booking.timeSlotEnd = selected.end;
    addLog('BOOKING_RESCHEDULE', 'Public', `Booking ${booking.id} rescheduled by visitor self-service (${prevDate} ${prevStart} -> ${visitDate} ${selected.start})`, booking.id, 'success', {
      targetType: 'booking',
      targetId: booking.id,
      outcome: 'success',
      previousValue: JSON.stringify({ visitDate: prevDate, timeSlotStart: prevStart, status: booking.status }),
      newValue: JSON.stringify({ visitDate, timeSlotStart: selected.start, status: booking.status, how: 'public_submit', source: 'public_api' })
    });
    const body = { success: true, booking: sanitizePublicManagedBooking(booking), message: 'Jadwal reservasi berhasil diperbarui.' };
    saveIdempotency(res, 200, body);
    res.json(body);
  });
}
