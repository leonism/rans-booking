import type { Express } from 'express';
import type { BookingStatus } from '../../src/types/booking.js';
import {
  BOOKING_STATUSES,
  canTransitionBookingStatus,
  generateTimeSlots,
  isActiveBookingStatus,
  normalizeOperationPolicies
} from '../../src/data/mockDatabase.js';
import { isBookingDueForAutoCompletion } from '../../src/utils/bookingCompletion.js';
import { requireAuth, requireOwner } from '../auth.js';
import { addLog, bookings, getSystemConfig } from '../state.js';
import { validateNewBooking } from '../validation.js';

export function registerAdminBookingRoutes(app: Express) {
  app.get('/api/bookings', requireAuth, (req, res) => {
    const systemConfig = getSystemConfig() as any;
    if (systemConfig.completionMode === 'automatic') {
      const now = new Date();
      const delay = systemConfig?.automationSettings?.autoCompleteGraceHours ?? systemConfig.thankYouDelayHours ?? 0;
      for (const booking of bookings) {
        if (booking.status !== 'approved') continue;
        if (!isBookingDueForAutoCompletion(booking, Number(delay) || 0, now)) continue;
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

  app.post('/api/admin/bookings', requireOwner, (req, res) => {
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

  app.patch('/api/bookings/:id/status', requireOwner, (req, res) => {
    const { id } = req.params;
    const { status, adminNotes } = req.body || {};

    if (!BOOKING_STATUSES.includes(status as BookingStatus)) {
      return res.status(400).json({ success: false, error: 'Status booking tidak valid.' });
    }

    const booking = bookings.find(b => b.id === id);
    if (!booking) {
      return res.status(404).json({ success: false, error: 'Booking tidak ditemukan' });
    }

    const transition = canTransitionBookingStatus({
      config: getSystemConfig(),
      currentStatus: booking.status,
      nextStatus: status as BookingStatus,
      adminNotes
    });
    if (!transition.ok) {
      return res.status(400).json({ success: false, error: transition.error });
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

  app.patch('/api/bookings/:id/schedule', requireOwner, (req, res) => {
    const systemConfig = getSystemConfig();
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
}
