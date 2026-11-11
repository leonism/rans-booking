/**
 * Generates ready-to-deploy Google Apps Script Code.gs
 * with custom webhook endpoints, GmailApp email dispatches,
 * Google Calendar integration, and full Google Sheets database mapping
 * for Bookings, Settings (SystemConfig), and ActivityLogs.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = 'rans@rumahanaksurga.com'): string {
  return `/**
 * =========================================================================
 * RUMAH ANAK SURGA (SEMARANG) - GOOGLE APPS SCRIPT DATABASE & WORKSPACE HUB
 * =========================================================================
 * 
 * Instructions:
 * 1. Open Google Sheets (create a new sheet or use an existing one).
 * 2. In Google Sheets menu, click: Extensions -> Apps Script.
 * 3. Replace all code in 'Code.gs' with this entire code and save (Ctrl+S).
 * 4. Run the function 'initialSetup()' once to initialize sheets, headers, & default settings.
 * 5. Click 'Deploy' -> 'New deployment' -> Select type: 'Web app'.
 *    - Description: Rumah Anak Surga Booking & Config API
 *    - Execute as: Me (your Google account)
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste it into the Admin Settings of this app!
 */

var ADMIN_EMAIL = "${adminEmail || 'rans@rumahanaksurga.com'}";
var ORG_NAME = "Rumah Anak Surga Semarang";
var ORG_PHONE = "0812-2605-7151";
var ORG_ADDRESS = "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang 50115";
var SPREADSHEET_ID = "${sheetId || ''}";

var DEFAULT_CONFIG = {
  slotIntervalMinutes: 60,
  operatingHoursStart: "09:00",
  operatingHoursEnd: "16:30",
  breakStartTime: "11:30",
  breakEndTime: "13:00",
  operatingDays: [0, 2, 3, 4, 5, 6],
  approvalMode: "manual",
  maxVisitorsPerSlot: 10,
  maxVisitorsPerDay: 25,
  leadTimeHours: 12,
  organizationName: ORG_NAME,
  location: ORG_ADDRESS,
  contactPhone: ORG_PHONE,
  contactEmail: ADMIN_EMAIL,
  googleSheetId: SPREADSHEET_ID,
  emailNotificationAdmin: true,
  emailNotificationVisitor: true,
  reminderLeadHours: 24,
  thankYouDelayHours: 4,
  blockedDates: [
    {
      id: "block-1",
      date: "2026-11-20",
      reason: "Pemeriksaan Kesehatan Rutin Balita oleh Tim Medis Puskesmas Genuk"
    }
  ],
  emailTemplates: {
    pendingRegistration: {
      subject: "[Rumah Anak Surga] Registrasi Kunjungan Diterima - {{bookingId}} (Menunggu Konfirmasi)",
      description: "Notifikasi awal saat pengunjung mengisi formulir reservasi kunjungan.",
      body: "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;'><div style='text-align: center; padding-bottom: 16px; border-bottom: 2px solid #D81B60;'><h2 style='color: #C2185B; margin: 0;'>Rumah Anak Surga Semarang</h2><p style='color: #666; font-size: 13px; margin: 4px 0 0 0;'>Yayasan & Panti Asuhan Bayi & Balita Terlantar</p></div><div style='padding: 20px 0;'><p>Halo <strong>{{visitorName}}</strong>,</p><p>Terima kasih atas niat mulia dan kepedulian Anda untuk berkunjung ke Yayasan Rumah Anak Surga Semarang.</p><div style='background-color: #FFF0F5; border-left: 4px solid #D81B60; padding: 14px; margin: 16px 0; border-radius: 6px;'><p style='margin: 0 0 6px 0;'><strong>Kode Booking:</strong> {{bookingId}}</p><p style='margin: 0 0 6px 0;'><strong>Tanggal Kunjungan:</strong> {{visitDate}}</p><p style='margin: 0 0 6px 0;'><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</p><p style='margin: 0 0 6px 0;'><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</p><p style='margin: 0 0 6px 0;'><strong>Tujuan:</strong> {{purpose}}</p><p style='margin: 0;'><strong>Status:</strong> <span style='color: #D81B60; font-weight: bold;'>MENUNGGU KONFIRMASI PENGURUS</span></p></div><p style='font-size: 13px; color: #555;'>Tim pengurus sedang memverifikasi jadwal dan ketersediaan ruangan agar tidak berbenturan dengan waktu istirahat balita dan bayi di panti. Kami akan segera mengirimkan konfirmasi resmi setelah jadwal disetujui.</p><p style='font-size: 13px; color: #666; margin-top: 20px;'>Alamat Panti: {{orgAddress}}<br>WhatsApp Kunjungan: {{orgPhone}}</p></div></div>"
    },
    approvalNotification: {
      subject: "[Rumah Anak Surga] Kunjungan Anda Telah DISETUJUI & TERJADWAL - {{bookingId}}",
      description: "Konfirmasi resmi saat admin menyetujui jadwal permohonan kunjungan.",
      body: "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;'><div style='text-align: center; padding-bottom: 16px; border-bottom: 2px solid #2E7D32;'><h2 style='color: #2E7D32; margin: 0;'>Kunjungan Anda Telah Disetujui!</h2><p style='color: #666; font-size: 13px; margin: 4px 0 0 0;'>Yayasan Rumah Anak Surga Semarang</p></div><div style='padding: 20px 0;'><p>Halo <strong>{{visitorName}}</strong>,</p><p>Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong>RESMI DISETUJUI</strong>.</p><div style='background-color: #F1F8E9; border-left: 4px solid #4CAF50; padding: 14px; margin: 16px 0; border-radius: 6px;'><p style='margin: 0 0 6px 0;'><strong>Kode Booking:</strong> {{bookingId}}</p><p style='margin: 0 0 6px 0;'><strong>Tanggal Kunjungan:</strong> {{visitDate}}</p><p style='margin: 0 0 6px 0;'><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</p><p style='margin: 0 0 6px 0;'><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</p><p style='margin: 0;'><strong>Lokasi:</strong> {{orgAddress}}</p></div><p style='font-size: 13px; color: #555;'><strong>Panduan & Etika Kunjungan:</strong><br>• Mohon hadir 10 menit lebih awal sebelum sesi dimulai.<br>• Seluruh pengunjung wajib mencuci tangan/hand sanitizer dan dalam kondisi sehat.<br>• Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</p><p style='font-size: 13px; color: #666; margin-top: 20px;'>Sampai jumpa di Rumah Anak Surga!</p></div></div>"
    },
    thankYouNote: {
      subject: "[Rumah Anak Surga] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - {{bookingId}}",
      description: "Dikirim setelah kunjungan selesai dilaksanakan sebagai apresiasi dan doa.",
      body: "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;'><div style='text-align: center; padding-bottom: 16px; border-bottom: 2px solid #D81B60;'><h2 style='color: #C2185B; margin: 0;'>Rumah Anak Surga Semarang</h2><p style='color: #666; font-size: 13px; margin: 4px 0 0 0;'>Yayasan & Panti Asuhan Bayi & Balita Terlantar</p></div><div style='padding: 20px 0;'><h3 style='color: #2E7D32; margin-top: 0;'>Terima Kasih Atas Kunjungan & Silaturahmi Anda</h3><p>Halo <strong>{{visitorName}}</strong>,</p><p>Alhamdulillah, kami segenap pengasuh, pengurus, serta adik-adik bayi & balita di Rumah Anak Surga Semarang mengucapkan terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda pada tanggal <strong>{{visitDate}}</strong>.</p><p>Kehadiran, pelukan hangat, serta kepedulian yang Anda hadirkan membawa kebahagiaan dan keceriaan tak terhingga bagi anak-anak kami.</p><p>Semoga Allah SWT membalas segala ketulusan hati, waktu, serta donasi yang telah Anda berikan dengan limpahan kesehatan, keselamatan, dan keberkahan rizki untuk Anda sekeluarga.</p><div style='background-color: #F8F9FA; border-left: 4px solid #4CAF50; padding: 12px; margin: 16px 0; border-radius: 4px; font-size: 13px;'><strong>Kode Reservasi:</strong> {{bookingId}}<br><strong>Kontak Silaturahmi Lanjutan (WA):</strong> {{orgPhone}}</div><p style='font-size: 13px; color: #666;'>Pintu silaturahmi Rumah Anak Surga selalu terbuka menyambut kehadiran Anda kembali.</p></div></div>"
    }
  }
};

function getSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== "") {
    try {
      return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
    } catch (e) {
      Logger.log("Gagal openById: " + e.toString());
    }
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error("Spreadsheet tidak ditemukan. Jika script standalone, isi SPREADSHEET_ID.");
}

function testRun() {
  Logger.log("Memulai test run Rumah Anak Surga...");
  initialSetup();
  Logger.log("Test run BERHASIL!");
}

function initialSetup() {
  var ss = getSpreadsheet();
  
  // 1. Setup Bookings Sheet
  var bookingSheet = ss.getSheetByName("Bookings") || ss.insertSheet("Bookings");
  if (bookingSheet.getLastRow() === 0) {
    bookingSheet.appendRow([
      "Booking ID",
      "Timestamp",
      "Nama Pengunjung",
      "Email",
      "WhatsApp",
      "Organisasi / Komunitas",
      "Tanggal Kunjungan",
      "Jam Mulai",
      "Jam Selesai",
      "Jumlah Pengunjung",
      "Tujuan Kunjungan",
      "Catatan / Donasi",
      "Status",
      "Admin Notes",
      "Kode Konfirmasi",
      "Reminder Sent",
      "Thank You Sent"
    ]);
    bookingSheet.getRange(1, 1, 1, 17).setFontWeight("bold").setBackground("#FCE4EC");
    bookingSheet.setFrozenRows(1);
  }
  
  // 2. Setup Settings Sheet (Full SystemConfig mapping)
  var settingsSheet = ss.getSheetByName("Settings") || ss.insertSheet("Settings");
  if (settingsSheet.getLastRow() === 0) {
    settingsSheet.appendRow(["Key", "Value", "Description", "Last Updated"]);
    settingsSheet.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#FCE4EC");
    settingsSheet.setFrozenRows(1);
    saveConfigToSheet(settingsSheet, DEFAULT_CONFIG);
  }

  // 3. Setup Logs Sheet
  var logsSheet = ss.getSheetByName("ActivityLogs") || ss.insertSheet("ActivityLogs");
  if (logsSheet.getLastRow() === 0) {
    logsSheet.appendRow(["Log ID", "Timestamp", "Action", "Booking ID", "Actor", "Details"]);
    logsSheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#FCE4EC");
    logsSheet.setFrozenRows(1);
  }
  
  // Setup daily trigger for reminders
  try {
    setupDailyTrigger();
  } catch(e){}
  Logger.log("Rumah Anak Surga spreadsheet setup completed successfully!");
}

/**
 * Persists all configuration key-values into the 'Settings' sheet
 */
function saveConfigToSheet(settingsSheet, cfg) {
  if (!settingsSheet) return;
  if (!cfg) cfg = {};

  var descriptions = {
    slotIntervalMinutes: "Durasi interval setiap sesi kunjungan (menit: 30, 45, 60, 90)",
    operatingHoursStart: "Jam buka operasional kunjungan publik (HH:mm)",
    operatingHoursEnd: "Jam selesai operasional kunjungan publik (HH:mm)",
    breakStartTime: "Mulai waktu istirahat & makan balita (HH:mm)",
    breakEndTime: "Selesai waktu istirahat balita (HH:mm)",
    operatingDays: "Hari operasional buka (JSON Array: 0=Min, 1=Sen, ...)",
    approvalMode: "Alur persetujuan: manual atau auto_confirm",
    maxVisitorsPerSlot: "Kapasitas maksimum pengunjung per slot waktu",
    maxVisitorsPerDay: "Kapasitas maksimum total pengunjung per hari",
    leadTimeHours: "Batas minimum pemesanan sebelum jam kunjungan (jam)",
    organizationName: "Nama yayasan / panti asuhan",
    location: "Alamat lengkap panti asuhan",
    contactPhone: "Nomor WhatsApp resmi pengurus",
    contactEmail: "Email kontak pengurus",
    googleSheetWebhookUrl: "URL Webhook Google Apps Script",
    googleSheetId: "Google Spreadsheet ID",
    emailNotificationAdmin: "Kirim email notifikasi ke admin (true/false)",
    emailNotificationVisitor: "Kirim email notifikasi ke pengunjung (true/false)",
    reminderLeadHours: "Jam pengingat sebelum jadwal kunjungan",
    thankYouDelayHours: "Jam jeda kirim ucapan terima kasih",
    blockedDates: "Daftar tanggal ditutup / libur agenda internal (JSON)",
    emailTemplates: "Template email notifikasi otomatis (JSON: pending, approval, thank you)"
  };

  // Ensure header row exists
  if (settingsSheet.getLastRow() === 0) {
    settingsSheet.appendRow(["Key", "Value", "Description", "Last Updated"]);
    settingsSheet.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#FCE4EC");
    settingsSheet.setFrozenRows(1);
  }

  var data = settingsSheet.getDataRange().getValues();
  var keyRowMap = {};
  for (var i = 1; i < data.length; i++) {
    var k = String(data[i][0]).trim();
    if (k) {
      keyRowMap[k] = i + 1;
    }
  }

  var nowStr = new Date().toISOString();

  for (var key in cfg) {
    var rawVal = cfg[key];
    var valStr = "";
    if (typeof rawVal === "object" && rawVal !== null) {
      valStr = JSON.stringify(rawVal);
    } else {
      valStr = String(rawVal === undefined || rawVal === null ? "" : rawVal);
    }

    var desc = descriptions[key] || "Pengaturan sistem Rumah Anak Surga";

    if (keyRowMap[key]) {
      var rowNum = keyRowMap[key];
      settingsSheet.getRange(rowNum, 2).setValue(valStr);
      settingsSheet.getRange(rowNum, 3).setValue(desc);
      settingsSheet.getRange(rowNum, 4).setValue(nowStr);
    } else {
      settingsSheet.appendRow([key, valStr, desc, nowStr]);
      keyRowMap[key] = settingsSheet.getLastRow();
    }
  }
}

/**
 * Loads all configuration from the 'Settings' sheet, falling back to DEFAULT_CONFIG
 */
function loadConfigFromSheet(ss) {
  var config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  if (!ss) return config;

  var sheet = ss.getSheetByName("Settings");
  if (!sheet || sheet.getLastRow() <= 1) return config;

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var key = String(data[i][0]).trim();
    var val = data[i][1];
    if (!key) continue;

    try {
      if (key === "blockedDates" || key === "operatingDays" || key === "emailTemplates") {
        if (typeof val === "string" && val.trim() !== "") {
          config[key] = JSON.parse(val);
        } else if (typeof val === "object") {
          config[key] = val;
        }
      } else if (
        key === "slotIntervalMinutes" ||
        key === "maxVisitorsPerSlot" ||
        key === "maxVisitorsPerDay" ||
        key === "leadTimeHours" ||
        key === "reminderLeadHours" ||
        key === "thankYouDelayHours"
      ) {
        config[key] = Number(val) || config[key];
      } else if (key === "emailNotificationAdmin" || key === "emailNotificationVisitor") {
        config[key] = val === true || String(val).toLowerCase() === "true";
      } else {
        config[key] = String(val);
      }
    } catch (e) {
      Logger.log("Error parsing setting " + key + ": " + e.toString());
    }
  }

  return config;
}

/**
 * Handle incoming POST requests from the React Applet
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    var rawData = e.postData.contents;
    var payload = JSON.parse(rawData);
    var action = payload.action;
    var ss = getSpreadsheet();
    var bookingSheet = ss.getSheetByName("Bookings") || ss.insertSheet("Bookings");

    // 1. SAVE SYSTEM CONFIGURATION TO GOOGLE SHEETS
    if (action === "save_config" || action === "save_settings") {
      var cfg = payload.config || payload.settings || {};
      var settingsSheet = ss.getSheetByName("Settings") || ss.insertSheet("Settings");
      saveConfigToSheet(settingsSheet, cfg);
      var updated = loadConfigFromSheet(ss);

      try {
        var logsSheet = ss.getSheetByName("ActivityLogs") || ss.insertSheet("ActivityLogs");
        logsSheet.appendRow([
          "LOG-" + Date.now(),
          new Date().toISOString(),
          "CONFIG_UPDATE",
          "-",
          payload.actor || "Admin",
          "Konfigurasi sistem diperbarui dan disimpan ke Google Sheets tab 'Settings'"
        ]);
      } catch(e){}

      return createJsonResponse({
        success: true,
        message: "Seluruh konfigurasi sistem berhasil disimpan ke Google Sheets tab 'Settings'!",
        config: updated
      });
    }

    // 2. GET SYSTEM CONFIGURATION FROM GOOGLE SHEETS
    if (action === "get_config") {
      var currentConfig = loadConfigFromSheet(ss);
      return createJsonResponse({
        success: true,
        config: currentConfig
      });
    }

    // 3. CREATE BOOKING
    if (action === "create_booking") {
      var b = payload.booking;
      
      // Append row
      bookingSheet.appendRow([
        b.id,
        new Date().toISOString(),
        b.visitorName,
        b.email,
        b.whatsapp,
        b.organization || "-",
        b.visitDate,
        b.timeSlotStart,
        b.timeSlotEnd,
        b.visitorCount,
        b.purpose,
        b.donationNotes || "-",
        b.status,
        b.adminNotes || "",
        b.confirmationCode,
        false,
        false
      ]);
      
      // Send notification emails via GmailApp using custom templates from Settings
      sendVisitorBookingNotification(b);
      sendAdminBookingNotification(b);
      
      // If auto-approved, optionally create Calendar Event
      if (b.status === "approved") {
        createCalendarEvent(b);
      }
      
      return createJsonResponse({ success: true, message: "Booking saved to Google Sheets", id: b.id });
    }
    
    // 4. UPDATE BOOKING STATUS
    if (action === "update_status") {
      var targetId = payload.bookingId;
      var newStatus = payload.status;
      var adminNotes = payload.adminNotes || "";
      
      var data = bookingSheet.getDataRange().getValues();
      var found = false;
      var updatedBooking = null;
      
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] == targetId) {
          bookingSheet.getRange(i + 1, 13).setValue(newStatus); // Column M (Status)
          if (adminNotes) {
            bookingSheet.getRange(i + 1, 14).setValue(adminNotes); // Column N
          }
          found = true;
          updatedBooking = {
            id: data[i][0],
            visitorName: data[i][2],
            email: data[i][3],
            whatsapp: data[i][4],
            organization: data[i][5],
            visitDate: formatDateString(data[i][6]),
            timeSlotStart: formatTimeString(data[i][7]),
            timeSlotEnd: formatTimeString(data[i][8]),
            visitorCount: data[i][9],
            purpose: data[i][10],
            donationNotes: data[i][11],
            status: newStatus,
            adminNotes: adminNotes,
            confirmationCode: data[i][14]
          };
          break;
        }
      }
      
      if (found && updatedBooking) {
        if (newStatus === "approved") {
          sendApprovalEmail(updatedBooking);
          createCalendarEvent(updatedBooking);
        } else if (newStatus === "completed") {
          sendThankYouEmail(updatedBooking);
        } else if (newStatus === "declined") {
          sendDeclineEmail(updatedBooking, adminNotes);
        }
        return createJsonResponse({ success: true, message: "Status updated to " + newStatus });
      }
      return createJsonResponse({ success: false, error: "Booking ID not found" }, 404);
    }

    if (action === "ping_test") {
      return createJsonResponse({ success: true, message: "Google Apps Script webhook is active and connected!" });
    }
    
    return createJsonResponse({ success: false, error: "Unknown action: " + action }, 400);
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() }, 500);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Handle GET requests: Return slot bookings and system configuration
 */
function doGet(e) {
  try {
    var ss = getSpreadsheet();
    var paramAction = (e && e.parameter && e.parameter.action) ? e.parameter.action : "";
    var paramType = (e && e.parameter && e.parameter.type) ? e.parameter.type : "";

    // Explicit config request
    if (paramAction === "get_config" || paramType === "config") {
      var currentConfig = loadConfigFromSheet(ss);
      return createJsonResponse({ success: true, config: currentConfig });
    }

    var sheet = ss.getSheetByName("Bookings");
    var list = [];
    if (sheet) {
      var data = sheet.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        var row = data[i];
        if (row[0]) {
          list.push({
            id: String(row[0]),
            visitorName: String(row[2] || ""),
            email: String(row[3] || ""),
            whatsapp: String(row[4] || ""),
            organization: String(row[5] || ""),
            visitDate: formatDateString(row[6]),
            timeSlotStart: formatTimeString(row[7]),
            timeSlotEnd: formatTimeString(row[8]),
            visitorCount: Number(row[9]) || 1,
            purpose: String(row[10] || "silaturahmi"),
            donationNotes: String(row[11] || ""),
            status: String(row[12] || "pending"),
            adminNotes: String(row[13] || ""),
            confirmationCode: String(row[14] || "")
          });
        }
      }
    }

    var cfgObj = loadConfigFromSheet(ss);
    return createJsonResponse({ success: true, bookings: list, config: cfgObj });
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() }, 500);
  }
}

/**
 * Helper to render custom email templates stored in the Settings sheet
 */
function renderEmailFromTemplate(templateKey, b, defaultSubject, defaultHtml) {
  var ss = getSpreadsheet();
  var cfg = loadConfigFromSheet(ss);
  var tpl = (cfg && cfg.emailTemplates && cfg.emailTemplates[templateKey])
    ? cfg.emailTemplates[templateKey]
    : null;

  var rawSubject = (tpl && tpl.subject) ? tpl.subject : defaultSubject;
  var rawBody = (tpl && tpl.body) ? tpl.body : defaultHtml;

  var orgAddr = (cfg && cfg.location) ? cfg.location : ORG_ADDRESS;
  var orgPh = (cfg && cfg.contactPhone) ? cfg.contactPhone : ORG_PHONE;
  var orgNm = (cfg && cfg.organizationName) ? cfg.organizationName : ORG_NAME;

  var subject = rawSubject
    .replace(/\{\{visitorName\}\}/g, b.visitorName || "")
    .replace(/\{\{bookingId\}\}/g, b.id || "")
    .replace(/\{\{visitDate\}\}/g, b.visitDate || "")
    .replace(/\{\{timeSlot\}\}/g, (b.timeSlotStart + " - " + b.timeSlotEnd) || "")
    .replace(/\{\{visitorCount\}\}/g, String(b.visitorCount || 1))
    .replace(/\{\{purpose\}\}/g, b.purpose || "")
    .replace(/\{\{donationNotes\}\}/g, b.donationNotes || "-")
    .replace(/\{\{orgAddress\}\}/g, orgAddr)
    .replace(/\{\{orgPhone\}\}/g, orgPh)
    .replace(/\{\{organizationName\}\}/g, orgNm);

  var body = rawBody
    .replace(/\{\{visitorName\}\}/g, escapeHtml(b.visitorName || ""))
    .replace(/\{\{bookingId\}\}/g, b.id || "")
    .replace(/\{\{visitDate\}\}/g, b.visitDate || "")
    .replace(/\{\{timeSlot\}\}/g, (b.timeSlotStart + " - " + b.timeSlotEnd) || "")
    .replace(/\{\{visitorCount\}\}/g, String(b.visitorCount || 1))
    .replace(/\{\{purpose\}\}/g, b.purpose || "")
    .replace(/\{\{donationNotes\}\}/g, escapeHtml(b.donationNotes || "-"))
    .replace(/\{\{orgAddress\}\}/g, orgAddr)
    .replace(/\{\{orgPhone\}\}/g, orgPh)
    .replace(/\{\{organizationName\}\}/g, orgNm);

  var isHtml = /<[a-z][\s\S]*>/i.test(body);
  var finalHtml = isHtml ? body : body.replace(/\\n/g, "<br/>");

  return { subject: subject, htmlBody: finalHtml };
}

function getSampleBooking() {
  return {
    id: "RANS-SAMPLE-001",
    visitorName: "Pengunjung Uji Coba",
    email: ADMIN_EMAIL,
    whatsapp: ORG_PHONE,
    organization: "Komunitas Peduli Anak",
    visitDate: formatDateString(new Date()),
    timeSlotStart: "10:00",
    timeSlotEnd: "11:00",
    visitorCount: 2,
    purpose: "silaturahmi",
    donationNotes: "Uji coba notifikasi dari editor Apps Script",
    status: "pending",
    confirmationCode: "KNF-12345"
  };
}

/**
 * Dispatch visitor confirmation email using custom template
 */
function sendVisitorBookingNotification(b) {
  if (!b) b = getSampleBooking();
  if (!b.email || b.email.indexOf("@") === -1) return;

  var rendered = renderEmailFromTemplate(
    "pendingRegistration",
    b,
    "[Rumah Anak Surga] Registrasi Kunjungan Berhasil - " + b.id,
    DEFAULT_CONFIG.emailTemplates.pendingRegistration.body
  );

  try {
    GmailApp.sendEmail(b.email, rendered.subject, "Terima kasih atas reservasi kunjungan Anda ke Rumah Anak Surga.", {
      htmlBody: rendered.htmlBody,
      name: ORG_NAME
    });
  } catch(e) {
    Logger.log("Failed to send visitor email: " + e.toString());
  }
}

/**
 * Send alert to Admin email
 */
function sendAdminBookingNotification(b) {
  if (!b) b = getSampleBooking();
  var subject = "[Notifikasi Admin] Booking Kunjungan Baru: " + b.visitorName + " (" + b.visitDate + ")";
  var body = 
    "Ada reservasi kunjungan baru ke Rumah Anak Surga:\\n\\n" +
    "ID: " + b.id + "\\n" +
    "Nama: " + b.visitorName + "\\n" +
    "Email: " + b.email + "\\n" +
    "WhatsApp: " + b.whatsapp + "\\n" +
    "Organisasi: " + (b.organization || "-") + "\\n" +
    "Tanggal: " + b.visitDate + "\\n" +
    "Waktu: " + b.timeSlotStart + " - " + b.timeSlotEnd + " WIB\\n" +
    "Jumlah Orang: " + b.visitorCount + "\\n" +
    "Tujuan: " + b.purpose + "\\n" +
    "Catatan Donasi: " + (b.donationNotes || "-") + "\\n" +
    "Status: " + b.status + "\\n\\n" +
    "Buka Admin Dashboard untuk mengelola reservasi ini.";
    
  try {
    GmailApp.sendEmail(ADMIN_EMAIL, subject, body, {
      name: "RAnS Booking Bot"
    });
  } catch(e) {
    Logger.log("Failed to send admin email: " + e.toString());
  }
}

/**
 * Send approval email to visitor using custom template
 */
function sendApprovalEmail(b) {
  if (!b) b = getSampleBooking();
  if (!b.email || b.email.indexOf("@") === -1) return;

  var rendered = renderEmailFromTemplate(
    "approvalNotification",
    b,
    "[Rumah Anak Surga] Kunjungan Anda Telah DISETUJUI & TERJADWAL - " + b.id,
    DEFAULT_CONFIG.emailTemplates.approvalNotification.body
  );

  try {
    GmailApp.sendEmail(b.email, rendered.subject, "Kunjungan Anda ke Rumah Anak Surga telah disetujui.", {
      htmlBody: rendered.htmlBody,
      name: ORG_NAME
    });
  } catch(e){
    Logger.log("Failed to send approval email: " + e.toString());
  }
}

/**
 * Send thank you email to visitor after visit completed
 */
function sendThankYouEmail(b) {
  if (!b) b = getSampleBooking();
  if (!b.email || b.email.indexOf("@") === -1) return;

  var rendered = renderEmailFromTemplate(
    "thankYouNote",
    b,
    "[Rumah Anak Surga] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - " + b.id,
    DEFAULT_CONFIG.emailTemplates.thankYouNote.body
  );

  try {
    GmailApp.sendEmail(b.email, rendered.subject, "Terima kasih yang sebesar-besarnya atas kunjungan Anda ke Rumah Anak Surga Semarang.", {
      htmlBody: rendered.htmlBody,
      name: ORG_NAME
    });
  } catch(e){
    Logger.log("Failed to send thank you email: " + e.toString());
  }
}

/**
 * Send decline email with reason
 */
function sendDeclineEmail(b, reason) {
  if (!b) {
    b = getSampleBooking();
    reason = reason || "Kapasitas ruangan penuh";
  }
  if (!b.email || b.email.indexOf("@") === -1) return;
  var subject = "[Rumah Anak Surga] Informasi Reservasi Kunjungan - " + b.id;
  var htmlBody = 
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">' +
      '<h2 style="color: #C2185B;">Pemberitahuan Reservasi Kunjungan</h2>' +
      '<p>Halo <strong>' + escapeHtml(b.visitorName) + '</strong>,</p>' +
      '<p>Mohon maaf, jadwal kunjungan yang diajukan untuk tanggal ' + b.visitDate + ' belum dapat kami terima karena: <em>' + (reason || "Kapasitas penuh / jadwal internal anak-anak") + '</em>.</p>' +
      '<p>Silakan memilih jadwal alternatif atau hubungi kami via WhatsApp: ' + ORG_PHONE + '</p>' +
    '</div>';
  try {
    GmailApp.sendEmail(b.email, subject, "Informasi Reservasi Kunjungan Rumah Anak Surga", {
      htmlBody: htmlBody,
      name: ORG_NAME
    });
  } catch(e){}
}

/**
 * Google Calendar Event Creation
 */
function createCalendarEvent(b) {
  if (!b) b = getSampleBooking();
  try {
    var calendar = CalendarApp.getDefaultCalendar();
    var startDateTime = new Date(b.visitDate + "T" + b.timeSlotStart + ":00");
    var endDateTime = new Date(b.visitDate + "T" + b.timeSlotEnd + ":00");
    
    var title = "Kunjungan RAnS: " + b.visitorName + " (" + b.visitorCount + " org)";
    var desc = "Tujuan: " + b.purpose + "\\nWhatsApp: " + b.whatsapp + "\\nDonasi/Catatan: " + (b.donationNotes || "-");
    
    var event = calendar.createEvent(title, startDateTime, endDateTime, {
      description: desc,
      location: ORG_ADDRESS
    });
    
    if (b.email && b.email.indexOf("@") !== -1) {
      event.addGuest(b.email);
    }
  } catch (err) {
    Logger.log("Calendar event error: " + err.toString());
  }
}

/**
 * Daily Trigger for pre-visit reminder and post-visit thank you
 */
function setupDailyTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "runDailyAutomations") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("runDailyAutomations")
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .create();
}

function runDailyAutomations() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName("Bookings");
  if (!sheet) return;
  
  var data = sheet.getDataRange().getValues();
  var today = new Date();
  var tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  var tomorrowStr = Utilities.formatDate(tomorrow, "Asia/Jakarta", "yyyy-MM-dd");
  
  for (var i = 1; i < data.length; i++) {
    var rowDate = formatDateString(data[i][6]);
    var status = data[i][12];
    var reminderSent = data[i][15];
    var email = data[i][3];
    
    // Send 24h reminder for approved visits
    if (rowDate === tomorrowStr && status === "approved" && !reminderSent && email) {
      GmailApp.sendEmail(email, "[Pengingat] Kunjungan Besok ke Rumah Anak Surga", 
        "Halo " + data[i][2] + ", ini adalah pengingat ramah untuk jadwal kunjungan Anda besok pada pukul " + data[i][7] + " WIB. Lokasi: " + ORG_ADDRESS);
      sheet.getRange(i + 1, 16).setValue(true); // Marked reminderSent
    }
  }
}

function formatDateString(val) {
  if (val instanceof Date) {
    return Utilities.formatDate(val, "Asia/Jakarta", "yyyy-MM-dd");
  }
  return String(val).substring(0, 10);
}

function formatTimeString(val) {
  if (!val) return "";
  if (val instanceof Date) {
    return Utilities.formatDate(val, "Asia/Jakarta", "HH:mm");
  }
  var str = String(val);
  var match = str.match(/\\d{1,2}:\\d{2}/);
  if (match) {
    var parts = match[0].split(":");
    return parts[0].padStart(2, "0") + ":" + parts[1];
  }
  return str.substring(0, 5);
}

function escapeHtml(text) {
  if (!text) return "";
  return text.toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function createJsonResponse(data, status) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}
`;
}
