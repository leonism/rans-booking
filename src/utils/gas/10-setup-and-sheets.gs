/* ============================ SETUP & SHEETS ============================ */

function getSpreadsheet() {
  if (SPREADSHEET_ID && String(SPREADSHEET_ID).trim() !== "") {
    try {
      return SpreadsheetApp.openById(String(SPREADSHEET_ID).trim());
    } catch (e) {
      Logger.log("Gagal membuka spreadsheet via SPREADSHEET_ID: " + e.toString());
    }
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error(
    "Spreadsheet tidak ditemukan. Jika script standalone (script.google.com), " +
    "isi SPREADSHEET_ID di Code.gs dengan ID Google Spreadsheet Anda."
  );
}

function normalizeWhatsAppNumber_(phone) {
  var raw = String(phone == null ? "" : phone).trim();
  if (!raw) return "";
  var digits = raw.replace(/\D/g, "");
  if (!digits) return "";

  if (digits.charAt(0) === "0") {
    return "62" + digits.substring(1);
  }
  if (digits.indexOf("62") === 0) {
    return digits;
  }
  // Repair mangled Indonesian mobiles where Sheets stripped the leading 0 (8xxxxxxxxx).
  if (digits.charAt(0) === "8" && digits.length >= 9 && digits.length <= 13) {
    return "62" + digits;
  }
  return digits;
}

function getOrCreateSheet_(name, headers) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#FCE4EC");
    sheet.setFrozenRows(1);
  } else {
    // Fill headers added by newer versions (e.g. Consent Version) without
    // reordering columns or touching data rows. Existing non-empty header
    // labels are preserved.
    var lastColumn = Math.max(sheet.getLastColumn(), headers.length);
    var existing = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
    var nextHeaders = [];
    var needsWrite = false;
    for (var i = 0; i < headers.length; i++) {
      var label = String(existing[i] == null ? "" : existing[i]).trim();
      if (!label) needsWrite = true;
      nextHeaders.push(label || headers[i]);
    }
    if (needsWrite) {
      sheet
        .getRange(1, 1, 1, headers.length)
        .setValues([nextHeaders])
        .setFontWeight("bold")
        .setBackground("#FCE4EC");
    }
  }

  // Keep booking WhatsApp values as text to prevent Sheets from stripping leading zeros.
  if (name === BOOKING_SHEET_NAME) {
    try {
      sheet.getRange(1, 5, sheet.getMaxRows(), 1).setNumberFormat("@");
    } catch (formatErr) {
      // Non-fatal: normalization/read-repair still keeps links working.
    }
  }

  return sheet;
}

function getBookingSheet_() {
  return getOrCreateSheet_(BOOKING_SHEET_NAME, BOOKING_HEADERS);
}

function getSettingsSheet_() {
  return getOrCreateSheet_(SETTINGS_SHEET_NAME, ["Key", "Value", "Description", "Last Updated"]);
}

function getLogsSheet_() {
  return getOrCreateSheet_(LOGS_SHEET_NAME, ["Log ID", "Timestamp", "Action", "Booking ID", "Actor", "Details"]);
}

function getErrorLogsSheet_() {
  return getOrCreateSheet_(ERROR_LOGS_SHEET_NAME, ["Log ID", "Timestamp", "Severity", "Action", "Booking ID", "Message", "Stack"]);
}

/**
 * Writes a structured error entry to the ErrorLogs sheet.
 * Always use this inside catch blocks instead of Logger.log alone.
 */
function appendErrorLog_(severity, action, bookingId, message, stack) {
  try {
    getErrorLogsSheet_().appendRow([
      "err-" + Date.now(),
      new Date().toISOString(),
      severity || "ERROR",
      action || "",
      bookingId || "",
      String(message || "").substring(0, 500),
      String(stack || "").substring(0, 1000)
    ]);
  } catch (e) {
    Logger.log("appendErrorLog_ fallback: " + e.toString());
  }
}

/**
 * Run this once after pasting the script to create the sheets, permissions,
 * daily trigger and admin access key.
 */
function initialSetup() {
  var ss = getSpreadsheet();
  getBookingSheet_();
  getSettingsSheet_();
  getLogsSheet_();
  getErrorLogsSheet_();
  ensureAdminKey_();
  try {
    setupDailyTrigger();
  } catch (e) {
    Logger.log("Trigger setup info: " + e.toString());
  }
  appendLog_("INIT", "Admin", "Spreadsheet initialized: " + ss.getName(), "");
  Logger.log("Setup Rumah Anak Surga selesai. Gunakan fungsi showAdminKey untuk melihat kunci admin.");
}

function testRun() {
  Logger.log("Memulai test run Rumah Anak Surga...");
  initialSetup();
  Logger.log("Test run BERHASIL! Struktur sheet dan kunci admin siap digunakan.");
}

/** Logs the admin access key so the deployer can copy it into the dashboard. */
function showAdminKey() {
  Logger.log("ADMIN_KEY: " + getAdminKey_());
  return getAdminKey_();
}

/**
 * Rotates the admin key to a new UUID, emails the new key to the admin, and
 * invalidates all existing sessions. Run from the GAS editor when the key may
 * have been compromised or needs periodic refresh.
 */
function rotateAdminKey() {
  var props = PropertiesService.getScriptProperties();
  var newKey = Utilities.getUuid().replace(/-/g, "").substring(0, 24);
  props.setProperty(ADMIN_KEY_PROPERTY, newKey);
  Logger.log("ADMIN_KEY rotacionado (novo): " + newKey);
  appendLog_("KEY_ROTATION", "Admin", "Admin key rotated via rotateAdminKey()", "");
  try {
    var config = getSystemConfig_();
    var adminEmail = config.contactEmail || ADMIN_EMAIL;
    GmailApp.sendEmail(
      adminEmail,
      "[RAnS] Admin Key Diperbarui - Simpan Key Baru Ini",
      "Halo Admin,\n\nAdmin key untuk Dashboard RAnS Booking telah diperbarui.\n\n" +
      "KEY BARU: " + newKey + "\n\n" +
      "Salin key ini ke Dashboard Admin -> Koneksi -> Admin Key.\n\n" +
      "Jika Anda tidak meminta perubahan ini, hubungi pengelola segera.",
      { name: "RAnS System" }
    );
  } catch (emailErr) {
    Logger.log("rotateAdminKey: gagal kirim email - " + emailErr.toString());
  }
  return newKey;
}

function ensureAdminKey_() {
  var key = getAdminKey_();
  Logger.log("ADMIN_KEY aktif: " + key);
  return key;
}

/**
 * Optional read-only key. Absent/empty disables viewer logins entirely, which
 * keeps deployments that only have an ADMIN_KEY unchanged.
 */
function getViewerKey_() {
  try {
    var props = PropertiesService.getScriptProperties();
    return String(props.getProperty(ADMIN_VIEWER_KEY_PROPERTY) || "").trim();
  } catch (e) {
    return "";
  }
}

function getAdminKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty(ADMIN_KEY_PROPERTY);
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, "").substring(0, 24);
    props.setProperty(ADMIN_KEY_PROPERTY, key);
    Logger.log("ADMIN_KEY baru dibuat: " + key);
  }
  return key;
}

