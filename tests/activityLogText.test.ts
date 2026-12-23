import test from 'node:test';
import assert from 'node:assert/strict';

import { actionLabel, buildStatusHistoryFromLogs, formatLogDetails, formatLogEntryText, statusLabel } from '@/src/components/admin/logs/activityLogUtils.ts';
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

test('formatLogDetails translates known legacy Indonesian lifecycle details in English only', () => {
  const registration = 'Registrasi Masuk untuk Pangeran Jayakarta <gerryleonugroho@gmail.com> (booking RANS-202612-488-268, kunjungan 2027-01-05) — Subjek: [RAnS] Registrasi Pangeran Jayakarta Diterima';
  assert.equal(
    formatLogDetails(registration, 'en'),
    'Registration received for Pangeran Jayakarta <gerryleonugroho@gmail.com> (booking RANS-202612-488-268, visit 2027-01-05) — Subject: [RAnS] Registrasi Pangeran Jayakarta Diterima'
  );
  assert.equal(formatLogDetails(registration, 'id'), registration);

  const approval = 'Jadwal Disetujui untuk Rachmat Subakti <gerryleonugroho@gmail.com> (booking RANS-202612-901-699, kunjungan 2026-12-25) — Subjek: [RAnS] Kunjungan Rachmat Subakti Telah DISETUJUI';
  assert.equal(
    formatLogDetails(approval, 'en'),
    'Schedule approved for Rachmat Subakti <gerryleonugroho@gmail.com> (booking RANS-202612-901-699, visit 2026-12-25) — Subject: [RAnS] Kunjungan Rachmat Subakti Telah DISETUJUI'
  );
});

test('formatLogDetails translates known legacy reasons and leaves unknown details unchanged', () => {
  assert.equal(formatLogDetails('Batal Jadwal untuk A <a@example.com> (booking B-1, kunjungan 2026-12-25) — Gagal kirim: timeout', 'en'), 'Schedule cancelled for A <a@example.com> (booking B-1, visit 2026-12-25) — Send failed: timeout');
  assert.equal(formatLogDetails('Notifikasi event dinonaktifkan', 'en'), 'Event notification disabled');
  assert.equal(formatLogDetails('Email penerima tidak valid/kosong', 'en'), 'Invalid/empty recipient email');
  assert.equal(formatLogDetails('Dilewati oleh admin (skip notification)', 'en'), 'Skipped by admin (skip notification)');
  assert.equal(formatLogDetails('Unknown detail text', 'en'), 'Unknown detail text');
  assert.equal(formatLogDetails('', 'en'), '');
});

test('buildStatusHistoryFromLogs returns created and status-change rows sorted oldest first', () => {
  const logs: ActivityLogEntry[] = [
    {
      id: 'log-2',
      timestamp: '2026-12-23T06:26:00.000Z',
      action: 'STATUS_CHANGE',
      actor: 'Admin',
      bookingId: 'BK-1',
      targetType: 'booking',
      targetId: 'BK-1',
      previousValue: JSON.stringify({ status: 'pending' }),
      newValue: JSON.stringify({ status: 'approved', previousStatus: 'pending', how: 'manual', source: 'admin_dashboard' }),
      details: 'Booking BK-1 -> approved (manual, admin_dashboard)'
    },
    {
      id: 'log-1',
      timestamp: '2026-12-23T06:00:00.000Z',
      action: 'BOOKING_CREATE',
      actor: 'Public',
      bookingId: 'BK-1',
      newValue: JSON.stringify({ status: 'pending', how: 'public_submit', source: 'public_form' }),
      details: 'Booking submitted'
    },
    {
      id: 'log-3',
      timestamp: '2026-12-23T06:30:00.000Z',
      action: 'EMAIL_APPROVAL',
      actor: 'Admin',
      bookingId: 'BK-1',
      details: 'Jadwal Disetujui untuk A'
    },
    {
      id: 'log-4',
      timestamp: '2026-12-23T06:30:00.000Z',
      action: 'STATUS_CHANGE',
      actor: 'Admin',
      bookingId: 'BK-2',
      newValue: JSON.stringify({ status: 'cancelled' }),
      details: 'other booking'
    }
  ];
  const history = buildStatusHistoryFromLogs('BK-1', logs);
  assert.deepEqual(history.map((r) => [r.action, r.status, r.previousStatus, r.how, r.source]), [
    ['BOOKING_CREATE', 'pending', '', 'public_submit', 'public_form'],
    ['STATUS_CHANGE', 'approved', 'pending', 'manual', 'admin_dashboard']
  ]);
});
