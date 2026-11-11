/**
 * Generates ready-to-deploy Google Apps Script Code.gs
 * with custom webhook endpoints, GmailApp email dispatches,
 * Google Calendar integration, and Google Sheets database mapping.
 */
export function generateAppsScriptCode(sheetId: string = '', adminEmail: string = 'rans@rumahanaksurga.com'): string {
  return `/**
 * =========================================================================
 * RUMAH ANAK SURGA (SEMARANG) - GOOGLE APPS SCRIPT DATABASE & WORKSPACE HUB
 * =========================================================================
 * 
 * Instructions:
 * 1. Open Google Sheets (create a new sheet or use an existing one).
 * 2. Create 3 tabs (sheet names):
 *    - "Bookings"
 *    - "Settings"
 *    - "ActivityLogs"
 * 3. In Google Sheets menu, click: Extensions -> Apps Script.
 * 4. Paste this entire code into 'Code.gs' and save (Ctrl+S).
 * 5. Run the function 'initialSetup()' once to initialize headers & permissions.
 * 6. Click 'Deploy' -> 'New deployment' -> Select type: 'Web app'.
 *    - Description: Rumah Anak Surga Booking API
 *    - Execute as: Me (your Google account)
 *    - Who has access: Anyone
 * 7. Copy the Web App URL and paste it into the Admin Settings of this app!
 */

var ADMIN_EMAIL = "${adminEmail || 'rans@rumahanaksurga.com'}";
var ORG_NAME = "Rumah Anak Surga Semarang";
var ORG_PHONE = "0812-2605-7151";
var ORG_ADDRESS = "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang 50115";
var SPREADSHEET_ID = "${sheetId || ''}";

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
  
  // Setup daily trigger for reminders
  try {
    setupDailyTrigger();
  } catch(e){}
  Logger.log("Rumah Anak Surga spreadsheet setup completed successfully!");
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
      
      // Send notification emails via GmailApp
      sendVisitorBookingNotification(b);
      sendAdminBookingNotification(b);
      
      // If auto-approved, optionally create Calendar Event
      if (b.status === "approved") {
        createCalendarEvent(b);
      }
      
      return createJsonResponse({ success: true, message: "Booking saved to Google Sheets", id: b.id });
    }
    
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
    
    return createJsonResponse({ success: false, error: "Unknown action" }, 400);
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() }, 500);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Handle GET requests: Return slot availability summary
 */
function doGet(e) {
  try {
    var ss = getSpreadsheet();
    var sheet = ss.getSheetByName("Bookings");
    if (!sheet) {
      return createJsonResponse({ bookings: [] });
    }
    
    var data = sheet.getDataRange().getValues();
    var list = [];
    
    // Return sanitized public slot data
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
    
    return createJsonResponse({ success: true, bookings: list });
  } catch (err) {
    return createJsonResponse({ success: false, error: err.toString() }, 500);
  }
}

/**
 * Helper to dispatch visitor confirmation email
 */
function sendVisitorBookingNotification(b) {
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
    
  try {
    GmailApp.sendEmail(b.email, subject, "Terima kasih atas reservasi kunjungan Anda ke Rumah Anak Surga.", {
      htmlBody: htmlBody,
      name: "Rumah Anak Surga Semarang"
    });
  } catch(e) {
    Logger.log("Failed to send visitor email: " + e.toString());
  }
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
 * Helper to dispatch visitor confirmation email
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
    
  try {
    GmailApp.sendEmail(b.email, subject, "Terima kasih atas reservasi kunjungan Anda ke Rumah Anak Surga.", {
      htmlBody: htmlBody,
      name: "Rumah Anak Surga Semarang"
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
    "Ada reservasi kunjungan baru ke Rumah Anak Surga:\n\n" +
    "ID: " + b.id + "\n" +
    "Nama: " + b.visitorName + "\n" +
    "Email: " + b.email + "\n" +
    "WhatsApp: " + b.whatsapp + "\n" +
    "Tanggal: " + b.visitDate + "\n" +
    "Waktu: " + b.timeSlotStart + " - " + b.timeSlotEnd + "\n" +
    "Jumlah Orang: " + b.visitorCount + "\n" +
    "Tujuan: " + b.purpose + "\n" +
    "Catatan Donasi: " + (b.donationNotes || "-") + "\n" +
    "Status: " + b.status + "\n\n" +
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
 * Send approval email to visitor
 */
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
  try {
    GmailApp.sendEmail(b.email, subject, "Kunjungan Anda ke Rumah Anak Surga telah disetujui.", { htmlBody: htmlBody });
  } catch(e){}
}

/**
 * Send thank you email to visitor after visit completed
 */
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
        '<p>Kehadiran, pelukan hangat, serta kepedulian yang Anda hadirkan membawa kebahagiaan dan keceriaan tak terhingga bagi anak-anak kami.</p>' +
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
  try {
    GmailApp.sendEmail(b.email, subject, "Informasi Reservasi Kunjungan Rumah Anak Surga", { htmlBody: htmlBody });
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
  var todayStr = Utilities.formatDate(today, "Asia/Jakarta", "yyyy-MM-dd");
  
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
`;
}
