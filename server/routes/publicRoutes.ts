import type { Express } from 'express';
import type { DailyCapacity } from '@/src/types/booking.js';
import { generateTimeSlots, getDailyCapacity } from '@/src/data/mockDatabase.js';
import { addLog, bookings, getSystemConfig, sanitizeBooking } from '@/server/state.js';
import { validateNewBooking } from '@/server/validation.js';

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

  app.get('/api/config', (_req, res) => {
    res.json({ success: true, config: getPublicSystemConfig() });
  });

  app.get('/api/public/bookings', (_req, res) => {
    res.json({ success: true, bookings: bookings.map(sanitizeBooking) });
  });

  app.get('/api/slots', (req, res) => {
    const { date } = req.query;
    if (!date || typeof date !== 'string') {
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
    const year = Number(req.query.year) || new Date().getFullYear();
    const month = Number(req.query.month) || new Date().getMonth() + 1;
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
}
