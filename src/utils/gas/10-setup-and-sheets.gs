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
  return sheet;
}

function getBookingSheet_() {
  return getOrCreateSheet_(BOOKING_SHEET_NAME, BOOKING_HEADERS);
}

function getSettingsSheet_() {
  return getOrCreateSheet_(SETTINGS_SHEET_NAME, ["Key", "Value", "Description", "Last Updated"]);
}

/**
 * ActivityLogs schema.
 *
 * The first seven columns keep their historical positions so older readers and
 * six-column sheets remain valid. RBAC audit fields are appended after Details;
 * `getOrCreateSheet_` fills the new headers without reordering existing data.
 */
var ACTIVITY_LOG_HEADERS = [
  "Log ID", "Timestamp", "Action", "Booking ID", "Actor", "Status", "Details",
  "Actor User ID", "Actor Google Subject ID", "Actor Email", "Actor Display Name",
  "Actor Username", "Actor Role", "Target Type", "Target ID", "Previous Value",
  "New Value", "Request ID", "Outcome", "IP Address", "User Agent"
];

function getLogsSheet_() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(LOGS_SHEET_NAME);
  if (sheet && sheet.getLastColumn() === 6) {
    var existing = sheet.getRange(1, 1, 1, 6).getValues()[0];
    var col6 = String(existing[5] == null ? "" : existing[5]).trim().toLowerCase();
    if (col6 === "details" || col6 === "detail") {
      // Migrate old 6-col layout: insert Status before Details.
      sheet.insertColumnBefore(6);
      sheet.getRange(1, 6).setValue("Status").setFontWeight("bold").setBackground("#FCE4EC");
    }
  }
  return getOrCreateSheet_(LOGS_SHEET_NAME, ACTIVITY_LOG_HEADERS);
}

function getErrorLogsSheet_() {
  return getOrCreateSheet_(ERROR_LOGS_SHEET_NAME, ["Log ID", "Timestamp", "Severity", "Action", "Booking ID", "Message", "Stack"]);
}

var IDEMPOTENCY_LEDGER_HEADERS = [
  "Cache Key", "Idempotency Key", "Action", "Scope", "Fingerprint",
  "Response JSON", "Created At", "Expires At"
];

function getIdempotencyLedgerSheet_() {
  return getOrCreateSheet_(IDEMPOTENCY_LEDGER_SHEET_NAME, IDEMPOTENCY_LEDGER_HEADERS);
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
 * daily trigger, roles and initial Super Admin account. Legacy keys are not
 * generated or enabled by setup.
 */
function initialSetup() {
  var ss = getSpreadsheet();
  getBookingSheet_();
  getSettingsSheet_();
  getLogsSheet_();
  getErrorLogsSheet_();
  getIdempotencyLedgerSheet_();
  if (typeof getAdminUsersSheet_ === "function") getAdminUsersSheet_();
  if (typeof getRolesSheet_ === "function") getRolesSheet_();
  if (typeof getRolePermissionsSheet_ === "function") getRolePermissionsSheet_();
  if (typeof getAdminSessionsSheet_ === "function") getAdminSessionsSheet_();
  if (typeof ensureDefaultRoles_ === "function") ensureDefaultRoles_();
  if (typeof ensureBootstrapSuperAdmin_ === "function") ensureBootstrapSuperAdmin_();
  if (typeof pruneExpiredSessionRows_ === "function") pruneExpiredSessionRows_();
  try {
    setupDailyTrigger();
  } catch (e) {
    Logger.log("Trigger setup info: " + e.toString());
  }
  appendLog_("INIT", "Admin", "Spreadsheet initialized: " + ss.getName(), "");
  Logger.log("Setup Rumah Anak Surga selesai. Google Sign-In dan RBAC siap dikonfigurasi.");
}

function testRun() {
  Logger.log("Memulai test run Rumah Anak Surga...");
  initialSetup();
  Logger.log("Test run BERHASIL! Struktur sheet, roles, dan bootstrap admin siap digunakan.");
}

/** Explicitly returns the configured legacy key to a trusted script editor.
 * Do not call from triggers or share execution output; Google Sign-In is the
 * normal authentication path.
 */
function showAdminKey() {
  return getAdminKey_();
}

/**
 * Rotates the optional legacy bridge key. The secret is never written to logs
 * or emailed. Use showAdminKey() only from a trusted Apps Script editor if a
 * controlled recovery actually requires retrieving it.
 */
function rotateAdminKey() {
  var props = PropertiesService.getScriptProperties();
  var newKey = Utilities.getUuid().replace(/-/g, "").substring(0, 48);
  props.setProperty(ADMIN_KEY_PROPERTY, newKey);
  appendLog_("KEY_ROTATION", "Admin", "Legacy admin key rotated", "");
  return "Legacy admin key rotated. The new key is not logged or emailed.";
}

function ensureAdminKey_() {
  // Legacy keys are opt-in; setup must never create or reveal one implicitly.
  return getAdminKey_();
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
  try {
    return String(PropertiesService.getScriptProperties().getProperty(ADMIN_KEY_PROPERTY) || "").trim();
  } catch (e) {
    return "";
  }
}

