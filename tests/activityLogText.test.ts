import test from 'node:test';
import assert from 'node:assert/strict';

import { actionLabel, formatLogEntryText, statusLabel } from '@/src/components/admin/logs/activityLogUtils.ts';
import type { ActivityLogEntry } from '@/src/types/booking.ts';

test('formatLogEntryText includes every populated field', () => {
  const log: ActivityLogEntry = {
    id: 'log-1',
    timestamp: '2026-12-04T10:30:00',
    action: 'STATUS_CHANGE',
    actor: 'Admin',
    actorDisplayName: 'Siti',
    actorEmail: 'siti@example.com',
    actorRole: 'Administrator',
    targetType: 'booking',
    targetId: 'BK-123',
    outcome: 'success',
    details: 'Status diubah',
    actorUserId: 'u-1',
    requestId: 'req-1',
    ipAddress: '10.0.0.1',
    userAgent: 'Chrome',
    previousValue: 'pending',
    newValue: 'approved'
  };

  assert.equal(
    formatLogEntryText(log),
    [
      'Waktu: 04/12/2026-10.30',
      'Aksi: Perubahan status',
      'Aktor: Siti <siti@example.com> (Administrator)',
      'Target: booking: BK-123',
      'Outcome: Sukses',
      'Detail: Status diubah',
      'Actor ID: u-1',
      'Request ID: req-1',
      'IP: 10.0.0.1',
      'User Agent: Chrome',
      'Previous: pending',
      'New: approved'
    ].join('\n')
  );
});

test('formatLogEntryText keeps core lines and omits empty fields', () => {
  const log: ActivityLogEntry = {
    id: 'log-2',
    timestamp: '2026-12-04T10:30:00',
    action: 'AUTH_LOGOUT',
    actor: 'System',
    details: ''
  };

  assert.equal(
    formatLogEntryText(log),
    ['Waktu: 04/12/2026-10.30', 'Aksi: Logout', 'Aktor: System', 'Detail: -'].join('\n')
  );
});

test('formatLogEntryText derives outcome from legacy status', () => {
  const log: ActivityLogEntry = {
    id: 'log-3',
    timestamp: '2026-12-04T10:30:00',
    action: 'EMAIL_REMINDER',
    actor: 'Automation',
    status: 'sent',
    details: 'Reminder terkirim'
  };

  assert.match(formatLogEntryText(log), /^Outcome: Sukses$/m);
});


test('formatLogEntryText and labels render in English when requested', () => {
  const log: ActivityLogEntry = {
    id: 'log-4',
    timestamp: '2026-12-04T10:30:00',
    action: 'BOOKING_CREATE',
    actor: 'Public',
    outcome: 'success',
    details: 'New booking',
  };

  assert.equal(actionLabel('BOOKING_CREATE', 'en'), 'Booking created');
  assert.equal(actionLabel('EMAIL_PENDING_REGISTRATION', 'en'), 'Registration email received');
  assert.equal(statusLabel('success', 'en'), 'Success');
  assert.match(formatLogEntryText(log, 'en'), /^Action: Booking created$/m);
  assert.match(formatLogEntryText(log, 'en'), /^Outcome: Success$/m);
});
