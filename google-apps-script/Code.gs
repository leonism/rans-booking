/**
 * =========================================================================
 * RUMAH ANAK SURGA (SEMARANG) - GOOGLE APPS SCRIPT DATABASE & WORKSPACE HUB
 * =========================================================================
 *
 * Target: Google Apps Script Web App (Container-bound ATAU Standalone)
 * Timezone: Asia/Jakarta (WIB)
 */

// 1. KREDENSIAL & KONFIGURASI PANTI
var ADMIN_EMAIL = "rans@rumahanaksurga.com";
var ORG_NAME = "Rumah Anak Surga Semarang";
var ORG_PHONE = "0812-2605-7151";
var ORG_ADDRESS = "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang 50115";

/**
 * PENTING UNTUK SCRIPT STANDALONE:
 * Jika Anda membuat script langsung dari script.google.com (bukan dari menu Extensions Google Sheet),
 * tempelkan ID Google Spreadsheet Anda di bawah ini (ambil dari URL spreadsheet antara /d/ dan /edit).
 * Contoh: "1B720Vxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
 * Jika script dibuat dari menu Extensions -> Apps Script di dalam Sheet, biarkan kosong ("").
 */
var SPREADSHEET_ID = "";

/**
 * Helper fleksibel untuk mengambil Spreadsheet:
 * Bekerja baik jika Container-bound (dari dalam Sheet) maupun Standalone (via ID).
 */
function getSpreadsheet() {
  if (SPREADSHEET_ID && SPREADSHEET_ID.trim() !== "") {
    try {
      return SpreadsheetApp.openById(SPREADSHEET_ID.trim());
    } catch (e) {
      Logger.log("Gagal membuka spreadsheet via SPREADSHEET_ID: " + e.toString());
    }
  }

  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }

  throw new Error(
    "Spreadsheet tidak ditemukan! Jika Anda membuat script standalone (di script.google.com), " +
    "harap isi variabel SPREADSHEET_ID di baris paling atas Code.gs dengan ID Google Spreadsheet Anda."
  );
}

/**
 * Uji Coba Cepat (Test Run):
 * Klik fungsi ini lalu klik tombol 'Run' (Jalankan) di editor Apps Script
 * untuk memverifikasi izin dan memastikan sheet Bookings terbuat dengan sukses.
 */
function testRun() {
  Logger.log("Memulai test run Rumah Anak Surga...");
  initialSetup();
  Logger.log("Test run BERHASIL! Header dan struktur sheet siap digunakan.");
}

/**
 * Inisialisasi otomatis seluruh sheet: Bookings, Settings, ActivityLogs
 */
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

  // 2. Setup Settings Sheet
  var settingsSheet = ss.getSheetByName("Settings") || ss.insertSheet("Settings");
  if (settingsSheet.getLastRow() === 0) {
    settingsSheet.appendRow(["Key", "Value", "Description", "Last Updated"]);
    settingsSheet.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#FCE4EC");
    settingsSheet.setFrozenRows(1);
  }

  // 3. Setup Logs Sheet
  var logsSheet = ss.getSheetByName("ActivityLogs") || ss.insertSheet("ActivityLogs");
  if (logsSheet.getLastRow() === 0) {
    logsSheet.appendRow(["Log ID", "Timestamp", "Action", "Booking ID", "Actor", "Details"]);
    logsSheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#FCE4EC");
    logsSheet.setFrozenRows(1);
  }

  // Setup trigger harian
  try {
    setupDailyTrigger();
  } catch (err) {
    Logger.log("Trigger setup info: " + err.toString());
  }

  Logger.log("Setup spreadsheet Rumah Anak Surga selesai.");
}

/**
 * Endpoint POST: Menangani pembuatan reservasi dan sinkronisasi status
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(15000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJsonResponse({ success: false, error: "Tidak ada payload data yang diterima" }, 400);
    }

    var rawData = e.postData.contents;
    var payload;
    try {
      payload = JSON.parse(rawData);
    } catch (parseErr) {
      return createJsonResponse({ success: false, error: "Format JSON payload tidak valid" }, 400);
    }

    var action = payload.action;
    var ss = getSpreadsheet();
    var bookingSheet = ss.getSheetByName("Bookings") || ss.insertSheet("Bookings");

    // 1. PING TEST
    if (action === "ping_test") {
      return createJsonResponse({
        success: true,
        message: "Pong! Google Apps Script webhook aktif dan merespons normal.",
        spreadsheetName: ss.getName(),
        timestamp: new Date().toISOString()
      });
    }

    // 2. CREATE BOOKING
    if (action === "create_booking") {
      var b = payload.booking;
      if (!b) {
        return createJsonResponse({ success: false, error: "Data booking tidak ditemukan" }, 400);
      }

      bookingSheet.appendRow([
        b.id || ("RANS-" + Date.now()),
        new Date().toISOString(),
        b.visitorName || "Anonim",
        b.email || "-",
        b.whatsapp || "-",
        b.organization || "-",
        b.visitDate || "-",
        b.timeSlotStart || "-",
        b.timeSlotEnd || "-",
        Number(b.visitorCount) || 1,
        b.purpose || "silaturahmi",
        b.donationNotes || "-",
        b.status || "pending",
        b.adminNotes || "",
        b.confirmationCode || "",
        false,
        false
      ]);

      // Kirim email notifikasi via GmailApp
      try {
        sendVisitorBookingNotification(b);
        sendAdminBookingNotification(b);
      } catch (mailErr) {
        Logger.log("Email dispatch warning: " + mailErr.toString());
      }

      // Buat event di Google Calendar jika approved
      if (b.status === "approved") {
        try {
          createCalendarEvent(b);
        } catch (calErr) {
          Logger.log("Calendar warning: " + calErr.toString());
        }
      }

      return createJsonResponse({
        success: true,
        message: "Data reservasi berhasil disimpan ke Google Sheets",
        id: b.id
      });
    }

    // 3. UPDATE STATUS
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
            visitDate: data[i][6],
            timeSlotStart: data[i][7],
            timeSlotEnd: data[i][8],
            visitorCount: data[i][9],
            purpose: data[i][10],
            status: newStatus,
            confirmationCode: data[i][14]
          };
          break;
        }
      }

      if (found && updatedBooking) {
        if (newStatus === "approved") {
          try {
            sendApprovalEmail(updatedBooking);
            createCalendarEvent(updatedBooking);
          } catch(e){}
        } else if (newStatus === "completed") {
          try {
            sendThankYouEmail(updatedBooking);
          } catch(e){}
        } else if (newStatus === "declined") {
          try {
            sendDeclineEmail(updatedBooking, adminNotes);
          } catch(e){}
        }
        return createJsonResponse({ success: true, message: "Status reservasi berhasil diubah ke " + newStatus });
      }
      return createJsonResponse({ success: false, error: "ID Booking tidak ditemukan di spreadsheet" }, 404);
    }

    return createJsonResponse({ success: false, error: "Action tidak dikenal: " + action }, 400);
  } catch (err) {
    Logger.log("doPost error: " + err.toString());
    return createJsonResponse({ success: false, error: err.toString() }, 500);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Endpoint GET: Mengembalikan ringkasan ketersediaan slot (aman tanpa data sensitif pengunjung)
 */
function doGet(e) {
  try {
    var ss = getSpreadsheet();
    var sheet = ss.getSheetByName("Bookings");
    if (!sheet) {
      return createJsonResponse({ success: true, bookings: [] });
    }

    var data = sheet.getDataRange().getValues();
    var list = [];

    for (var i = 1; i < data.length; i++) {
      var row = data[i];
      if (row[0]) {
        list.push({
          id: row[0],
          visitDate: formatDateString(row[6]),
          timeSlotStart: formatTimeString(row[7]),
          timeSlotEnd: formatTimeString(row[8]),
          visitorCount: Number(row[9]) || 1,
          status: String(row[12])
        });
      }
    }

    return createJsonResponse({ success: true, spreadsheet: ss.getName(), bookings: list });
  } catch (err) {
    Logger.log("doGet error: " + err.toString());
    return createJsonResponse({ success: false, error: err.toString() }, 500);
  }
}

/**
 * Data sampel untuk pengujian langsung dari editor Apps Script
 */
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
    donationNotes: "Uji coba pengiriman email & kalender dari editor Apps Script",
    status: "pending",
    confirmationCode: "KNF-12345"
  };
}

/**
 * Email Konfirmasi ke Pengunjung
 */
function sendVisitorBookingNotification(b) {
  if (!b) b = getSampleBooking();
  if (!b.email || b.email.indexOf("@") === -1) return;

  var subject = "[Rumah Anak Surga] Registrasi Kunjungan Berhasil - " + b.id;
  var statusLabel = b.status === "approved" ? "TERKONFIRMASI (RESMI)" : "MENUNGGU PERSETUJUAN ADMIN";

  var htmlBody =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">' +
      '<div style="text-align: center; padding-bottom: 16px; border-bottom: 2px solid #D81B60;">' +
        '<h2 style="color: #C2185B; margin: 0;">Rumah Anak Surga Semarang</h2>' +
        '<p style="color: #666; font-size: 13px; margin: 4px 0 0 0;">Yayasan & Panti Asuhan Bayi & Balita Terlantar</p>' +
      '</div>' +
      '<div style="padding: 20px 0;">' +
        '<p>Halo <strong>' + escapeHtml(b.visitorName) + '</strong>,</p>' +
        '<p>Terima kasih atas kepedulian dan niat baik Anda untuk berkunjung ke Rumah Anak Surga.</p>' +
        '<div style="background-color: #FFF0F5; border-left: 4px solid #D81B60; padding: 14px; margin: 16px 0; border-radius: 4px;">' +
          '<p style="margin: 0 0 6px 0;"><strong>Kode Booking:</strong> ' + b.id + '</p>' +
          '<p style="margin: 0 0 6px 0;"><strong>Tanggal:</strong> ' + b.visitDate + '</p>' +
          '<p style="margin: 0 0 6px 0;"><strong>Waktu:</strong> ' + b.timeSlotStart + ' - ' + b.timeSlotEnd + ' WIB</p>' +
          '<p style="margin: 0 0 6px 0;"><strong>Jumlah Pengunjung:</strong> ' + b.visitorCount + ' orang</p>' +
          '<p style="margin: 0 0 6px 0;"><strong>Tujuan:</strong> ' + b.purpose + '</p>' +
          '<p style="margin: 0;"><strong>Status:</strong> <span style="color: #D81B60; font-weight: bold;">' + statusLabel + '</span></p>' +
        '</div>' +
        '<p style="font-size: 13px; color: #555;">' +
          '<strong>Etika Kunjungan:</strong><br>' +
          '• Mohon hadir 10 menit sebelum waktu kunjungan.<br>' +
          '• Mengingat anak-anak adalah bayi & balita, pengunjung wajib cuci tangan/sanitasi dan dalam kondisi sehat.<br>' +
          '• Pengambilan foto/video anak demi privasi & etika wajib atas izin pengasuh bertugas.' +
        '</p>' +
        '<p style="font-size: 13px; color: #666; margin-top: 20px;">' +
          'Alamat: ' + ORG_ADDRESS + '<br>' +
          'WhatsApp Kunjungan: ' + ORG_PHONE +
        '</p>' +
      '</div>' +
    '</div>';

  GmailApp.sendEmail(b.email, subject, "Terima kasih atas reservasi kunjungan Anda ke Rumah Anak Surga.", {
    htmlBody: htmlBody,
    name: "Rumah Anak Surga Semarang"
  });
}

/**
 * Notifikasi Email ke Pengurus
 */
function sendAdminBookingNotification(b) {
  if (!b) b = getSampleBooking();
  var subject = "[Notifikasi Admin] Booking Kunjungan Baru: " + b.visitorName + " (" + b.visitDate + ")";
  var body =
    "Ada reservasi kunjungan baru ke Rumah Anak Surga:\n\n" +
    "ID: " + b.id + "\n" +
    "Nama: " + b.visitorName + "\n" +
    "Email: " + b.email + "\n" +
    "WhatsApp: " + b.whatsapp + "\n" +
    "Tanggal: " + b.visitDate + "\n" +
    "Waktu: " + b.timeSlotStart + " - " + b.timeSlotEnd + " WIB\n" +
    "Jumlah Orang: " + b.visitorCount + "\n" +
    "Tujuan: " + b.purpose + "\n" +
    "Catatan Donasi: " + (b.donationNotes || "-") + "\n" +
    "Status: " + b.status + "\n\n" +
    "Buka Dashboard Admin untuk menyetujui reservasi ini.";

  GmailApp.sendEmail(ADMIN_EMAIL, subject, body, {
    name: "RAnS Booking Bot"
  });
}

function sendApprovalEmail(b) {
  if (!b) b = getSampleBooking();
  if (!b.email || b.email.indexOf("@") === -1) return;
  var subject = "[Rumah Anak Surga] Kunjungan Anda Telah DISETUJUI! - " + b.id;
  var htmlBody =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">' +
      '<h2 style="color: #2E7D32;">Kunjungan Anda Telah Disetujui!</h2>' +
      '<p>Halo <strong>' + escapeHtml(b.visitorName) + '</strong>,</p>' +
      '<p>Kunjungan Anda ke Rumah Anak Surga pada tanggal <strong>' + b.visitDate + '</strong> pukul <strong>' + b.timeSlotStart + ' - ' + b.timeSlotEnd + ' WIB</strong> telah resmi kami jadwalkan.</p>' +
      '<p>Kami sangat berterima kasih dan anak-anak menantikan kehadiran Anda dengan penuh kehangatan.</p>' +
      '<p style="color: #666; font-size: 13px;">Lokasi: ' + ORG_ADDRESS + '</p>' +
    '</div>';
  GmailApp.sendEmail(b.email, subject, "Kunjungan Anda ke Rumah Anak Surga telah disetujui.", { htmlBody: htmlBody });
}

function sendThankYouEmail(b) {
  if (!b) b = getSampleBooking();
  if (!b.email || b.email.indexOf("@") === -1) return;
  var subject = "[Rumah Anak Surga] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - " + b.id;
  var htmlBody =
    '<div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #f0f0f0; border-radius: 8px;">' +
      '<div style="text-align: center; padding-bottom: 16px; border-bottom: 2px solid #D81B60;">' +
        '<h2 style="color: #C2185B; margin: 0;">Rumah Anak Surga Semarang</h2>' +
        '<p style="color: #666; font-size: 13px; margin: 4px 0 0 0;">Yayasan & Panti Asuhan Bayi & Balita Terlantar</p>' +
      '</div>' +
      '<div style="padding: 20px 0;">' +
        '<h3 style="color: #2E7D32; margin-top: 0;">Terima Kasih Atas Kunjungan & Silaturahmi Anda</h3>' +
        '<p>Halo <strong>' + escapeHtml(b.visitorName) + '</strong>,</p>' +
        '<p>Alhamdulillah, kami segenap pengasuh, pengurus, serta adik-adik bayi & balita di Rumah Anak Surga Semarang mengucapkan terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda pada tanggal <strong>' + b.visitDate + '</strong>.</p>' +
        '<p>Kehadiran, senyuman, serta kehangatan kasih yang Anda hadirkan membawa kebahagiaan tak terhingga bagi anak-anak kami.</p>' +
        '<p>Semoga Allah SWT membalas segala ketulusan hati, waktu, serta donasi yang telah Anda berikan dengan limpahan kesehatan, keselamatan, dan keberkahan rizki untuk Anda sekeluarga.</p>' +
        '<div style="background-color: #F8F9FA; border-left: 4px solid #4CAF50; padding: 12px; margin: 16px 0; border-radius: 4px; font-size: 13px;">' +
          '<strong>Kode Reservasi:</strong> ' + b.id + '<br>' +
          '<strong>Kontak Silaturahmi Lanjutan (WA):</strong> ' + ORG_PHONE +
        '</div>' +
        '<p style="font-size: 13px; color: #666;">Pintu silaturahmi Rumah Anak Surga selalu terbuka menyambut kehadiran Anda kembali.</p>' +
      '</div>' +
    '</div>';
  try {
    GmailApp.sendEmail(b.email, subject, "Terima kasih yang sebesar-besarnya atas kunjungan Anda ke Rumah Anak Surga Semarang.", {
      htmlBody: htmlBody,
      name: "Rumah Anak Surga Semarang"
    });
  } catch(e) {
    Logger.log("Failed to send thank you email: " + e.toString());
  }
}

function sendDeclineEmail(b, reason) {
  if (!b) {
    b = getSampleBooking();
    reason = reason || "Kapasitas ruangan penuh (uji coba)";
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
  GmailApp.sendEmail(b.email, subject, "Informasi Reservasi Kunjungan Rumah Anak Surga", { htmlBody: htmlBody });
}

function createCalendarEvent(b) {
  if (!b) b = getSampleBooking();
  var calendar = CalendarApp.getDefaultCalendar();
  var startDateTime = new Date(b.visitDate + "T" + b.timeSlotStart + ":00");
  var endDateTime = new Date(b.visitDate + "T" + b.timeSlotEnd + ":00");

  var title = "Kunjungan RAnS: " + b.visitorName + " (" + b.visitorCount + " org)";
  var desc = "Tujuan: " + b.purpose + "\nWhatsApp: " + b.whatsapp + "\nDonasi/Catatan: " + (b.donationNotes || "-");

  var event = calendar.createEvent(title, startDateTime, endDateTime, {
    description: desc,
    location: ORG_ADDRESS
  });

  if (b.email && b.email.indexOf("@") !== -1) {
    event.addGuest(b.email);
  }
}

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

    if (rowDate === tomorrowStr && status === "approved" && !reminderSent && email) {
      GmailApp.sendEmail(email, "[Pengingat] Kunjungan Besok ke Rumah Anak Surga",
        "Halo " + data[i][2] + ", ini adalah pengingat ramah untuk jadwal kunjungan Anda besok pada pukul " + data[i][7] + " WIB. Lokasi: " + ORG_ADDRESS);
      sheet.getRange(i + 1, 16).setValue(true);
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
  var match = str.match(/\d{1,2}:\d{2}/);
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

// this is a comment, or is it not?
