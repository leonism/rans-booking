/**
 * =========================================================================
 * RUMAH ANAK SURGA (SEMARANG) - GOOGLE APPS SCRIPT DATABASE & WORKSPACE HUB
 * =========================================================================
 *
 * This file is the single source of truth for the Google Apps Script backend.
 * `npm run build:gas` renders it into google-apps-script/Code.gs, and the same
 * text is embedded in the admin dashboard for copy-paste.
 *
 * Deployment:
 * 1. Open Google Sheets -> Extensions -> Apps Script (or script.google.com).
 * 2. Replace the whole contents of Code.gs with the generated source.
 * 3. Run `initialSetup` once and grant permissions.
 * 4. Read the generated admin key from the execution log (`showAdminKey`).
 * 5. Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.
 */

var ADMIN_EMAIL = %%ADMIN_EMAIL_JSON%%;
var ORG_NAME = "Rumah Anak Surga Semarang";
var ORG_PHONE = "0812-2605-7151";
var ORG_ADDRESS = "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang 50115";

/**
 * For standalone scripts, put your Spreadsheet ID below. When the script is
 * container-bound (created from a Sheet) it may stay empty.
 */
var SPREADSHEET_ID = %%SPREADSHEET_ID_JSON%%;

/**
 * Default configuration. The dashboard overwrites this row in the Settings
 * sheet whenever an admin saves configuration, so defaults only apply on a
 * fresh installation.
 */
var DEFAULT_CONFIG = %%DEFAULT_CONFIG_JSON%%;

var APP_VERSION = "2.3.0";
var SCRIPT_BUILD_ID = %%BUILD_ID_JSON%%;
var SCRIPT_BUILD_TIMESTAMP = %%BUILD_TIMESTAMP_JSON%%;
var SCRIPT_BUILD_PROGRESS = %%BUILD_PROGRESS_JSON%%;
/**
 * Capability flags are computed from the code that is actually running, so the
 * dashboard can detect a stale, truncated or partially pasted deployment even
 * when the editor shows the newest source.
 */
function getScriptCapabilities_() {
  var saveSource = "";
  try {
    saveSource = String(saveSystemConfig_);
  } catch (e) {
    saveSource = "";
  }
  return {
    // The split + chunked writer must be present inside saveSystemConfig_ itself,
    // otherwise pasted output was cut short and still writes one giant cell.
    splitConfigStorage: saveSource.indexOf("writeSettingValue_") !== -1,
    chunkedConfigStorage:
      typeof writeSettingValue_ === "function" &&
      String(writeSettingValue_).indexOf("SETTINGS_CHUNK_SUFFIX") !== -1,
    emailTemplateRows: typeof upsertSettingRow_ === "function",
    pendingScheduleEdit: typeof handleUpdateBookingSchedule_ === "function",
    completionMode: typeof autoCompleteExpiredBookings_ === "function",
    activityLogs: typeof handleGetLogs_ === "function",
    auditRetention: typeof pruneAuditLogs_ === "function",
    auditRbacFields: typeof ACTIVITY_LOG_HEADERS !== "undefined" && ACTIVITY_LOG_HEADERS.length >= 21,
    dailyDigest: typeof sendDailyDigest_ === "function",
    adminRoles: typeof getSessionRole_ === "function",
    googleAuth: typeof handleAdminGoogleLogin_ === "function" && typeof verifyGoogleIdToken_ === "function",
    userManagement: typeof handleListAdminUsers_ === "function",
    roleManagement: typeof handleListRoles_ === "function",
    sessionRegistry: typeof revokeUserSessions_ === "function"
  };
}
var SETTINGS_CONFIG_KEY = "SYSTEM_CONFIG";
var SETTINGS_EMAIL_TEMPLATE_PREFIX = "EMAIL_TEMPLATE_";
/**
 * A Google Sheets cell holds at most 50,000 characters. Long settings values
 * are split into `<KEY>__PART2`, `<KEY>__PART3`, ... rows and joined on read, so
 * no configuration payload can ever fail to save because of that limit.
 */
var SETTINGS_CHUNK_SIZE = 40000;
var SETTINGS_CHUNK_SUFFIX = "__PART";
var SETTINGS_MAX_CHUNKS = 40;
var ADMIN_KEY_PROPERTY = "ADMIN_KEY";
var ADMIN_VIEWER_KEY_PROPERTY = "ADMIN_VIEWER_KEY";
var GOOGLE_OAUTH_CLIENT_ID_PROPERTY = "GOOGLE_OAUTH_CLIENT_ID";
var WEBHOOK_SECRET_PROPERTY = "RANS_BOOKING_WEBHOOK_SECRET";
var BOOTSTRAP_SUPERADMIN_EMAIL_PROPERTY = "BOOTSTRAP_SUPERADMIN_EMAIL";
var LEGACY_KEY_AUTH_ENABLED_PROPERTY = "LEGACY_KEY_AUTH_ENABLED";
var SESSION_CACHE_PREFIX = "rans_admin_session_";
var SESSION_TOKEN_DIGEST_MIGRATION_PROPERTY = "SESSION_TOKEN_DIGEST_MIGRATED_V1";
var SESSION_TTL_SECONDS = 12 * 60 * 60;
var BOOKING_SHEET_NAME = "Bookings";
var SETTINGS_SHEET_NAME = "Settings";
var LOGS_SHEET_NAME = "ActivityLogs";
var ERROR_LOGS_SHEET_NAME = "ErrorLogs";
var ADMIN_USERS_SHEET_NAME = "AdminUsers";
var ROLES_SHEET_NAME = "Roles";
var ROLE_PERMISSIONS_SHEET_NAME = "RolePermissions";
var ADMIN_SESSIONS_SHEET_NAME = "AdminSessions";
var IDEMPOTENCY_LEDGER_SHEET_NAME = "IdempotencyLedger";
var LOGIN_ATTEMPT_CACHE_PREFIX = "rans_login_attempt_";
var LOGIN_LOCKOUT_CACHE_PREFIX = "rans_login_lockout_";
var MAX_LOGIN_ATTEMPTS = 5;
var LOGIN_LOCKOUT_SECONDS = 15 * 60;
var BOOKING_HEADERS = [
  "Booking ID", "Timestamp", "Nama Pengunjung", "Email", "WhatsApp",
  "Organisasi / Komunitas", "Tanggal Kunjungan", "Jam Mulai", "Jam Selesai",
  "Jumlah Pengunjung", "Tujuan Kunjungan", "Catatan / Donasi", "Status",
  "Admin Notes", "Kode Konfirmasi", "Reminder Sent", "Thank You Sent",
  "Consent Version", "Calendar Event ID", "Calendar Synced At", "Calendar ID",
  "Actual Visitor Count", "Attendance Status", "Attended At", "Attendance Notes"
];
var VALID_STATUSES = ["pending", "approved", "declined", "completed", "cancelled", "no_show"];
var MONTH_NAMES_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
var SHORT_MONTH_NAMES_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
var DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var SUPPORTED_DATE_FORMATS = [
  "DD/MM/YYYY", "DD-MM-YYYY", "DD.MM.YYYY", "D MMM YYYY",
  "D MMMM YYYY", "YYYY-MM-DD", "MMMM D, YYYY", "dddd, D MMMM YYYY"
];
var SUPPORTED_TIME_FORMATS = ["HH:mm", "HH.mm", "h:mm A"];
var DEFAULT_PURPOSE_LABELS = {
  silaturahmi: "Silaturahmi & Interaksi Kasih",
  donation: "Penyerahan Donasi Fisik",
  celebration: "Syukuran / Tasyakuran",
  volunteering: "Layanan Medis / Edukasi",
  other: "Lainnya"
};

function normalizeVisitPurposes_(value) {
  var defaults = Array.isArray(DEFAULT_CONFIG.visitPurposes) && DEFAULT_CONFIG.visitPurposes.length
    ? DEFAULT_CONFIG.visitPurposes
    : [
        { id: "silaturahmi", label: "Silaturahmi & Interaksi Kasih", description: "Bermain dan menyapa langsung bayi & balita di area panti." },
        { id: "donation", label: "Penyerahan Donasi Fisik", description: "Menyerahkan susu formula, popok bayi, sembako, atau pakaian." },
        { id: "celebration", label: "Syukuran / Tasyakuran", description: "Berbagi kebahagiaan syukuran ulang tahun / nazar keluarga." },
        { id: "volunteering", label: "Layanan Medis / Edukasi", description: "Pemeriksaan kesehatan, stimulasi tumbuh kembang anak." },
        { id: "other", label: "Lainnya", description: "Tujuan kunjungan lainnya." }
      ];
  if (!Array.isArray(value) || value.length === 0) return JSON.parse(JSON.stringify(defaults));
  var seen = {};
  var normalized = [];
  for (var i = 0; i < value.length; i++) {
    var item = value[i];
    if (!item || typeof item !== "object") continue;
    var label = String(item.label || "").trim();
    var id = String(item.id || "").trim();
    if (!id && label) {
      id = String(label)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
    }
    if (!id) id = "purpose-" + (normalized.length + 1);
    id = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("purpose-" + (normalized.length + 1));
    var baseId = id;
    var n = 2;
    while (seen[id]) id = baseId + "-" + (n++);
    seen[id] = true;

    var minVisitors;
    var maxVisitors;
    if (item.minVisitors !== null && item.minVisitors !== undefined && item.minVisitors !== "") {
      var minN = Math.floor(Number(item.minVisitors));
      if (isFinite(minN) && minN >= 1) minVisitors = Math.min(1000, minN);
    }
    if (item.maxVisitors !== null && item.maxVisitors !== undefined && item.maxVisitors !== "") {
      var maxN = Math.floor(Number(item.maxVisitors));
      if (isFinite(maxN) && maxN >= 1) maxVisitors = Math.min(1000, maxN);
    }
    if (minVisitors !== undefined && maxVisitors !== undefined && maxVisitors < minVisitors) {
      maxVisitors = minVisitors;
    }
    var extraInstructions = String(item.extraInstructions || "").trim().slice(0, 500);
    var approvalMode = String(item.approvalMode == null ? "" : item.approvalMode).trim();
    if (approvalMode !== "manual" && approvalMode !== "auto_confirm") approvalMode = "";

    var isPublished = !(item.isPublished === false || item.isPublished === "false");
    var out = {
      id: id,
      label: label || id,
      description: String(item.description || "").trim(),
      isPublished: isPublished
    };
    if (minVisitors !== undefined) out.minVisitors = minVisitors;
    if (maxVisitors !== undefined) out.maxVisitors = maxVisitors;
    if (item.requiresOrganization === true || item.requiresOrganization === "true") out.requiresOrganization = true;
    if (item.requiresDonationNotes === true || item.requiresDonationNotes === "true") out.requiresDonationNotes = true;
    if (extraInstructions) out.extraInstructions = extraInstructions;
    if (approvalMode) out.approvalMode = approvalMode;
    normalized.push(out);
  }
  return normalized.length ? normalized : JSON.parse(JSON.stringify(defaults));
}

function getValidPurposes_(config) {
  var purposes = normalizeVisitPurposes_((config || getSystemConfig_()).visitPurposes);
  var ids = [];
  for (var i = 0; i < purposes.length; i++) ids.push(purposes[i].id);
  return ids;
}

function getPurposeLabel_(purposeId, config) {
  var id = String(purposeId || "").trim();
  var purposes = normalizeVisitPurposes_((config || getSystemConfig_()).visitPurposes);
  for (var i = 0; i < purposes.length; i++) {
    if (purposes[i].id === id) return purposes[i].label;
  }
  if (DEFAULT_PURPOSE_LABELS[id]) return DEFAULT_PURPOSE_LABELS[id];
  return id || "";
}

