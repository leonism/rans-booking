import type { Express } from 'express';
import type { DailyCapacity } from '@/src/types/booking.js';
import { generateTimeSlots, getDailyCapacity } from '@/src/data/mockDatabase.js';
import { addLog, bookings, getSystemConfig, sanitizeBooking } from '@/server/state.js';
import { validateNewBooking } from '@/server/validation.js';
import { clientIp, consumeRateLimit, enforceRateLimit } from '@/server/rateLimit.js';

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
  app.get('/api/health', (_req, res) => {
    res.json({ success: true, mode: 'api', uptime: process.uptime() });
  });

  app.get('/api/config', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-config', 120, 60_000)) return;
    res.json({ success: true, config: getPublicSystemConfig() });
  });

  app.get('/api/public/bookings', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-feed', 60, 60_000)) return;
    res.json({ success: true, bookings: bookings.map(sanitizeBooking) });
  });

  app.get('/api/slots', (req, res) => {
    if (!enforceRateLimit(req, res, 'public-slots', 120, 60_000)) return;
    const { date } = req.query;
    if (!date || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ success: false, error: 'Parameter date (YYYY-MM-DD) wajib diisi.' });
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
      return res.status(429).json({ success: false, error: 'Terlalu banyak pengiriman untuk email ini. Silakan coba lagi nanti.' });
    }
    const globalLimit = consumeRateLimit('public-create-global', 300, 60 * 60_000);
    if (!globalLimit.ok) {
      res.setHeader('Retry-After', String(globalLimit.retryAfter));
      return res.status(429).json({ success: false, error: 'Layanan reservasi sedang padat. Silakan coba lagi nanti.' });
    }

    const result = validateNewBooking(req.body, { actor: 'public' });
    if (!result.ok || !result.booking) {
      return res.status(400).json({ success: false, error: result.error || 'Reservasi tidak valid.' });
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
        newValue: JSON.stringify({ status: newBooking.status || 'pending', how: 'public_submit', source: 'public_form' })
      }
    );

    res.status(201).json({
      success: true,
      booking: newBooking,
      message: newBooking.status === 'approved'
        ? 'Kunjungan Anda otomatis terkonfirmasi!'
        : 'Permohonan kunjungan Anda telah diterima dan sedang menunggu persetujuan admin.'
    });
  });
}
