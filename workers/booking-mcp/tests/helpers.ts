import http from 'node:http';
import type { AddressInfo } from 'node:net';

type Json = Record<string, any>;

export interface BackendState {
  url: string;
  config: Json;
  bookings: Map<string, Json>;
  calls: Record<string, number>;
  requestIds: string[];
  requestHeaderIds: string[];
  requestIdActions: Array<{ action: string; requestId: string }>;
  createCalls: number;
  slotCapacity: number;
  createDelayMs: number;
  failCreateOnce: string | null;
  reset(): void;
  close(): Promise<void>;
}

function json(res: http.ServerResponse, body: unknown, status = 200) {
  const text = JSON.stringify(body);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(text);
}

function publicBooking(booking: Json): Json {
  return {
    id: booking.id,
    createdAt: booking.createdAt,
    visitorName: booking.visitorName,
    email: booking.email,
    whatsapp: booking.whatsapp,
    organization: booking.organization || '',
    visitDate: booking.visitDate,
    timeSlotStart: booking.timeSlotStart,
    timeSlotEnd: booking.timeSlotEnd,
    visitorCount: booking.visitorCount,
    purpose: booking.purpose,
    donationNotes: booking.donationNotes || '',
    status: booking.status,
    adminNotes: booking.adminNotes || '',
    confirmationCode: booking.confirmationCode,
    reminderSent: false,
    thankYouSent: false
  };
}

function activeForSlot(state: BackendState, date: string, start: string): number {
  let total = 0;
  for (const booking of state.bookings.values()) {
    if (
      booking.visitDate === date &&
      booking.timeSlotStart === start &&
      booking.status !== 'cancelled'
    ) {
      total += Number(booking.visitorCount) || 0;
    }
  }
  return total;
}

function slotFor(state: BackendState, date: string, start: string) {
  const endHour = String(Number(start.slice(0, 2)) + 1).padStart(2, '0');
  const end = `${endHour}:${start.slice(3)}`;
  const used = activeForSlot(state, date, start);
  const remaining = Math.max(0, state.slotCapacity - used);
  const isAvailable = date !== '2099-12-31' && remaining > 0;
  return {
    start,
    end,
    isAvailable,
    currentBookedVisitors: used,
    remainingCapacity: remaining,
    ...(isAvailable ? {} : { reason: date === '2099-12-31' ? 'Tanggal diblokir.' : 'Slot penuh.' })
  };
}

export async function startBackend(): Promise<BackendState> {
  const state = {
    url: '',
    config: {
      siteName: 'RAnS Booking',
      maxVisitorsPerSlot: 10,
      maxVisitorsPerDay: 25,
      googleSheetId: 'sheet-secret-id',
      googleSheetWebhookUrl: 'https://script.google.com/secret/exec',
      emailTemplates: { confirmation: 'secret template' },
      notificationSettings: { adminEmail: 'admin@example.com' },
      automationSettings: { enabled: true },
      calendarSettings: { calendarId: 'calendar-secret', timezone: 'Asia/Jakarta' },
      securitySettings: { consentVersion: 'v1', turnstileSecret: 'secret' },
      approvalWorkflow: {
        publicSelfServiceEnabled: true,
        publicCancelEnabled: true,
        publicRescheduleEnabled: true,
        allowCancelApproved: true,
        requireCancelReason: false
      },
      visitPurposes: [{ id: 'donation', label: 'Donasi' }],
      specialEventDays: [
        { id: 'ev1', date: '2099-01-01', title: 'Event', purposeId: 'donation', isPublished: true, maxVisitorsTotal: 50 },
        { id: 'ev2', date: '2099-01-02', title: 'Draft', purposeId: 'donation', isPublished: false }
      ]
    } as Json,
    bookings: new Map<string, Json>(),
    calls: {} as Record<string, number>,
    requestIds: [] as string[],
    requestHeaderIds: [] as string[],
    requestIdActions: [] as Array<{ action: string; requestId: string }>,
    createCalls: 0,
    slotCapacity: 10,
    createDelayMs: 0,
    failCreateOnce: null as string | null,
    reset() {
      state.bookings.clear();
      state.calls = {};
      state.requestIds = [];
      state.requestHeaderIds = [];
      state.requestIdActions = [];
      state.createCalls = 0;
      state.slotCapacity = 10;
      state.createDelayMs = 0;
      state.failCreateOnce = null;
      state.config = {
        ...state.config,
        approvalWorkflow: {
          publicSelfServiceEnabled: true,
          publicCancelEnabled: true,
          publicRescheduleEnabled: true,
          allowCancelApproved: true,
          requireCancelReason: false
        }
      };
    },
    close: async () => {}
  } as BackendState;

  let seq = 0;
  let idemSeq = 0;
  const backendIdem = new Map<string, Json>();

  function bump(action: string) {
    state.calls[action] = (state.calls[action] || 0) + 1;
  }

  async function handlePost(payload: Json) {
    const action = String(payload.action || '');
    bump(action);

    if (action === 'get_auth_me') {
      const token = String(payload.token || '');
      if (token === 'valid-admin-token') return { success: true, user: { id: 'admin-1', email: 'admin@example.com', roleId: 'role_super_admin', permissions: ['*'] } };
      return { success: false, code: 'AUTH_REQUIRED', error: 'Sesi admin tidak valid atau kedaluwarsa.' };
    }

    if (action === 'get_slots') {
      const date = String(payload.date || '');
      const slots = ['10:00', '11:00', '13:00'].map((start) => slotFor(state, date, start));
      return {
        success: true,
        date,
        capacity: { maxVisitorsPerSlot: state.slotCapacity },
        slots
      };
    }

    if (action === 'create_booking') {
      state.createCalls += 1;
      if (state.createDelayMs > 0) await new Promise((resolve) => setTimeout(resolve, state.createDelayMs));
      const input = payload.booking || {};
      if (payload.dryRun === true) {
        return {
          success: true,
          dryRun: true,
          valid: true,
          booking: {
            ...input,
            id: '',
            status: 'pending'
          },
          message: 'Dry run OK. Booking not created.'
        };
      }
      if (state.failCreateOnce) {
        const msg = state.failCreateOnce;
        state.failCreateOnce = null;
        return { success: false, error: msg };
      }
      const idempotencyKey = String(payload.idempotencyKey || '');
      const idemKey = idempotencyKey ? `${idempotencyKey}` : '';
      if (idemKey && backendIdem.has(idemKey)) return backendIdem.get(idemKey);
      const used = activeForSlot(state, String(input.visitDate), String(input.timeSlotStart));
      if (used + Number(input.visitorCount || 1) > state.slotCapacity) {
        return { success: false, error: 'Sisa kapasitas slot ini hanya 0 orang.' };
      }
      seq += 1;
      idemSeq += 1;
      const booking = {
        ...input,
        id: `RANS-${seq}`,
        confirmationCode: `CF-${String(idemSeq).padStart(6, '0')}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
        adminNotes: ''
      };
      state.bookings.set(booking.id, booking);
      const response = {
        success: true,
        booking: publicBooking(booking),
        message: 'Permohonan kunjungan Anda telah diterima dan sedang menunggu persetujuan admin.',
        sideEffects: { committed: true, notification: { visitor: 'failed', admin: 'ok' }, calendar: 'skipped' },
        warnings: ['NOTIFICATION_FAILED']
      };
      if (idemKey) backendIdem.set(idemKey, response);
      return response;
    }

    if (action === 'lookup_public_booking') {
      const booking = state.bookings.get(String(payload.bookingId || ''));
      if (!booking || booking.confirmationCode !== payload.confirmationCode) {
        return { success: false, error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' };
      }
      return {
        success: true,
        booking: publicBooking(booking),
        permissions: {
          canCancel: booking.status === 'pending',
          canReschedule: booking.status === 'pending'
        }
      };
    }

    if (action === 'public_cancel_booking') {
      const booking = state.bookings.get(String(payload.bookingId || ''));
      if (!booking || booking.confirmationCode !== payload.confirmationCode) {
        return { success: false, error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' };
      }
      if (payload.dryRun === true) {
        return {
          success: true,
          dryRun: true,
          valid: true,
          booking: publicBooking(booking),
          action: 'cancel',
          message: 'Dry run OK. Booking not cancelled.'
        };
      }
      if (booking.status === 'cancelled') {
        return { success: true, booking: publicBooking(booking), message: 'Reservasi sudah dibatalkan.' };
      }
      if (booking.status !== 'pending' && booking.status !== 'approved') {
        return { success: false, error: 'Reservasi ini tidak dapat dibatalkan melalui layanan mandiri.' };
      }
      booking.status = 'cancelled';
      booking.adminNotes = payload.reason || booking.adminNotes || '';
      return {
        success: true,
        booking: publicBooking(booking),
        message: 'Reservasi berhasil dibatalkan.',
        sideEffects: { committed: true, notification: 'ok', calendar: 'skipped' }
      };
    }

    if (action === 'public_reschedule_booking') {
      const booking = state.bookings.get(String(payload.bookingId || ''));
      if (!booking || booking.confirmationCode !== payload.confirmationCode) {
        return { success: false, error: 'Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.' };
      }
      if (booking.status !== 'pending' && booking.status !== 'approved') {
        return { success: false, error: 'Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.' };
      }
      const visitDate = String(payload.visitDate || '');
      const next = slotFor(state, visitDate, String(payload.timeSlotStart || ''));
      if (!next.isAvailable) {
        return { success: false, error: next.reason || 'Slot waktu yang dipilih tidak tersedia.' };
      }
      booking.visitDate = visitDate;
      booking.timeSlotStart = next.start;
      booking.timeSlotEnd = next.end;
      return {
        success: true,
        booking: publicBooking(booking),
        message: 'Jadwal reservasi berhasil diperbarui.',
        sideEffects: { committed: true, notification: 'ok', calendar: 'skipped' }
      };
    }

    return { success: false, error: `Unknown action: ${action}` };
  }

  const server = http.createServer((req, res) => {
    void (async () => {
      try {
        if (req.method === 'GET') {
          if (String(req.url || '').split('?')[0].endsWith('/public/bookings')) {
            bump('public_feed');
            const bookings = Array.from(state.bookings.values()).map((booking) => ({
              visitDate: booking.visitDate,
              timeSlotStart: booking.timeSlotStart,
              timeSlotEnd: booking.timeSlotEnd,
              visitorCount: booking.visitorCount,
              status: booking.status
            }));
            json(res, { success: true, bookings, availability: {} });
            return;
          }
          bump('get_config');
          json(res, { success: true, config: state.config });
          return;
        }
        const requestHeaderId = String(req.headers['x-request-id'] || '');
        if (requestHeaderId) state.requestHeaderIds.push(requestHeaderId);
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(Buffer.from(chunk));
        const text = Buffer.concat(chunks).toString('utf8');
        let payload: Json;
        try {
          payload = JSON.parse(text);
        } catch {
          json(res, { success: false, error: 'Format JSON payload tidak valid' });
          return;
        }
        if (String(payload.webhookSecret || '') !== 'test-webhook-secret') {
          json(res, { success: false, code: 'WEBHOOK_AUTH_INVALID', error: 'Permintaan webhook tidak diizinkan.' });
          return;
        }
        const action = String(payload.action || '');
        if (typeof payload.requestId === 'string') {
          state.requestIds.push(payload.requestId);
          state.requestIdActions.push({ action, requestId: payload.requestId });
        }
        if (payload.action === 'get_booking_config') {
          bump('get_config');
          json(res, { success: true, config: state.config });
          return;
        }
        const result = await handlePost(payload);
        json(res, result);
      } catch (error) {
        json(res, { success: false, error: error instanceof Error ? error.message : 'backend error' }, 500);
      }
    })();
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as AddressInfo;
  state.url = `http://127.0.0.1:${address.port}/exec`;
  state.close = () =>
    new Promise<void>((resolve) => {
      server.close(() => resolve());
    });
  return state;
}

export function executionContext() {
  return {
    waitUntil() {},
    passThroughOnException() {}
  } as unknown as ExecutionContext;
}

let envCounter = 0;

export function makeEnv(webhookUrl: string, overrides: Record<string, string> = {}) {
  envCounter += 1;
  return {
    RANS_BOOKING_WEBHOOK_URL: `${webhookUrl}?case=${envCounter}`,
    RANS_BOOKING_WEBHOOK_SECRET: 'test-webhook-secret',
    MCP_CONFIRMATION_SECRET: 'test-confirmation-secret',
    ...overrides
  };
}

export function makeBookingInput(overrides: Json = {}): Json {
  return {
    visitorName: 'Agent User',
    whatsapp: '081234567890',
    email: `agent${Math.random().toString(36).slice(2, 8)}@example.com`,
    organization: 'AI Org',
    visitorCount: 1,
    visitDate: '2099-01-05',
    timeSlotStart: '10:00',
    timeSlotEnd: '11:00',
    purpose: 'donation',
    donationNotes: 'Test note',
    ...overrides
  };
}
