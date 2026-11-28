import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKING_STATUSES,
  DEFAULT_CONFIG,
  DEFAULT_TIME_SLOT_BLOCKERS,
  DEFAULT_VISIT_PURPOSES,
  generateTimeSlots,
  getAdminRecipientEmails,
  getDailyCapacity,
  isAdminEventEnabled,
  isVisitorEventEnabled,
  normalizeAutomationSettings,
  normalizeCalendarEventSettings,
  normalizeNotificationSettings,
  normalizeOperatingDays,
  normalizeOperationPolicies,
  normalizePublicContent,
  normalizeSecuritySettings,
  normalizeTimeSlotBlockers,
  normalizeVisitPurposes,
  shouldSendThankYou
} from '../src/data/mockDatabase';
import { DEFAULT_EMAIL_TEMPLATES } from '../src/data/emailTemplates';
import { normalizeBooking } from '../src/utils/bookingTransforms';
import { todayString } from '../src/utils/date';
import { translations } from '../src/i18n/translations';

/**
 * Smoke tests for the data-layer split.
 *
 * These assert the public barrel still exposes the same behaviour after
 * `mockDatabase.ts` was divided into focused modules.
 */

const FUTURE_DATE = '2099-01-05';

test('default config still exposes every email template', () => {
  assert.deepEqual(DEFAULT_CONFIG.emailTemplates, DEFAULT_EMAIL_TEMPLATES);
  assert.deepEqual(
    Object.keys(DEFAULT_CONFIG.emailTemplates!).sort(),
    ['approvalNotification', 'cancellation', 'pendingRegistration', 'rejectionNotification', 'scheduleChange', 'thankYouNote', 'visitReminder']
  );
  for (const template of Object.values(DEFAULT_CONFIG.emailTemplates!)) {
    assert.ok(template.subject.length > 0);
    assert.ok(template.body.length > 0);
  }
  assert.equal(DEFAULT_CONFIG.completionMode, 'automatic');
  assert.equal(DEFAULT_CONFIG.maxBookingAdvanceDays, 90);
  assert.equal(DEFAULT_CONFIG.timeSlotBlockers!.length, 1);
  assert.equal(DEFAULT_CONFIG.visitPurposes!.length, DEFAULT_VISIT_PURPOSES.length);
});

test('booking status helpers keep legacy behaviour', () => {
  assert.deepEqual(BOOKING_STATUSES, ['pending', 'approved', 'declined', 'completed', 'cancelled', 'no_show']);
});

test('normalizeVisitPurposes dedupes ids and falls back to defaults', () => {
  const normalized = normalizeVisitPurposes([
    { id: 'donation', label: 'Donasi' },
    { id: 'donation', label: 'Donasi Duplikat' },
    { label: 'Kunjungan Baru' }
  ]);
  assert.deepEqual(normalized.map((p) => p.id), ['donation', 'donation-2', 'kunjungan-baru']);

  const fallback = normalizeVisitPurposes([]);
  assert.deepEqual(fallback, DEFAULT_VISIT_PURPOSES);
  assert.notEqual(fallback[0], DEFAULT_VISIT_PURPOSES[0], 'defaults must be cloned, not shared');
});

test('normalizeTimeSlotBlockers respects explicit empty arrays and legacy break fields', () => {
  assert.deepEqual(normalizeTimeSlotBlockers([], '11:00', '13:00'), []);

  const legacy = normalizeTimeSlotBlockers(undefined, '12:00', '14:00');
  assert.equal(legacy.length, 1);
  assert.equal(legacy[0].startTime, '12:00');
  assert.equal(legacy[0].endTime, '14:00');

  // An explicit array is respected even when it only contains invalid rows.
  const invalid = normalizeTimeSlotBlockers([{ startTime: '14:00', endTime: '12:00' }]);
  assert.deepEqual(invalid, []);
});

test('normalizeOperationPolicies keeps strict defaults and coerces strings', () => {
  const defaults = normalizeOperationPolicies(undefined);
  assert.equal(defaults.blockedSlotOverride.enabled, false);
  assert.equal(defaults.leadTimeOverride.allowAdmin, false);

  const parsed = normalizeOperationPolicies({
    blockedSlotOverride: { enabled: 'true', allow: 'both', enforceSlotCapacity: 'true' },
    slotCapacityOverride: { allowAdmin: 'true' }
  });
  assert.equal(parsed.blockedSlotOverride.enabled, true);
  assert.equal(parsed.blockedSlotOverride.allow, 'both');
  assert.equal(parsed.blockedSlotOverride.enforceSlotCapacity, true);
  assert.equal(parsed.slotCapacityOverride.allowAdmin, true);
});

test('normalizeOperatingDays accepts numeric strings and dedupes', () => {
  assert.deepEqual(normalizeOperatingDays(['3', 1, 3, '2', 9, -1]), [1, 2, 3]);
  assert.deepEqual(normalizeOperatingDays(undefined), DEFAULT_CONFIG.operatingDays);
});

test('generateTimeSlots blocks configured break windows', () => {
  const now = new Date(2099, 0, 1, 8, 0, 0);
  const slots = generateTimeSlots(FUTURE_DATE, DEFAULT_CONFIG, [], now);
  const at = (start: string) => slots.find((slot) => slot.start === start);

  assert.ok(slots.length > 0);
  assert.equal(at('09:00')?.isAvailable, true);
  assert.equal(at('10:00')?.isAvailable, true);
  assert.equal(at('11:00')?.isAvailable, false);
  assert.equal(at('11:00')?.reason, 'Istirahat & Makan Siang Balita');
  assert.equal(at('12:00')?.isAvailable, false);
  assert.equal(at('13:00')?.isAvailable, true);
});

test('generateTimeSlots reflects remaining slot capacity', () => {
  const now = new Date(2099, 0, 1, 8, 0, 0);
  const bookingBase = {
    id: 'b1',
    createdAt: new Date(2099, 0, 1).toISOString(),
    visitorName: 'Tester',
    email: 'tester@example.com',
    whatsapp: '081234567890',
    visitDate: FUTURE_DATE,
    timeSlotStart: '09:00',
    timeSlotEnd: '10:00',
    visitorCount: 7,
    purpose: 'other',
    status: 'approved' as const
  };

  const slots = generateTimeSlots(FUTURE_DATE, DEFAULT_CONFIG, [{ ...bookingBase, id: 'b1' } as any], now);
  const nine = slots.find((slot) => slot.start === '09:00')!;
  assert.equal(nine.currentBookedVisitors, 7);
  assert.equal(nine.remainingCapacity, 3);
  assert.equal(nine.isAvailable, true);

  const full = generateTimeSlots(FUTURE_DATE, DEFAULT_CONFIG, [{ ...bookingBase, id: 'b2', visitorCount: 10 } as any], now)
    .find((slot) => slot.start === '09:00')!;
  assert.equal(full.remainingCapacity, 0);
  assert.equal(full.isAvailable, false);
  assert.equal(full.reason, 'Slot Penuh');
});

test('generateTimeSlots rejects slots inside the lead-time window', () => {
  const now = new Date(2099, 0, 5, 8, 0, 0); // 1 hour before 09:00, lead time is 12h
  const nine = generateTimeSlots(FUTURE_DATE, DEFAULT_CONFIG, [], now)
    .find((slot) => slot.start === '09:00')!;
  assert.equal(nine.isAvailable, false);
  assert.equal(nine.reason, 'Minimal 12 jam sebelumnya');
});

test('getDailyCapacity reports availability status', () => {
  const now = new Date(2099, 0, 1, 8, 0, 0);
  const empty = getDailyCapacity(FUTURE_DATE, DEFAULT_CONFIG, []);
  assert.equal(empty.status, 'available');

  const full = getDailyCapacity(FUTURE_DATE, DEFAULT_CONFIG, [
    {
      visitDate: FUTURE_DATE,
      visitorCount: DEFAULT_CONFIG.maxVisitorsPerDay,
      status: 'approved'
    } as any
  ]);
  assert.equal(full.status, 'full');
  assert.equal(full.totalVisitors, DEFAULT_CONFIG.maxVisitorsPerDay);
  assert.ok(now.getTime() < new Date(2099, 0, 2).getTime());
});

test('getDailyCapacity reports historical performance for past dates', () => {
  const empty = getDailyCapacity('2000-01-05', DEFAULT_CONFIG, []);
  assert.equal(empty.status, 'past');
  assert.equal(empty.totalVisitors, 0);
  assert.equal(empty.totalBookings, 0);

  const historical = getDailyCapacity('2000-01-05', DEFAULT_CONFIG, [
    { visitDate: '2000-01-05', visitorCount: 40, status: 'completed' },
    { visitDate: '2000-01-05', visitorCount: 20, status: 'approved' },
    { visitDate: '2000-01-05', visitorCount: 5, status: 'pending' },
    { visitDate: '2000-01-05', visitorCount: 10, status: 'declined' },
    { visitDate: '2000-01-05', visitorCount: 10, status: 'cancelled' }
  ] as any);

  assert.equal(historical.status, 'past');
  assert.equal(historical.totalVisitors, 60);
  assert.equal(historical.totalBookings, 2);
});

test('generateTimeSlots counts completed bookings on today for slot occupancy', () => {
  const today = todayString();
  const now = new Date();
  now.setHours(7, 0, 0, 0);
  const slots = generateTimeSlots(today, DEFAULT_CONFIG, [
    { visitDate: today, timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 4, status: 'completed' },
    { visitDate: today, timeSlotStart: '09:00', timeSlotEnd: '10:00', visitorCount: 3, status: 'approved' }
  ] as any, now);
  const nine = slots.find((slot) => slot.start === '09:00')!;
  assert.equal(nine.currentBookedVisitors, 7);
  assert.equal(nine.remainingCapacity, 3);
});

test('id and en dictionaries expose the same namespaces and keys', () => {
  assert.deepEqual(Object.keys(translations.id).sort(), Object.keys(translations.en).sort());
  for (const namespace of Object.keys(translations.id) as Array<keyof typeof translations.id>) {
    assert.deepEqual(
      Object.keys(translations.id[namespace]).sort(),
      Object.keys(translations.en[namespace]).sort(),
      `namespace "${namespace}" must have matching keys`
    );
  }
  assert.equal(translations.id.wizard.dayShort.length, 7);
  assert.equal(translations.en.wizard.monthShort.length, 12);
});

test('new config settings normalize with backward-compatible defaults', () => {
  const notif = normalizeNotificationSettings(undefined, { emailNotificationVisitor: false, emailNotificationAdmin: true } as any);
  assert.equal(notif.visitorEnabled, false);
  assert.equal(notif.adminEnabled, true);
  assert.equal(notif.visitorEvents.approval, true);
  assert.equal(notif.adminEvents.dailyDigest, false);
  assert.deepEqual(notif.adminRecipients, []);

  const digest = normalizeNotificationSettings({ adminEvents: { dailyDigest: true } }, {} as any);
  assert.equal(digest.adminEvents.dailyDigest, true);
  assert.equal(digest.adminEvents.newBooking, true);

  const cal = normalizeCalendarEventSettings({ enabled: 'false', reminderMinutes: 999999 }, { location: 'Loc A' } as any);
  assert.equal(cal.enabled, false);
  assert.equal(cal.location, 'Loc A');
  assert.equal(cal.reminderMinutes, 10080);

  const pub = normalizePublicContent({ maintenanceBannerEnabled: true, maintenanceBannerMessage: 'Hi' });
  assert.equal(pub.maintenanceBannerEnabled, true);
  assert.equal(pub.maintenanceBannerMessage, 'Hi');
  assert.equal(pub.faqText, '');
  assert.equal(pub.heroTitle, '');
  assert.equal(pub.whatsappShareTemplate, '');
  const pubCustom = normalizePublicContent({
    heroTitle: '  Hero  ',
    heroSubtitle: 'Sub',
    whatsappShareTemplate: 'Halo {{bookingId}}'
  });
  assert.equal(pubCustom.heroTitle, 'Hero');
  assert.equal(pubCustom.heroSubtitle, 'Sub');
  assert.equal(pubCustom.whatsappShareTemplate, 'Halo {{bookingId}}');

  const auto = normalizeAutomationSettings({ thankYouDisabledStatuses: ['no_show', 'bogus', 'cancelled'] }, { thankYouDelayHours: 3, reminderLeadHours: 0 } as any);
  assert.equal(auto.autoCompleteGraceHours, 3);
  assert.equal(auto.reminderEnabled, false);
  assert.deepEqual(auto.thankYouDisabledStatuses, ['no_show', 'cancelled']);

  const sec = normalizeSecuritySettings({ sessionTimeoutHours: 999, consentVersion: '  v2  ' });
  assert.equal(sec.sessionTimeoutHours, 168);
  assert.equal(sec.consentVersion, 'v2');
  assert.equal(sec.auditRetentionDays, 0);
  assert.equal(normalizeSecuritySettings({ auditRetentionDays: 99999 }).auditRetentionDays, 3650);
  assert.equal(normalizeSecuritySettings({ auditRetentionDays: -5 }).auditRetentionDays, 0);
});

test('notification/automation helpers respect toggles and recipients', () => {
  const config = {
    ...DEFAULT_CONFIG,
    contactEmail: 'primary@example.com',
    notificationSettings: {
      visitorEnabled: false,
      adminEnabled: true,
      visitorEvents: { pendingRegistration: true, approval: true, scheduleChange: true, rejection: true, reminder: true, thankYou: true },
      adminEvents: { newBooking: true, pendingSla: false },
      adminRecipients: ['extra@example.com', 'primary@example.com', 'bad-email']
    },
    automationSettings: {
      autoCompleteGraceHours: 2,
      reminderEnabled: true,
      thankYouEnabled: true,
      thankYouDisabledStatuses: ['no_show']
    }
  } as any;

  assert.equal(isVisitorEventEnabled(config, 'approval'), false);
  assert.equal(isAdminEventEnabled(config, 'newBooking'), true);
  assert.equal(isAdminEventEnabled(config, 'pendingSla'), false);
  assert.deepEqual(getAdminRecipientEmails(config), ['primary@example.com', 'extra@example.com']);
  assert.equal(shouldSendThankYou(config, 'completed'), true);
  assert.equal(shouldSendThankYou(config, 'no_show'), false);
});

test('calendar settings normalize calendarId and booking normalization preserves calendar sync fields', () => {
  const cal = normalizeCalendarEventSettings({
    enabled: true,
    calendarId: '  team@group.calendar.google.com  ',
    reminderMinutes: 15
  });
  assert.equal(cal.calendarId, 'team@group.calendar.google.com');
  assert.equal(cal.reminderMinutes, 15);

  const booking = normalizeBooking({
    id: 'RANS-202611-001',
    calendarEventId: 'evt_123',
    calendarSyncedAt: '2026-11-21T10:00:00.000Z',
    calendarId: 'team@group.calendar.google.com'
  });
  assert.equal(booking.calendarEventId, 'evt_123');
  assert.equal(booking.calendarSyncedAt, '2026-11-21T10:00:00.000Z');
  assert.equal(booking.calendarId, 'team@group.calendar.google.com');
});
