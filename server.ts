import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_CONFIG, INITIAL_BOOKINGS, generateTimeSlots, getDailyCapacity } from './src/data/mockDatabase.js';
import { Booking, SystemConfig, DailyCapacity } from './src/types/booking.js';
import { generateAppsScriptCode } from './src/utils/appsScriptTemplate.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json());

// In-memory persistent database state for the server session
let systemConfig: SystemConfig = { ...DEFAULT_CONFIG };
let bookings: Booking[] = [...INITIAL_BOOKINGS];

// Activity log for auditing
interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  bookingId?: string;
  actor: string;
  details: string;
}

const activityLogs: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: new Date().toISOString(),
    action: 'INIT',
    actor: 'System',
    details: 'Rumah Anak Surga booking system initialized.'
  }
];

// Helper to log actions
function addLog(action: string, actor: string, details: string, bookingId?: string) {
  activityLogs.unshift({
    id: 'log-' + Date.now(),
    timestamp: new Date().toISOString(),
    action,
    actor,
    details,
    bookingId
  });
}

// ================= API ENDPOINTS ================= //

// 1. Get system configuration
app.get('/api/config', (_req, res) => {
  res.json({ success: true, config: systemConfig });
});

// 2. Update system configuration (Admin only) & sync to Google Sheets
app.put('/api/config', async (req, res) => {
  const newConfig = req.body;
  if (!newConfig) {
    return res.status(400).json({ success: false, error: 'Config payload required' });
  }
  systemConfig = { ...systemConfig, ...newConfig };
  addLog('CONFIG_UPDATE', 'Admin', `Updated system configuration, slot: ${systemConfig.slotIntervalMinutes}m, mode: ${systemConfig.approvalMode}`);

  let sheetSyncStatus = { attempted: false, success: false, message: '' };

  // Sync to Google Sheet Webhook if URL exists
  if (systemConfig.googleSheetWebhookUrl) {
    sheetSyncStatus.attempted = true;
    try {
      const sheetRes = await fetch(systemConfig.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'save_config',
          config: systemConfig
        })
      });
      const sheetData: any = await sheetRes.json().catch(() => ({}));
      sheetSyncStatus.success = true;
      sheetSyncStatus.message = sheetData.message || 'Tersimpan ke Google Sheets tab Settings';
      addLog('SHEET_CONFIG_SYNC', 'System', 'Configuration synchronized to Google Sheets tab Settings');
    } catch (err: any) {
      sheetSyncStatus.success = false;
      sheetSyncStatus.message = 'Gagal sync ke Google Sheets: ' + err.message;
      console.error('Config sheet sync error:', err);
    }
  }

  res.json({
    success: true,
    config: systemConfig,
    sheetSync: sheetSyncStatus
  });
});

// 2b. Explicit sync configuration to/from Google Sheets
app.post('/api/config/sync-sheet', async (req, res) => {
  const { direction } = req.body; // 'push' or 'pull'
  const webhookUrl = req.body.webhookUrl || systemConfig.googleSheetWebhookUrl;

  if (!webhookUrl) {
    return res.status(400).json({
      success: false,
      error: 'URL Webhook Google Apps Script belum dikonfigurasi.'
    });
  }

  try {
    if (direction === 'pull') {
      const response = await fetch(`${webhookUrl}?action=get_config`, {
        method: 'GET',
        redirect: 'follow'
      });
      const data: any = await response.json();
      if (data && data.config) {
        systemConfig = { ...systemConfig, ...data.config };
        addLog('SHEET_CONFIG_PULL', 'Admin', 'Configuration pulled from Google Sheets tab Settings');
        return res.json({ success: true, config: systemConfig, message: 'Berhasil menarik konfigurasi dari Google Sheets!' });
      }
      return res.status(500).json({ success: false, error: 'Google Sheet tidak mengembalikan data config' });
    } else {
      // Push config to Google Sheet
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'save_config',
          config: systemConfig
        })
      });
      const data: any = await response.json().catch(() => ({}));
      addLog('SHEET_CONFIG_PUSH', 'Admin', 'Configuration pushed to Google Sheets tab Settings');
      return res.json({
        success: true,
        message: data.message || 'Seluruh konfigurasi berhasil disimpan ke Google Sheets tab Settings!',
        response: data
      });
    }
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: 'Gagal sinkronisasi Google Sheets: ' + err.message
    });
  }
});

// 3. Get bookings with optional status or date filters
app.get('/api/bookings', (req, res) => {
  const { status, date } = req.query;
  let filtered = [...bookings];

  if (status && typeof status === 'string') {
    filtered = filtered.filter(b => b.status === status);
  }
  if (date && typeof date === 'string') {
    filtered = filtered.filter(b => b.visitDate === date);
  }

  // Sort by date and time
  filtered.sort((a, b) => (a.visitDate + a.timeSlotStart).localeCompare(b.visitDate + b.timeSlotStart));

  res.json({ success: true, bookings: filtered });
});

// 4. Get available time slots for a specific date
app.get('/api/slots', (req, res) => {
  const { date } = req.query;
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ success: false, error: 'Valid date query parameter required (YYYY-MM-DD)' });
  }

  const slots = generateTimeSlots(date, systemConfig, bookings);
  const capacity = getDailyCapacity(date, systemConfig, bookings);

  res.json({
    success: true,
    date,
    capacity,
    slots
  });
});

// 5. Create a new booking (Public Wizard)
app.post('/api/bookings', async (req, res) => {
  const data = req.body;
  
  if (!data.visitorName || !data.email || !data.whatsapp || !data.visitDate || !data.timeSlotStart) {
    return res.status(400).json({ success: false, error: 'Semua informasi wajib (nama, email, WhatsApp, tanggal, slot) harus diisi.' });
  }

  // Check if date is blocked or closed
  const targetDate = new Date(data.visitDate + 'T00:00:00');
  const dayOfWeek = targetDate.getDay();
  if (!systemConfig.operatingDays.includes(dayOfWeek)) {
    return res.status(400).json({ success: false, error: 'Panti asuhan tutup untuk kunjungan publik pada hari tersebut.' });
  }

  const isBlocked = systemConfig.blockedDates.some(b => b.date === data.visitDate);
  if (isBlocked) {
    return res.status(400).json({ success: false, error: 'Tanggal tersebut sedang ditutup untuk agenda internal anak-anak.' });
  }

  // Automatic confirmation code
  const codeSuffix = Math.floor(10000 + Math.random() * 90000);
  const confirmationCode = `KNF-${codeSuffix}`;
  const bookingId = `RANS-${new Date().toISOString().slice(0, 7).replace('-', '')}-${(bookings.length + 1).toString().padStart(3, '0')}`;

  const newBooking: Booking = {
    id: bookingId,
    createdAt: new Date().toISOString(),
    visitorName: data.visitorName.trim(),
    email: data.email.trim().toLowerCase(),
    whatsapp: data.whatsapp.trim(),
    organization: data.organization ? data.organization.trim() : undefined,
    visitDate: data.visitDate,
    timeSlotStart: data.timeSlotStart,
    timeSlotEnd: data.timeSlotEnd || '',
    visitorCount: Number(data.visitorCount) || 1,
    purpose: data.purpose || 'silaturahmi',
    donationNotes: data.donationNotes ? data.donationNotes.trim() : '',
    status: systemConfig.approvalMode === 'auto_confirm' ? 'approved' : 'pending',
    adminNotes: '',
    reminderSent: false,
    thankYouSent: false,
    confirmationCode
  };

  bookings.unshift(newBooking);
  addLog('BOOKING_CREATE', 'Public', `New booking registered by ${newBooking.visitorName} for ${newBooking.visitDate} (${newBooking.status})`, newBooking.id);

  // If webhook URL is configured, push async to Google Sheet
  if (systemConfig.googleSheetWebhookUrl) {
    try {
      fetch(systemConfig.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'create_booking',
          booking: newBooking
        })
      }).catch(err => console.error('Sheet webhook dispatch failed:', err));
    } catch (e) {
      console.error('Webhook error:', e);
    }
  }

  res.status(201).json({
    success: true,
    booking: newBooking,
    message: newBooking.status === 'approved' 
      ? 'Kunjungan Anda otomatis terkonfirmasi!' 
      : 'Permohonan kunjungan Anda telah diterima dan sedang menunggu persetujuan admin.'
  });
});

// 6. Update booking status (Admin: approve, decline, complete)
app.patch('/api/bookings/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body;

  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ success: false, error: 'Booking tidak ditemukan' });
  }

  booking.status = status;
  if (adminNotes !== undefined) {
    booking.adminNotes = adminNotes;
  }

  addLog('STATUS_CHANGE', 'Admin', `Booking ${id} status changed to ${status}${adminNotes ? ` (${adminNotes})` : ''}`, id);

  // Sync to Google Sheet Webhook if present
  if (systemConfig.googleSheetWebhookUrl) {
    try {
      fetch(systemConfig.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'update_status',
          bookingId: id,
          status,
          adminNotes
        })
      }).catch(err => console.error('Sheet webhook status update failed:', err));
    } catch (e) {
      console.error('Webhook error:', e);
    }
  }

  res.json({ success: true, booking });
});

// 7. Month calendar density summary
app.get('/api/calendar-summary', (req, res) => {
  const { year, month } = req.query; // year: e.g. 2026, month: 1-12
  const y = Number(year) || new Date().getFullYear();
  const m = Number(month) || (new Date().getMonth() + 1);

  const daysInMonth = new Date(y, m, 0).getDate();
  const summary: Record<string, DailyCapacity> = {};

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${y}-${m.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
    summary[dateStr] = getDailyCapacity(dateStr, systemConfig, bookings);
  }

  res.json({ success: true, year: y, month: m, days: summary });
});

// 8. Generate Apps Script source code on demand
app.get('/api/apps-script/code', (_req, res) => {
  const scriptCode = generateAppsScriptCode(systemConfig.googleSheetId, systemConfig.contactEmail);
  res.json({ success: true, code: scriptCode });
});

// 9. Test Google Sheet Webhook connectivity
app.post('/api/sheets/test-webhook', async (req, res) => {
  const { webhookUrl } = req.body;
  const targetUrl = webhookUrl || systemConfig.googleSheetWebhookUrl;

  if (!targetUrl) {
    return res.status(400).json({
      success: false,
      error: 'URL Webhook Google Apps Script belum dimasukkan.'
    });
  }

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      redirect: 'follow',
      body: JSON.stringify({
        action: 'ping_test',
        timestamp: new Date().toISOString(),
        message: 'Ping test from Rumah Anak Surga Applet'
      })
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    addLog('WEBHOOK_TEST', 'Admin', `Tested webhook: ${targetUrl.slice(0, 30)}... status: ${response.status}`);
    res.json({
      success: true,
      statusCode: response.status,
      response: data,
      message: 'Koneksi ke Google Apps Script berhasil diuji!'
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Gagal terhubung ke Google Apps Script: ' + err.message
    });
  }
});

// 10. Audit activity logs
app.get('/api/logs', (_req, res) => {
  res.json({ success: true, logs: activityLogs.slice(0, 50) });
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
    console.log(`Rumah Anak Surga server running on http://localhost:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer();
