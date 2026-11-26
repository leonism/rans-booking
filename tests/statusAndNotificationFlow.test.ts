import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_CONFIG } from '../src/data/defaultConfig';
import {
  canTransitionBookingStatus,
  normalizeApprovalWorkflow,
  resolveInitialBookingStatus
} from '../src/data/approvalWorkflow';
import {
  getDefaultAutomationSettings,
  normalizeAutomationSettings,
  shouldSendThankYou
} from '../src/data/automationSettings';
import {
  isAdminEventEnabled,
  isVisitorEventEnabled,
  normalizeNotificationSettings
} from '../src/data/notificationSettings';
import { isBookingDueForAutoCompletion } from '../src/utils/bookingCompletion';
import type { SystemConfig } from '../src/types/booking';

function makeConfig(overrides: Partial<SystemConfig> = {}): SystemConfig {
  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    // deep-ish fields commonly overridden in tests
    approvalWorkflow: normalizeApprovalWorkflow(overrides.approvalWorkflow ?? DEFAULT_CONFIG.approvalWorkflow),
    automationSettings: normalizeAutomationSettings(overrides.automationSettings ?? DEFAULT_CONFIG.automationSettings, { ...DEFAULT_CONFIG, ...overrides }),
    notificationSettings: normalizeNotificationSettings(overrides.notificationSettings ?? DEFAULT_CONFIG.notificationSettings, { ...DEFAULT_CONFIG, ...overrides } as SystemConfig)
  } as SystemConfig;
}

test('resolveInitialBookingStatus respects manual and auto-confirm mode', () => {
  const manual = makeConfig({ approvalMode: 'manual' });
  assert.equal(
    resolveInitialBookingStatus(manual, { purpose: 'silaturahmi', visitorCount: 2, visitDate: '2099-01-05' }),
    'pending'
  );

  const auto = makeConfig({ approvalMode: 'auto_confirm' });
  assert.equal(
    resolveInitialBookingStatus(auto, { purpose: 'silaturahmi', visitorCount: 2, visitDate: '2099-01-05' }),
    'approved'
  );
});

test('resolveInitialBookingStatus honors auto-approve conditions over manual base mode', () => {
  const config = makeConfig({
    approvalMode: 'manual',
    approvalWorkflow: normalizeApprovalWorkflow({
      autoApproveConditions: {
        enabled: true,
        maxVisitorCount: 5,
        allowedPurposeIds: ['silaturahmi'],
        allowedDays: [1] // Monday
      }
    })
  });

  assert.equal(
    resolveInitialBookingStatus(config, { purpose: 'silaturahmi', visitorCount: 3, visitDate: '2099-01-05' }), // 2099-01-05 is a Monday
    'approved'
  );
  assert.equal(
    resolveInitialBookingStatus(config, { purpose: 'silaturahmi', visitorCount: 8, visitDate: '2099-01-05' }),
    'pending'
  );
});

test('canTransitionBookingStatus enforces reason and cancel-approved policy', () => {
  const config = makeConfig({
    approvalWorkflow: normalizeApprovalWorkflow({
      requireDeclineReason: true,
      requireCancelReason: true,
      allowCancelApproved: false
    })
  });

  assert.deepEqual(
    canTransitionBookingStatus({ config, currentStatus: 'pending', nextStatus: 'declined', adminNotes: '' }),
    { ok: false, error: 'Catatan/alasan wajib diisi saat menolak reservasi.' }
  );
  assert.deepEqual(
    canTransitionBookingStatus({ config, currentStatus: 'pending', nextStatus: 'declined', adminNotes: 'Jadwal penuh' }),
    { ok: true }
  );
  assert.deepEqual(
    canTransitionBookingStatus({ config, currentStatus: 'approved', nextStatus: 'cancelled', adminNotes: 'Diminta pengunjung' }),
    { ok: false, error: 'Reservasi yang sudah disetujui tidak dapat dibatalkan berdasarkan kebijakan saat ini.' }
  );
  assert.deepEqual(
    canTransitionBookingStatus({ config, currentStatus: 'pending', nextStatus: 'cancelled', adminNotes: 'Diminta pengunjung' }),
    { ok: true }
  );
});

test('visitor notification gates follow master + per-event settings', () => {
  const config = makeConfig({
    notificationSettings: normalizeNotificationSettings({
      visitorEnabled: true,
      visitorEvents: {
        pendingRegistration: true,
        approval: true,
        scheduleChange: true,
        rejection: true,
        reminder: false,
        thankYou: true
      }
    }, DEFAULT_CONFIG)
  });

  assert.equal(isVisitorEventEnabled(config, 'reminder'), false);
  assert.equal(isVisitorEventEnabled(config, 'approval'), true);

  const masterOff = makeConfig({
    notificationSettings: normalizeNotificationSettings({
      visitorEnabled: false,
      visitorEvents: { ...DEFAULT_CONFIG.notificationSettings!.visitorEvents, reminder: true }
    }, DEFAULT_CONFIG)
  });
  assert.equal(isVisitorEventEnabled(masterOff, 'reminder'), false);
});

test('admin notification gates follow master + per-event settings', () => {
  const config = makeConfig({
    notificationSettings: normalizeNotificationSettings({
      adminEnabled: true,
      adminEvents: { newBooking: true, pendingSla: false, dailyDigest: true }
    }, DEFAULT_CONFIG)
  });
  assert.equal(isAdminEventEnabled(config, 'newBooking'), true);
  assert.equal(isAdminEventEnabled(config, 'pendingSla'), false);

  const masterOff = makeConfig({
    notificationSettings: normalizeNotificationSettings({
      adminEnabled: false,
      adminEvents: { newBooking: true, pendingSla: true, dailyDigest: true }
    }, DEFAULT_CONFIG)
  });
  assert.equal(isAdminEventEnabled(masterOff, 'newBooking'), false);
});

test('shouldSendThankYou respects enabled flag and disabled statuses', () => {
  const enabled = makeConfig({
    automationSettings: normalizeAutomationSettings({
      ...getDefaultAutomationSettings(DEFAULT_CONFIG),
      thankYouEnabled: true,
      thankYouDisabledStatuses: ['declined', 'cancelled', 'no_show']
    }, DEFAULT_CONFIG)
  });
  assert.equal(shouldSendThankYou(enabled, 'completed'), true);
  assert.equal(shouldSendThankYou(enabled, 'cancelled'), false);

  const disabled = makeConfig({
    automationSettings: normalizeAutomationSettings({
      ...getDefaultAutomationSettings(DEFAULT_CONFIG),
      thankYouEnabled: false
    }, DEFAULT_CONFIG)
  });
  assert.equal(shouldSendThankYou(disabled, 'completed'), false);
});

test('automationSettings preserves quarter-hour grace period (15 minutes)', () => {
  const normalized = normalizeAutomationSettings({
    ...getDefaultAutomationSettings(DEFAULT_CONFIG),
    autoCompleteGraceHours: 0.25
  }, DEFAULT_CONFIG);

  assert.equal(normalized.autoCompleteGraceHours, 0.25);

  const config = makeConfig({ automationSettings: normalized, thankYouDelayHours: 0.25 });
  assert.equal(config.automationSettings!.autoCompleteGraceHours, 0.25);
});

test('isBookingDueForAutoCompletion only completes approved bookings after grace period', () => {
  const booking = {
    status: 'approved' as const,
    visitDate: '2099-01-05',
    timeSlotEnd: '10:00'
  };

  // 10:14 local time equivalent check by constructing Date in local timezone via string parsing in function;
  // use explicit dates around 10:00 end + 15 min grace.
  const beforeGrace = new Date(2099, 0, 5, 10, 14, 59);
  const atGrace = new Date(2099, 0, 5, 10, 15, 0);

  assert.equal(isBookingDueForAutoCompletion(booking, 0.25, beforeGrace), false);
  assert.equal(isBookingDueForAutoCompletion(booking, 0.25, atGrace), true);
  assert.equal(isBookingDueForAutoCompletion({ ...booking, status: 'pending' }, 0.25, atGrace), false);
  assert.equal(isBookingDueForAutoCompletion({ ...booking, status: 'completed' }, 0.25, atGrace), false);
});

test('reminder/thank-you settings interact as gate conditions (decision-level)', () => {
  // Decision-level: reminder can be disabled by event gate even if lead hours are configured.
  const reminderGateOff = makeConfig({
    reminderLeadHours: 24,
    notificationSettings: normalizeNotificationSettings({
      visitorEnabled: true,
      visitorEvents: { ...DEFAULT_CONFIG.notificationSettings!.visitorEvents, reminder: false }
    }, DEFAULT_CONFIG),
    automationSettings: normalizeAutomationSettings({ ...getDefaultAutomationSettings(DEFAULT_CONFIG), reminderEnabled: true }, { ...DEFAULT_CONFIG, reminderLeadHours: 24 })
  });
  assert.equal(reminderGateOff.reminderLeadHours, 24);
  assert.equal(reminderGateOff.automationSettings!.reminderEnabled, true);
  assert.equal(isVisitorEventEnabled(reminderGateOff, 'reminder'), false);

  // Thank-you can be disabled by automation setting even when event is enabled.
  const thankYouOff = makeConfig({
    notificationSettings: normalizeNotificationSettings({
      visitorEnabled: true,
      visitorEvents: { ...DEFAULT_CONFIG.notificationSettings!.visitorEvents, thankYou: true }
    }, DEFAULT_CONFIG),
    automationSettings: normalizeAutomationSettings({ ...getDefaultAutomationSettings(DEFAULT_CONFIG), thankYouEnabled: false }, DEFAULT_CONFIG)
  });
  assert.equal(isVisitorEventEnabled(thankYouOff, 'thankYou'), true);
  assert.equal(shouldSendThankYou(thankYouOff, 'completed'), false);
});
