/* ================================ AUTH ================================= */

function getSessionTtlSeconds_(config) {
  try {
    var cfg = config || getSystemConfig_();
    var sec = cfg && cfg.securitySettings ? normalizeSecuritySettings_(cfg.securitySettings) : null;
    var hours = sec && Number(sec.sessionTimeoutHours);
    if (isFinite(hours) && hours > 0) return Math.min(72, Math.max(1, Math.floor(hours))) * 60 * 60;
  } catch (e) {}
  return SESSION_TTL_SECONDS;
}

function getSessionToken_(payload) {
  if (!payload) return "";
  return String(payload.token || payload.sessionToken || "");
}

function createLegacySession_(config, role) {
  var token = Utilities.getUuid().replace(/-/g, "");
  var ttl = getSessionTtlSeconds_(config);
  var cacheTtl = Math.min(21600, Math.max(60, ttl));
  var session = { type: "legacy", role: role === "viewer" ? "viewer" : "owner" };
  CacheService.getScriptCache().put(
    getSessionCacheKey_(token),
    JSON.stringify(session),
    cacheTtl
  );
  if (typeof registerSession_ === "function") registerSession_(token, session, ttl, {});
  return token;
}

function createUserSession_(config, user, role, meta) {
  var token = Utilities.getUuid().replace(/-/g, "");
  var ttl = getSessionTtlSeconds_(config);
  var permissions = role && Array.isArray(role.permissions) ? role.permissions : [];
  var session = {
    type: "user",
    userId: user.id,
    googleSubjectId: user.googleSubjectId || "",
    email: user.email,
    displayName: user.displayName || "",
    username: user.username || "",
    roleId: user.roleId || (role ? role.id : ""),
    roleName: role ? role.name : "",
    permissions: permissions,
    role: isSuperAdminRoleId_(user.roleId) || hasAnyWritePermission_(permissions) ? "owner" : "viewer"
  };
  var cacheTtl = Math.min(21600, Math.max(60, ttl));
  CacheService.getScriptCache().put(
    getSessionCacheKey_(token),
    JSON.stringify(session),
    cacheTtl
  );
  if (typeof registerSession_ === "function") registerSession_(token, session, ttl, meta || {});
  return token;
}

// Backward-compatible alias for existing callers.
function createSession_(config, role) {
  return createLegacySession_(config, role);
}

function getSession_(token) {
  if (!token) return null;
  var raw = CacheService.getScriptCache().get(getSessionCacheKey_(token));
  if (!raw) {
    if (typeof rehydrateUserSessionFromRegistry_ === "function") {
      var rehydrated = rehydrateUserSessionFromRegistry_(token);
      if (rehydrated) return rehydrated;
    }
    return null;
  }
  if (raw === "1") return { type: "legacy", role: "owner", permissions: [] };
  try {
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { type: "legacy", role: "owner", permissions: [] };
    if (parsed.type === "user") {
      parsed.permissions = Array.isArray(parsed.permissions) ? parsed.permissions : [];
      parsed.role = parsed.role === "viewer" ? "viewer" : "owner";
      return parsed;
    }
    return {
      type: "legacy",
      role: parsed.role === "viewer" ? "viewer" : "owner",
      permissions: []
    };
  } catch (e) {
    return { type: "legacy", role: "owner", permissions: [] };
  }
}

function isSuperAdminRoleId_(roleId) {
  return String(roleId || "") === "role_super_admin";
}

function hasAnyWritePermission_(permissions) {
  for (var i = 0; i < (permissions || []).length; i++) {
    var p = String(permissions[i] || "");
    if (p.indexOf(".view") === -1) return true;
  }
  return false;
}

/**
 * Legacy sessions stored the literal "1"; treat them as full owners so an
 * upgrade does not log anybody out.
 */
function getSessionRole_(token) {
  var session = getSession_(token);
  return session ? session.role : "";
}

function isValidSession_(token) {
  return getSession_(token) !== null;
}

function getSessionActor_(token) {
  var session = getSession_(token);
  if (!session) return null;
  if (session.type === "user") {
    return {
      userId: session.userId || "",
      googleSubjectId: session.googleSubjectId || "",
      email: session.email || "",
      displayName: session.displayName || "",
      username: session.username || "",
      roleId: session.roleId || "",
      roleName: session.roleName || ""
    };
  }
  return {
    userId: "",
    googleSubjectId: "",
    email: "",
    displayName: session.role === "viewer" ? "Admin (legacy viewer)" : "Admin (legacy)",
    username: "",
    roleId: session.role === "viewer" ? "legacy_viewer" : "legacy_owner",
    roleName: session.role === "viewer" ? "Legacy Viewer" : "Legacy Owner"
  };
}

function hasWriteAccess_(token) {
  var session = getSession_(token);
  if (!session) return false;
  if (session.type === "user") {
    // Owner-level legacy compatibility for existing callers: any non-view-only permission grants write in old checks.
    return session.role === "owner" || hasAnyWritePermission_(session.permissions);
  }
  return session.role === "owner";
}

function sessionHasPermission_(token, permission) {
  var session = getSession_(token);
  if (!session) return false;
  if (session.type !== "user") {
    // Legacy sessions: owner has full access, viewer has read-only style permissions.
    if (session.role === "owner") return true;
    return String(permission || "").indexOf(".view") !== -1 || String(permission || "").indexOf(".export") !== -1;
  }
  if (isSuperAdminRoleId_(session.roleId)) return true;
  return (session.permissions || []).indexOf(permission) !== -1;
}

function requirePermission_(token, permission) {
  var session = getSession_(token);
  if (!session) {
    logAccessDenied_(permission, "Sesi tidak valid");
    return { ok: false, response: authRequired_() };
  }
  if (session.type === "user") {
    var user = findAdminUserById_(session.userId);
    var role = user ? getRoleById_(user.roleId) : null;
    // Transient RBAC cache/sheet misses should not kick an active session out.
    if ((!user || (user.roleId && !role)) && typeof clearRbacCache_ === "function") {
      try { clearRbacCache_(); } catch (e) {}
      user = findAdminUserById_(session.userId);
      role = user ? getRoleById_(user.roleId) : null;
    }

    if (!user) {
      logAccessDenied_(permission, "Akun admin tidak ditemukan");
      return { ok: false, response: authRequired_("Akun admin tidak ditemukan.") };
    }
    if (user.status !== "active") {
      logAccessDenied_(permission, "Akun dinonaktifkan");
      return { ok: false, response: forbidden_("Akun admin dinonaktifkan.") };
    }

    var perms = role && Array.isArray(role.permissions) ? role.permissions : [];
    if (!isSuperAdminRoleId_(user.roleId) && perms.indexOf(permission) === -1) {
      logAccessDenied_(permission, "Izin tidak dimiliki");
      return { ok: false, response: forbidden_("Anda tidak memiliki izin untuk tindakan ini.") };
    }
    // Re-read the role on every request so permission changes apply immediately.
    session.permissions = perms;
    session.roleName = role ? role.name : session.roleName;
    session.roleId = user.roleId;
    return { ok: true, session: session, user: user, role: role };
  }
  // Legacy session fallback
  if (!sessionHasPermission_(token, permission)) {
    logAccessDenied_(permission, "Sesi legacy tidak memiliki izin");
    return { ok: false, response: forbidden_("Anda tidak memiliki izin untuk tindakan ini.") };
  }
  return { ok: true, session: session, user: null, role: null };
}

function logAccessDenied_(permission, reason) {
  try {
    appendLog_(
      "AUTH_ACCESS_DENIED",
      "System",
      "Akses ditolak untuk izin " + String(permission || "-") + (reason ? " (" + reason + ")" : ""),
      "",
      "failed"
    );
  } catch (e) {
    // Never let audit logging break authorization.
  }
}

function writeAccessRequired_() {
  return forbidden_("Akun ini hanya memiliki akses baca. Hubungi pemilik sistem untuk melakukan perubahan.");
}

function forbidden_(message) {
  return jsonResponse_({
    success: false,
    code: "FORBIDDEN",
    error: message || "Anda tidak memiliki izin untuk tindakan ini."
  });
}

function authRequired_(message) {
  return jsonResponse_({
    success: false,
    code: "AUTH_REQUIRED",
    error: message || "Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali."
  });
}

/* ============================== CONFIG ================================= */

function upsertSettingRow_(sheet, key, value, description) {
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(key)) {
      sheet.getRange(i + 1, 2).setValue(value);
      if (description !== undefined) sheet.getRange(i + 1, 3).setValue(description);
      sheet.getRange(i + 1, 4).setValue(new Date());
      return;
    }
  }
  sheet.appendRow([key, value, description || "", new Date()]);
}

/**
 * Reads the Settings sheet into a `key -> { value, lastUpdated }` map.
 * One sheet read per call keeps the chunked helpers cheap.
 */
function readSettingsMap_() {
  var sheet = getSettingsSheet_();
  var data = sheet.getDataRange().getValues();
  var map = {};
  for (var i = 1; i < data.length; i++) {
    var key = String(data[i][0] || "");
    if (!key) continue;
    var raw = data[i][1];
    map[key] = {
      value: raw === null || raw === undefined ? "" : String(raw),
      lastUpdated: data[i][3] || null
    };
  }
  return map;
}

/** Joins `<KEY>` with `<KEY>__PART2`, `<KEY>__PART3`, ... written by writeSettingValue_. */
function readSettingValue_(map, key) {
  var entry = map[key];
  if (!entry) return null;
  var value = entry.value;
  for (var part = 2; part <= SETTINGS_MAX_CHUNKS; part++) {
    var chunk = map[key + SETTINGS_CHUNK_SUFFIX + part];
    if (!chunk) break;
    value += chunk.value;
  }
  return value;
}

/**
 * Writes a settings value of any length. Values longer than SETTINGS_CHUNK_SIZE
 * are spread over consecutive `__PARTn` rows because a single Sheets cell can
 * hold at most 50,000 characters. `save_config` therefore never fails on size.
 */
function writeSettingValue_(sheet, key, value, description) {
  var text = value === null || value === undefined ? "" : String(value);
  var parts = [];
  for (var offset = 0; offset < text.length; offset += SETTINGS_CHUNK_SIZE) {
    parts.push(text.substring(offset, offset + SETTINGS_CHUNK_SIZE));
  }
  if (parts.length === 0) parts.push("");

  upsertSettingRow_(sheet, key, parts[0], description);
  for (var p = 1; p < parts.length; p++) {
    upsertSettingRow_(
      sheet,
      key + SETTINGS_CHUNK_SUFFIX + (p + 1),
      parts[p],
      description + " (bagian " + (p + 1) + ")"
    );
  }

  // Remove leftovers when a value shrinks from e.g. 3 chunks to 1.
  var data = sheet.getDataRange().getValues();
  var prefix = key + SETTINGS_CHUNK_SUFFIX;
  for (var i = data.length - 1; i >= 1; i--) {
    var existing = String(data[i][0] || "");
    if (existing.indexOf(prefix) !== 0) continue;
    var index = Number(existing.substring(prefix.length));
    if (!isFinite(index) || index >= parts.length + 1) sheet.deleteRow(i + 1);
  }
}

function getSystemConfig_() {
  var parsed = null;
  var lastUpdated = null;
  try {
    var map = readSettingsMap_();
    var configRaw = readSettingValue_(map, SETTINGS_CONFIG_KEY);
    if (configRaw !== null) {
      try {
        parsed = JSON.parse(configRaw || "{}");
      } catch (e) {
        Logger.log("Konfigurasi tersimpan tidak valid: " + e.toString());
        parsed = null;
      }
      lastUpdated = map[SETTINGS_CONFIG_KEY].lastUpdated;
    }

    for (var key in map) {
      if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
      if (key.indexOf(SETTINGS_EMAIL_TEMPLATE_PREFIX) !== 0) continue;
      var templateKey = key.substring(SETTINGS_EMAIL_TEMPLATE_PREFIX.length);
      if (templateKey.indexOf(SETTINGS_CHUNK_SUFFIX) !== -1) continue;
      try {
        var templateValue = JSON.parse(readSettingValue_(map, key) || "{}");
        if (!parsed) parsed = {};
        if (!parsed.emailTemplates || typeof parsed.emailTemplates !== "object") parsed.emailTemplates = {};
        parsed.emailTemplates[templateKey] = templateValue;
      } catch (tplErr) {
        Logger.log("Template email tersimpan tidak valid (" + templateKey + "): " + tplErr.toString());
      }
    }
  } catch (err) {
    Logger.log("getSystemConfig_ warning: " + err.toString());
  }

  var merged = mergeConfig_(DEFAULT_CONFIG, parsed || {});
  merged.visitPurposes = normalizeVisitPurposes_(merged.visitPurposes);
  merged.visitorFormPolicy = normalizeVisitorFormPolicy_(merged.visitorFormPolicy);
  merged.approvalWorkflow = normalizeApprovalWorkflow_(merged.approvalWorkflow);
  merged.notificationSettings = normalizeNotificationSettings_(merged.notificationSettings, merged);
  merged.calendarSettings = normalizeCalendarEventSettings_(merged.calendarSettings, merged);
  merged.publicContent = normalizePublicContent_(merged.publicContent);
  merged.automationSettings = normalizeAutomationSettings_(merged.automationSettings, merged);
  merged.securitySettings = normalizeSecuritySettings_(merged.securitySettings);
  if (merged.notificationSettings) {
    merged.emailNotificationVisitor = merged.notificationSettings.visitorEnabled !== false;
    merged.emailNotificationAdmin = merged.notificationSettings.adminEnabled !== false;
  }
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.operatingHoursByDay = normalizeOperatingHoursByDay_(merged.operatingHoursByDay);
  merged.recurringBlockedDates = normalizeRecurringBlockedDates_(merged.recurringBlockedDates);
  merged.specialEventDays = normalizeSpecialEventDays_(merged.specialEventDays);
  merged.dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers_(merged.dateSpecificTimeSlotBlockers);
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
  merged.capacityThresholds = normalizeCapacityThresholds_(merged.capacityThresholds);
  merged.timezone = normalizeTimezone_(merged.timezone);
  merged.timezone = normalizeTimezone_(merged.timezone);
  // Older Settings rows may not have updatedAt inside the JSON. Fall back to
  // the row's "Last Updated" cell so the public client can still tell that the
  // sheet config is newer than its local cache.
  var hasValidTimestamp = merged.updatedAt && !isNaN(new Date(merged.updatedAt).getTime());
  if (!hasValidTimestamp && lastUpdated) {
    var fallbackDate = new Date(lastUpdated);
    if (!isNaN(fallbackDate.getTime())) merged.updatedAt = fallbackDate.toISOString();
  }
  return merged;
}

function compactConfigForStorage_(config) {
  var storable = {};
  var key;
  for (key in config) {
    if (Object.prototype.hasOwnProperty.call(config, key)) storable[key] = config[key];
  }

  // Email templates are stored in dedicated Settings rows (one per template)
  // to avoid exceeding the 50,000 character limit of a single sheet cell.
  delete storable.emailTemplates;

  // Drop values equal to defaults to keep the main config row compact.
  if (storable.googleSheetWebhookUrl === DEFAULT_CONFIG.googleSheetWebhookUrl) {
    delete storable.googleSheetWebhookUrl;
  }
  if (storable.googleSheetId === DEFAULT_CONFIG.googleSheetId) {
    delete storable.googleSheetId;
  }
  if (storable.googleOAuthClientId === DEFAULT_CONFIG.googleOAuthClientId) {
    delete storable.googleOAuthClientId;
  }
  try {
    if (JSON.stringify(storable.visitPurposes || []) === JSON.stringify(DEFAULT_CONFIG.visitPurposes || [])) {
      delete storable.visitPurposes;
    }
  } catch (e) {
    // Keep visitPurposes if comparison fails.
  }
  try {
    if (JSON.stringify(storable.timeSlotBlockers || []) === JSON.stringify(DEFAULT_CONFIG.timeSlotBlockers || [])) {
      delete storable.timeSlotBlockers;
    }
  } catch (e) {
    // Keep timeSlotBlockers if comparison fails.
  }
  try {
    if (JSON.stringify(storable.dateSpecificTimeSlotBlockers || []) === JSON.stringify(DEFAULT_CONFIG.dateSpecificTimeSlotBlockers || [])) {
      delete storable.dateSpecificTimeSlotBlockers;
    }
  } catch (e) {}
  try {
    if (normalizeTimezone_(storable.timezone) === normalizeTimezone_(DEFAULT_CONFIG.timezone)) {
      delete storable.timezone;
    }
  } catch (e) {}
  try {
    if (JSON.stringify(storable.operatingHoursByDay || {}) === JSON.stringify(DEFAULT_CONFIG.operatingHoursByDay || {})) {
      delete storable.operatingHoursByDay;
    }
  } catch (e) {
    // Keep operatingHoursByDay if comparison fails.
  }
  try {
    if (JSON.stringify(storable.recurringBlockedDates || []) === JSON.stringify(DEFAULT_CONFIG.recurringBlockedDates || [])) {
      delete storable.recurringBlockedDates;
    }
  } catch (e) {
    // Keep recurringBlockedDates if comparison fails.
  }
  try {
    if (JSON.stringify(storable.visitorFormPolicy || {}) === JSON.stringify(DEFAULT_CONFIG.visitorFormPolicy || {})) {
      delete storable.visitorFormPolicy;
    }
  } catch (e) {
    // Keep visitorFormPolicy if comparison fails.
  }
  try {
    if (JSON.stringify(storable.approvalWorkflow || {}) === JSON.stringify(DEFAULT_CONFIG.approvalWorkflow || {})) {
      delete storable.approvalWorkflow;
    }
  } catch (e) {
    // Keep approvalWorkflow if comparison fails.
  }
  try { if (JSON.stringify(storable.notificationSettings || {}) === JSON.stringify(DEFAULT_CONFIG.notificationSettings || {})) delete storable.notificationSettings; } catch (e) {}
  try { if (JSON.stringify(storable.calendarSettings || {}) === JSON.stringify(DEFAULT_CONFIG.calendarSettings || {})) delete storable.calendarSettings; } catch (e) {}
  try { if (JSON.stringify(storable.publicContent || {}) === JSON.stringify(DEFAULT_CONFIG.publicContent || {})) delete storable.publicContent; } catch (e) {}
  try { if (JSON.stringify(storable.automationSettings || {}) === JSON.stringify(DEFAULT_CONFIG.automationSettings || {})) delete storable.automationSettings; } catch (e) {}
  try { if (JSON.stringify(storable.securitySettings || {}) === JSON.stringify(DEFAULT_CONFIG.securitySettings || {})) delete storable.securitySettings; } catch (e) {}
  try {
    if (JSON.stringify(storable.operationPolicies || {}) === JSON.stringify(DEFAULT_CONFIG.operationPolicies || {})) {
      delete storable.operationPolicies;
    }
  } catch (e) {
    // Keep operationPolicies if comparison fails.
  }
  try {
    if (normalizeCompletionMode_(storable.completionMode) === normalizeCompletionMode_(DEFAULT_CONFIG.completionMode)) {
      delete storable.completionMode;
    }
  } catch (e) {
    // Keep completionMode if comparison fails.
  }
  try {
    var defaultAdvance = normalizeMaxBookingAdvanceDays_(DEFAULT_CONFIG.maxBookingAdvanceDays);
    if (normalizeMaxBookingAdvanceDays_(storable.maxBookingAdvanceDays) === defaultAdvance) {
      delete storable.maxBookingAdvanceDays;
    }
  } catch (e) {
    // Keep maxBookingAdvanceDays if comparison fails.
  }
  try {
    if (JSON.stringify(normalizeCapacityThresholds_(storable.capacityThresholds)) === JSON.stringify(normalizeCapacityThresholds_(DEFAULT_CONFIG.capacityThresholds))) {
      delete storable.capacityThresholds;
    }
  } catch (e) {
    // Keep capacityThresholds if comparison fails.
  }

  return storable;
}

function saveSystemConfig_(config) {
  var merged = mergeConfig_(DEFAULT_CONFIG, config || {});
  merged.operatingDays = normalizeOperatingDays_(merged.operatingDays);
  merged.visitPurposes = normalizeVisitPurposes_(merged.visitPurposes);
  merged.visitorFormPolicy = normalizeVisitorFormPolicy_(merged.visitorFormPolicy);
  merged.approvalWorkflow = normalizeApprovalWorkflow_(merged.approvalWorkflow);
  merged.notificationSettings = normalizeNotificationSettings_(merged.notificationSettings, merged);
  merged.calendarSettings = normalizeCalendarEventSettings_(merged.calendarSettings, merged);
  merged.publicContent = normalizePublicContent_(merged.publicContent);
  merged.automationSettings = normalizeAutomationSettings_(merged.automationSettings, merged);
  merged.securitySettings = normalizeSecuritySettings_(merged.securitySettings);
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers_(merged.dateSpecificTimeSlotBlockers);
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
  merged.capacityThresholds = normalizeCapacityThresholds_(merged.capacityThresholds);
  merged.updatedAt = new Date().toISOString();

  var storable = compactConfigForStorage_(merged);
  var sheet = getSettingsSheet_();

  // Chunked write: a payload larger than one cell is spread over __PARTn rows,
  // so an oversized legacy value can still be replaced successfully.
  writeSettingValue_(
    sheet,
    SETTINGS_CONFIG_KEY,
    JSON.stringify(storable),
    "System configuration JSON (without email template bodies)"
  );

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "cancellation", "rejectionNotification", "visitReminder", "thankYouNote"];
  var templates = merged.emailTemplates || {};
  for (var i = 0; i < templateKeys.length; i++) {
    var templateKey = templateKeys[i];
    var template = templates[templateKey] || (DEFAULT_CONFIG.emailTemplates && DEFAULT_CONFIG.emailTemplates[templateKey]) || {};
    writeSettingValue_(
      sheet,
      SETTINGS_EMAIL_TEMPLATE_PREFIX + templateKey,
      JSON.stringify(template),
      "Email template: " + templateKey
    );
  }

  return merged;
}

/**
 * Google Sheets cells and older localStorage payloads can store day numbers as
 * strings ("0", "2"). `indexOf(2)` never matches "2", which makes every day
 * look closed. Normalize to unique integers between 0 (Sunday) and 6 (Saturday).
 */
function normalizeOperatingDays_(value) {
  var days = [];
  if (!Array.isArray(value)) return days;

  for (var i = 0; i < value.length; i++) {
    var day = Number(value[i]);
    if (isFinite(day) && day >= 0 && day <= 6 && Math.floor(day) === day) {
      if (days.indexOf(day) === -1) days.push(day);
    }
  }

  days.sort(function (a, b) { return a - b; });
  return days;
}

/** Rejects unknown display formats so a bad value never breaks emails. */
function normalizeDateFormat_(value) {
  var format = String(value || "").trim();
  return SUPPORTED_DATE_FORMATS.indexOf(format) === -1 ? "D MMMM YYYY" : format;
}

function normalizeTimeFormat_(value) {
  var format = String(value || "").trim();
  return SUPPORTED_TIME_FORMATS.indexOf(format) === -1 ? "HH:mm" : format;
}

function normalizeTimezone_(value) {
  var tz = String(value || "").trim().toUpperCase();
  if (tz === "GMT+7" || tz === "UTC+7" || tz === "ASIA/JAKARTA") return "WIB";
  if (tz === "GMT+8" || tz === "UTC+8" || tz === "ASIA/MAKASSAR") return "WITA";
  if (tz === "GMT+9" || tz === "UTC+9" || tz === "ASIA/JAYAPURA") return "WIT";
  if (["WIB", "WITA", "WIT"].indexOf(tz) !== -1) return tz;
  return "WIB";
}

function normalizeBookingCodePrefix_(value) {
  var prefix = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return prefix || "RANS";
}

function normalizeConfirmationCodePrefix_(value) {
  var prefix = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return prefix || "KNF";
}

function normalizeMaxBookingAdvanceDays_(value) {
  var n = Number(value);
  if (!isFinite(n)) n = Number(DEFAULT_CONFIG.maxBookingAdvanceDays);
  if (!isFinite(n)) n = 90;
  n = Math.floor(n);
  if (n < 1) n = 1;
  if (n > 365) n = 365;
  return n;
}

function normalizeCapacityThresholds_(value) {
  var defaults = (DEFAULT_CONFIG && DEFAULT_CONFIG.capacityThresholds) || { moderateAt: 60, nearlyFullAt: 80, fullAt: 100 };
  var raw = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  function clamp(n, fallback) {
    var num = Math.floor(Number(n));
    if (!isFinite(num)) return fallback;
    if (num < 1) num = 1;
    if (num > 100) num = 100;
    return num;
  }
  var moderateAt = clamp(raw.moderateAt, defaults.moderateAt);
  var nearlyFullAt = clamp(raw.nearlyFullAt, defaults.nearlyFullAt);
  var fullAt = clamp(raw.fullAt, defaults.fullAt);
  if (moderateAt >= nearlyFullAt) moderateAt = Math.max(1, nearlyFullAt - 1);
  if (nearlyFullAt >= fullAt) nearlyFullAt = Math.max(moderateAt + 1, fullAt - 1);
  if (moderateAt >= nearlyFullAt) moderateAt = Math.max(1, nearlyFullAt - 1);
  return { moderateAt: moderateAt, nearlyFullAt: nearlyFullAt, fullAt: fullAt };
}

function normalizeCompletionMode_(value) {
  return String(value || "") === "manual" ? "manual" : "automatic";
}

function normalizeTimeHHmm_(value) {
  var text = String(value || "").trim();
  var match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return "";
  var hh = Math.min(23, Math.max(0, Number(match[1])));
  var mm = Math.min(59, Math.max(0, Number(match[2])));
  return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
}

function slugifyBlockerId_(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function normalizeTimeSlotBlockers_(value, legacyStart, legacyEnd) {
  var defaults = Array.isArray(DEFAULT_CONFIG.timeSlotBlockers) && DEFAULT_CONFIG.timeSlotBlockers.length
    ? DEFAULT_CONFIG.timeSlotBlockers
    : [{ id: "istirahat-balita", label: "Istirahat & Makan Siang Balita", startTime: "11:00", endTime: "13:00" }];

  function normalizeList(arr) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (!item || typeof item !== "object") continue;
      var label = String(item.label || "").trim() || "Waktu Tidak Tersedia";
      var id = String(item.id || "").trim() || slugifyBlockerId_(label) || ("blocker-" + (out.length + 1));
      id = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("blocker-" + (out.length + 1));
      var baseId = id;
      var n = 2;
      while (seen[id]) id = baseId + "-" + (n++);
      seen[id] = true;
      var startTime = normalizeTimeHHmm_(item.startTime || item.start);
      var endTime = normalizeTimeHHmm_(item.endTime || item.end);
      if (!startTime || !endTime) continue;
      if (timeToMinutes_(startTime) >= timeToMinutes_(endTime)) continue;
      out.push({ id: id, label: label, startTime: startTime, endTime: endTime });
    }
    return out;
  }

  if (Array.isArray(value)) {
    return normalizeList(value);
  }

  var legacyS = normalizeTimeHHmm_(legacyStart);
  var legacyE = normalizeTimeHHmm_(legacyEnd);
  if (legacyS && legacyE && timeToMinutes_(legacyS) < timeToMinutes_(legacyE)) {
    return [{
      id: (defaults[0] && defaults[0].id) || "istirahat-balita",
      label: (defaults[0] && defaults[0].label) || "Istirahat & Makan Siang Balita",
      startTime: legacyS,
      endTime: legacyE
    }];
  }

  return JSON.parse(JSON.stringify(defaults));
}

function normalizeDateSpecificTimeSlotBlockers_(value) {
  if (!Array.isArray(value)) return [];
  var seen = {};
  var out = [];
  for (var i = 0; i < value.length; i++) {
    var item = value[i];
    if (!item || typeof item !== "object") continue;
    var date = String(item.date || "").trim().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    var startTime = normalizeTimeHHmm_(item.startTime || item.start);
    var endTime = normalizeTimeHHmm_(item.endTime || item.end);
    if (!startTime || !endTime) continue;
    if (timeToMinutes_(startTime) >= timeToMinutes_(endTime)) continue;
    var reason = String(item.reason || item.label || "").trim() || "Waktu Tidak Tersedia";
    var id = String(item.id || "").trim() || slugifyBlockerId_(date + "-" + startTime + "-" + endTime) || ("date-blocker-" + (out.length + 1));
    id = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("date-blocker-" + (out.length + 1));
    var baseId = id; var n = 2;
    while (seen[id]) id = baseId + "-" + (n++);
    seen[id] = true;
    out.push({ id: id, date: date, startTime: startTime, endTime: endTime, reason: reason });
  }
  return out;
}

function normalizeOperationPolicies_(value) {
  var defaults = DEFAULT_CONFIG.operationPolicies || {
    blockedSlotOverride: { enabled: false, allow: "admin", enforceSlotCapacity: false, enforceDailyCapacity: false },
    leadTimeOverride: { allowAdmin: false },
    slotCapacityOverride: { allowAdmin: false },
    dailyCapacityOverride: { allowAdmin: false }
  };
  defaults = JSON.parse(JSON.stringify(defaults));
  if (!value || typeof value !== "object") return defaults;
  var raw = value || {};
  var b = raw.blockedSlotOverride && typeof raw.blockedSlotOverride === "object" ? raw.blockedSlotOverride : {};
  var allowRaw = String(b.allow != null ? b.allow : defaults.blockedSlotOverride.allow);
  var allow = (allowRaw === "none" || allowRaw === "public" || allowRaw === "admin" || allowRaw === "both")
    ? allowRaw
    : defaults.blockedSlotOverride.allow;

  var lead = raw.leadTimeOverride && typeof raw.leadTimeOverride === "object" ? raw.leadTimeOverride : {};
  var slotCap = raw.slotCapacityOverride && typeof raw.slotCapacityOverride === "object" ? raw.slotCapacityOverride : {};
  var dayCap = raw.dailyCapacityOverride && typeof raw.dailyCapacityOverride === "object" ? raw.dailyCapacityOverride : {};

  return {
    blockedSlotOverride: {
      enabled: b.enabled === true || b.enabled === "true",
      allow: allow,
      enforceSlotCapacity: b.enforceSlotCapacity === true || b.enforceSlotCapacity === "true",
      enforceDailyCapacity: b.enforceDailyCapacity === true || b.enforceDailyCapacity === "true"
    },
    leadTimeOverride: { allowAdmin: lead.allowAdmin === true || lead.allowAdmin === "true" },
    slotCapacityOverride: { allowAdmin: slotCap.allowAdmin === true || slotCap.allowAdmin === "true" },
    dailyCapacityOverride: { allowAdmin: dayCap.allowAdmin === true || dayCap.allowAdmin === "true" }
  };
}

function normalizeVisitorFormPolicy_(value) {
  var defaults = (DEFAULT_CONFIG && DEFAULT_CONFIG.visitorFormPolicy) || {
    organization: "optional",
    donationNotes: "optional",
    preventDuplicateSubmissions: true,
    duplicateSubmissionScope: "email_date"
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return JSON.parse(JSON.stringify(defaults));
  }
  var raw = value || {};
  function normReq(v, fb) {
    var s = String(v == null ? "" : v).trim();
    return (s === "required" || s === "optional" || s === "hidden") ? s : fb;
  }
  function normScope(v) {
    var s = String(v == null ? "" : v).trim();
    return (s === "email_slot" || s === "whatsapp_date") ? s : "email_date";
  }
  var prevent = defaults.preventDuplicateSubmissions;
  if (raw.preventDuplicateSubmissions !== undefined) {
    prevent = raw.preventDuplicateSubmissions === true || raw.preventDuplicateSubmissions === "true";
  }
  return {
    organization: normReq(raw.organization, defaults.organization || "optional"),
    donationNotes: normReq(raw.donationNotes, defaults.donationNotes || "optional"),
    preventDuplicateSubmissions: prevent,
    duplicateSubmissionScope: normScope(raw.duplicateSubmissionScope || defaults.duplicateSubmissionScope)
  };
}

function normalizeApprovalWorkflow_(value) {
  var defaults = (DEFAULT_CONFIG && DEFAULT_CONFIG.approvalWorkflow) || {
    autoApproveConditions: { enabled: false, allowedPurposeIds: [], allowedDays: [] },
    requireDeclineReason: false,
    requireCancelReason: false,
    allowCancelApproved: true,
    pendingSlaNotifyHours: 0
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return JSON.parse(JSON.stringify(defaults));
  }
  var raw = value || {};
  var condRaw = raw.autoApproveConditions && typeof raw.autoApproveConditions === "object" && !Array.isArray(raw.autoApproveConditions)
    ? raw.autoApproveConditions
    : {};

  var maxVisitorCount;
  if (condRaw.maxVisitorCount !== null && condRaw.maxVisitorCount !== undefined && condRaw.maxVisitorCount !== "") {
    var mv = Math.floor(Number(condRaw.maxVisitorCount));
    if (isFinite(mv) && mv > 0) maxVisitorCount = Math.min(100000, mv);
  }

  var allowedPurposeIds = [];
  if (Array.isArray(condRaw.allowedPurposeIds)) {
    var seenP = {};
    for (var pi = 0; pi < condRaw.allowedPurposeIds.length; pi++) {
      var pid = String(condRaw.allowedPurposeIds[pi] || "").trim();
      if (pid && !seenP[pid]) { seenP[pid] = true; allowedPurposeIds.push(pid); }
    }
  }

  var allowedDays = [];
  if (Array.isArray(condRaw.allowedDays)) {
    var seenD = {};
    for (var di = 0; di < condRaw.allowedDays.length; di++) {
      var dv = Math.floor(Number(condRaw.allowedDays[di]));
      if (isFinite(dv) && dv >= 0 && dv <= 6 && !seenD[dv]) { seenD[dv] = true; allowedDays.push(dv); }
    }
    allowedDays.sort(function (a, b) { return a - b; });
  }

  var pendingSla = 0;
  if (raw.pendingSlaNotifyHours !== null && raw.pendingSlaNotifyHours !== undefined && raw.pendingSlaNotifyHours !== "") {
    var sla = Math.floor(Number(raw.pendingSlaNotifyHours));
    if (isFinite(sla) && sla >= 0) pendingSla = Math.min(100000, sla);
  }

  var cond = {
    enabled: condRaw.enabled === true || condRaw.enabled === "true",
    allowedPurposeIds: allowedPurposeIds,
    allowedDays: allowedDays
  };
  if (maxVisitorCount !== undefined) cond.maxVisitorCount = maxVisitorCount;

  return {
    autoApproveConditions: cond,
    requireDeclineReason: raw.requireDeclineReason === true || raw.requireDeclineReason === "true",
    requireCancelReason: raw.requireCancelReason === true || raw.requireCancelReason === "true",
    allowCancelApproved: raw.allowCancelApproved === undefined ? (defaults.allowCancelApproved !== false) : (raw.allowCancelApproved === true || raw.allowCancelApproved === "true"),
    pendingSlaNotifyHours: pendingSla,
    publicSelfServiceEnabled: raw.publicSelfServiceEnabled === undefined ? (defaults.publicSelfServiceEnabled === true) : (raw.publicSelfServiceEnabled === true || raw.publicSelfServiceEnabled === "true"),
    publicCancelEnabled: raw.publicCancelEnabled === undefined ? (defaults.publicCancelEnabled !== false) : (raw.publicCancelEnabled === true || raw.publicCancelEnabled === "true"),
    publicRescheduleEnabled: raw.publicRescheduleEnabled === undefined ? (defaults.publicRescheduleEnabled !== false) : (raw.publicRescheduleEnabled === true || raw.publicRescheduleEnabled === "true")
  };
}

function getEffectiveBaseApprovalMode_(config, purposeId) {
  var purposes = normalizeVisitPurposes_(config.visitPurposes);
  var selected = null;
  for (var i = 0; i < purposes.length; i++) {
    if (purposes[i].id === String(purposeId || "").trim()) { selected = purposes[i]; break; }
  }
  var mode = selected ? String(selected.approvalMode || "").trim() : "";
  if (mode === "manual" || mode === "auto_confirm") return mode;
  return String(config.approvalMode || "manual") === "auto_confirm" ? "auto_confirm" : "manual";
}

function matchesAutoApproveConditions_(config, input) {
  var workflow = normalizeApprovalWorkflow_(config.approvalWorkflow);
  var cond = workflow.autoApproveConditions || {};
  if (!cond.enabled) return false;

  if (cond.maxVisitorCount !== undefined && cond.maxVisitorCount > 0) {
    if ((Number(input.visitorCount) || 0) > cond.maxVisitorCount) return false;
  }
  if (cond.allowedPurposeIds && cond.allowedPurposeIds.length > 0) {
    var pid = String(input.purpose || "").trim();
    var okPurpose = false;
    for (var i = 0; i < cond.allowedPurposeIds.length; i++) {
      if (cond.allowedPurposeIds[i] === pid) { okPurpose = true; break; }
    }
    if (!okPurpose) return false;
  }
  if (cond.allowedDays && cond.allowedDays.length > 0) {
    var parts = String(input.visitDate || "").split("-");
    if (parts.length !== 3) return false;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return false;
    var dow = d.getDay();
    var okDay = false;
    for (var j = 0; j < cond.allowedDays.length; j++) {
      if (Number(cond.allowedDays[j]) === dow) { okDay = true; break; }
    }
    if (!okDay) return false;
  }
  return true;
}

function resolveInitialBookingStatus_(config, input) {
  if (matchesAutoApproveConditions_(config, input)) return "approved";
  var base = getEffectiveBaseApprovalMode_(config, input.purpose);
  return base === "auto_confirm" ? "approved" : "pending";
}

function canTransitionBookingStatus_(config, currentStatus, nextStatus, adminNotes) {
  var notes = String(adminNotes == null ? "" : adminNotes).trim();
  if (String(currentStatus || "") === String(nextStatus || "")) return { ok: true };
  var workflow = normalizeApprovalWorkflow_(config.approvalWorkflow);
  if (nextStatus === "declined" && workflow.requireDeclineReason && !notes) {
    return { ok: false, error: "Catatan/alasan wajib diisi saat menolak reservasi." };
  }
  if (nextStatus === "cancelled" && workflow.requireCancelReason && !notes) {
    return { ok: false, error: "Catatan/alasan wajib diisi saat membatalkan reservasi." };
  }
  if (currentStatus === "approved" && nextStatus === "cancelled" && workflow.allowCancelApproved === false) {
    return { ok: false, error: "Reservasi yang sudah disetujui tidak dapat dibatalkan berdasarkan kebijakan saat ini." };
  }
  return { ok: true };
}

function normalizeOperatingHoursByDay_(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  var result = {};
  for (var day = 0; day <= 6; day++) {
    var key = String(day);
    var entry = value[key];
    if (!entry || typeof entry !== "object") continue;
    var start = normalizeTimeHHmm_(entry.start);
    var end = normalizeTimeHHmm_(entry.end);
    if (!start || !end) continue;
    if (timeToMinutes_(start) >= timeToMinutes_(end)) continue;
    result[key] = { start: start, end: end };
  }
  return result;
}

function getEffectiveOperatingHoursForDay_(dayOfWeek, config) {
  var globalStart = normalizeTimeHHmm_(config.operatingHoursStart) || "09:00";
  var globalEnd = normalizeTimeHHmm_(config.operatingHoursEnd) || "16:30";
  var byDay = config.operatingHoursByDay && typeof config.operatingHoursByDay === "object"
    ? config.operatingHoursByDay
    : {};
  var override = byDay[String(dayOfWeek)];
  if (override && typeof override === "object") {
    var start = normalizeTimeHHmm_(override.start);
    var end = normalizeTimeHHmm_(override.end);
    if (start && end && timeToMinutes_(start) < timeToMinutes_(end)) {
      return { start: start, end: end };
    }
  }
  return { start: globalStart, end: globalEnd };
}

function normalizeRecurringBlockedDates_(value) {
  if (!Array.isArray(value)) return [];
  var seen = {};
  var result = [];
  for (var i = 0; i < value.length; i++) {
    var raw = value[i];
    if (!raw || typeof raw !== "object") continue;
    var type = String(raw.type || "").trim();
    var id = String(raw.id || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("recurring-" + (i + 1));
    var baseId = id;
    var n = 2;
    while (seen[id]) id = baseId + "-" + (n++);
    var reason = String(raw.reason || "").trim().slice(0, 120) || "Agenda internal berulang";
    var months;
    if (Array.isArray(raw.months) && raw.months.length > 0) {
      var mset = {};
      var mlist = [];
      for (var mi = 0; mi < raw.months.length; mi++) {
        var mv = Math.floor(Number(raw.months[mi]));
        if (isFinite(mv) && mv >= 1 && mv <= 12 && !mset[mv]) {
          mset[mv] = true;
          mlist.push(mv);
        }
      }
      mlist.sort(function (a, b) { return a - b; });
      if (mlist.length > 0) months = mlist;
    }

    if (type === "day_of_month") {
      var day = Math.floor(Number(raw.day));
      if (!isFinite(day) || day < 1 || day > 31) continue;
      seen[id] = true;
      var ruleDom = { id: id, type: "day_of_month", day: day, reason: reason };
      if (months) ruleDom.months = months;
      result.push(ruleDom);
      continue;
    }

    if (type === "nth_weekday") {
      var weekday = Math.floor(Number(raw.weekday));
      var nth = Math.floor(Number(raw.nth));
      if (!isFinite(weekday) || weekday < 0 || weekday > 6) continue;
      if (!isFinite(nth) || nth === 0 || nth < -1 || nth > 5) continue;
      seen[id] = true;
      var ruleNth = { id: id, type: "nth_weekday", weekday: weekday, nth: nth, reason: reason };
      if (months) ruleNth.months = months;
      result.push(ruleNth);
    }
  }
  return result;
}

function normalizeSpecialEventDays_(value) {
  if (!Array.isArray(value)) return [];
  var seenIds = {};
  var seenDates = {};
  var result = [];
  for (var i = 0; i < value.length; i++) {
    var raw = value[i];
    if (!raw || typeof raw !== "object") continue;
    var date = String(raw.date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (seenDates[date]) continue;
    var title = String(raw.title || "").trim().slice(0, 120);
    var purposeId = String(raw.purposeId || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
    if (!title || !purposeId) continue;
    var coverage = raw.coverage === "time_window" ? "time_window" : "full_day";
    var startTime = normalizeTimeHHmm_(raw.startTime);
    var endTime = normalizeTimeHHmm_(raw.endTime);
    var hasValidWindow = !!(startTime && endTime && timeToMinutes_(startTime) < timeToMinutes_(endTime));
    if (coverage === "time_window" && !hasValidWindow) continue;

    var id = String(raw.id || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || ("event-" + date + "-" + (i + 1));
    var baseId = id;
    var n = 2;
    while (seenIds[id]) { id = baseId + "-" + n; n++; }
    seenIds[id] = true;
    seenDates[date] = true;
    var ev = {
      id: id,
      date: date,
      title: title,
      purposeId: purposeId,
      isPublished: raw.isPublished !== false,
      coverage: coverage
    };
    var description = String(raw.description || "").trim().slice(0, 500);
    if (description) ev.description = description;
    if (hasValidWindow) {
      ev.startTime = startTime;
      ev.endTime = endTime;
    }
    var slotInterval = Math.floor(Number(raw.slotIntervalMinutes));
    if (isFinite(slotInterval) && slotInterval >= 5 && slotInterval <= 480) ev.slotIntervalMinutes = slotInterval;
    var maxSlot = Math.floor(Number(raw.maxVisitorsPerSlot));
    if (isFinite(maxSlot) && maxSlot >= 1 && maxSlot <= 1000) ev.maxVisitorsPerSlot = maxSlot;
    var maxTotal = Math.floor(Number(raw.maxVisitorsTotal));
    if (isFinite(maxTotal) && maxTotal >= 1 && maxTotal <= 100000) ev.maxVisitorsTotal = maxTotal;
    result.push(ev);
  }
  return result;
}

function findSpecialEventDay_(dateStr, eventDays) {
  var date = String(dateStr || "").trim();
  if (!date) return null;
  var list = normalizeSpecialEventDays_(eventDays);
  for (var i = 0; i < list.length; i++) {
    if (list[i].date === date) return list[i];
  }
  return null;
}

function nthWeekdayOfMonth_(year, monthIndex, weekday, nth) {
  if (nth === -1) {
    var last = new Date(year, monthIndex + 1, 0);
    var lastDow = last.getDay();
    var diff = (lastDow - weekday + 7) % 7;
    return last.getDate() - diff;
  }
  var first = new Date(year, monthIndex, 1);
  var firstDow = first.getDay();
  var offset = (weekday - firstDow + 7) % 7;
  var day = 1 + offset + (nth - 1) * 7;
  var daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return day <= daysInMonth ? day : null;
}

function matchesRecurringBlockedDate_(dateStr, rule) {
  var parts = String(dateStr || "").split("-");
  if (parts.length !== 3) return false;
  var year = Number(parts[0]);
  var monthIndex = Number(parts[1]) - 1;
  var dayOfMonth = Number(parts[2]);
  if (!isFinite(year) || !isFinite(monthIndex) || !isFinite(dayOfMonth)) return false;
  var d = new Date(year, monthIndex, dayOfMonth);
  if (isNaN(d.getTime())) return false;
  var month1 = monthIndex + 1;
  var weekday = d.getDay();

  if (rule.months && rule.months.length > 0) {
    var monthOk = false;
    for (var i = 0; i < rule.months.length; i++) {
      if (Number(rule.months[i]) === month1) { monthOk = true; break; }
    }
    if (!monthOk) return false;
  }

  if (rule.type === "day_of_month") {
    return dayOfMonth === Number(rule.day);
  }
  if (rule.type === "nth_weekday") {
    if (weekday !== Number(rule.weekday)) return false;
    var targetDay = nthWeekdayOfMonth_(year, monthIndex, Number(rule.weekday), Number(rule.nth));
    return targetDay === dayOfMonth;
  }
  return false;
}

function findRecurringBlockedDate_(dateStr, rules) {
  var normalized = normalizeRecurringBlockedDates_(rules);
  for (var i = 0; i < normalized.length; i++) {
    if (matchesRecurringBlockedDate_(dateStr, normalized[i])) return normalized[i];
  }
  return null;
}

function normalizeNotificationSettings_(value, config) {
  var baseConfig = config || {};
  var defaults = {
    visitorEnabled: baseConfig.emailNotificationVisitor !== false,
    adminEnabled: baseConfig.emailNotificationAdmin !== false,
    visitorEvents: { pendingRegistration: true, approval: true, scheduleChange: true, cancellation: true, rejection: true, reminder: true, thankYou: true },
    adminEvents: { newBooking: true, pendingSla: true, dailyDigest: false },
    adminRecipients: []
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  function boolVal(v, fb) { return v === undefined ? fb : (v === true || v === "true"); }
  function normEmailList(list) {
    var out = [];
    var seen = {};
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var email = String(list[i] || "").trim().toLowerCase();
      if (!email || email.indexOf("@") === -1 || seen[email]) continue;
      seen[email] = true;
      out.push(email);
      if (out.length >= 20) break;
    }
    return out;
  }
  var veRaw = raw.visitorEvents && typeof raw.visitorEvents === "object" ? raw.visitorEvents : {};
  var aeRaw = raw.adminEvents && typeof raw.adminEvents === "object" ? raw.adminEvents : {};
  return {
    visitorEnabled: boolVal(raw.visitorEnabled, defaults.visitorEnabled),
    adminEnabled: boolVal(raw.adminEnabled, defaults.adminEnabled),
    visitorEvents: {
      pendingRegistration: boolVal(veRaw.pendingRegistration, true),
      approval: boolVal(veRaw.approval, true),
      scheduleChange: boolVal(veRaw.scheduleChange, true),
      cancellation: boolVal(veRaw.cancellation, true),
      rejection: boolVal(veRaw.rejection, true),
      reminder: boolVal(veRaw.reminder, true),
      thankYou: boolVal(veRaw.thankYou, true)
    },
    adminEvents: {
      newBooking: boolVal(aeRaw.newBooking, true),
      pendingSla: boolVal(aeRaw.pendingSla, true),
      dailyDigest: boolVal(aeRaw.dailyDigest, false)
    },
    adminRecipients: normEmailList(raw.adminRecipients)
  };
}

function normalizeCalendarEventSettings_(value, config) {
  var baseConfig = config || {};
  var defaults = {
    enabled: true,
    titleTemplate: "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)",
    descriptionTemplate: "RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}",
    location: String(baseConfig.location || ""),
    reminderMinutes: 0,
    calendarId: ""
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  var reminder = Number(raw.reminderMinutes);
  return {
    enabled: raw.enabled === undefined ? defaults.enabled : (raw.enabled === true || raw.enabled === "true"),
    titleTemplate: String(raw.titleTemplate == null ? defaults.titleTemplate : raw.titleTemplate).trim() || defaults.titleTemplate,
    descriptionTemplate: String(raw.descriptionTemplate == null ? defaults.descriptionTemplate : raw.descriptionTemplate).trim() || defaults.descriptionTemplate,
    location: String(raw.location == null ? defaults.location : raw.location).trim(),
    reminderMinutes: isFinite(reminder) ? Math.min(10080, Math.max(0, Math.floor(reminder))) : defaults.reminderMinutes,
    calendarId: String(raw.calendarId == null ? defaults.calendarId : raw.calendarId).trim()
  };
}

function normalizePublicContent_(value) {
  var defaults = {
    maintenanceBannerEnabled: false,
    maintenanceBannerMessage: "",
    heroTitle: "",
    heroSubtitle: "",
    guidelinesText: "",
    faqText: "",
    donationWishlistText: "",
    visitEtiquetteText: "",
    mapUrl: "",
    contactHoursText: "",
    successMessage: "",
    donationLinkUrl: "",
    bookingUrl: "",
    whatsappShareTemplate: "",
    successConfettiEnabled: true,
    successConfettiStyle: "fireworks"
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  function str(v, max) { return String(v == null ? "" : v).trim().slice(0, max); }
  var confettiStyle = String(raw.successConfettiStyle == null ? defaults.successConfettiStyle : raw.successConfettiStyle).trim();
  if (confettiStyle !== "fireworks" && confettiStyle !== "cannon" && confettiStyle !== "side") confettiStyle = defaults.successConfettiStyle;
  return {
    maintenanceBannerEnabled: raw.maintenanceBannerEnabled === true || raw.maintenanceBannerEnabled === "true",
    maintenanceBannerMessage: str(raw.maintenanceBannerMessage, 500),
    heroTitle: str(raw.heroTitle, 160),
    heroSubtitle: str(raw.heroSubtitle, 500),
    guidelinesText: str(raw.guidelinesText, 4000),
    faqText: str(raw.faqText, 4000),
    donationWishlistText: str(raw.donationWishlistText, 4000),
    visitEtiquetteText: str(raw.visitEtiquetteText, 4000),
    mapUrl: str(raw.mapUrl, 500),
    contactHoursText: str(raw.contactHoursText, 1000),
    successMessage: str(raw.successMessage, 2000),
    donationLinkUrl: str(raw.donationLinkUrl, 500),
    bookingUrl: str(raw.bookingUrl, 500),
    whatsappShareTemplate: str(raw.whatsappShareTemplate, 1000),
    successConfettiEnabled: raw.successConfettiEnabled === undefined ? defaults.successConfettiEnabled : (raw.successConfettiEnabled === true || raw.successConfettiEnabled === "true"),
    successConfettiStyle: confettiStyle
  };
}

function normalizeAutomationSettings_(value, config) {
  var baseConfig = config || {};
  var legacyThankYou = Math.max(0, Number(baseConfig.thankYouDelayHours || 4) || 0);
  var defaults = {
    autoCompleteGraceHours: legacyThankYou,
    reminderEnabled: (Number(baseConfig.reminderLeadHours || 24) || 0) > 0,
    thankYouEnabled: true,
    thankYouDisabledStatuses: ["declined", "cancelled", "no_show"]
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  var grace = Number(raw.autoCompleteGraceHours);
  var disabled = defaults.thankYouDisabledStatuses.slice();
  if (Array.isArray(raw.thankYouDisabledStatuses)) {
    var allowed = { pending:1, approved:1, declined:1, completed:1, cancelled:1, no_show:1 };
    var seen = {};
    disabled = [];
    for (var i = 0; i < raw.thankYouDisabledStatuses.length; i++) {
      var st = String(raw.thankYouDisabledStatuses[i] || "").trim();
      if (allowed[st] && !seen[st]) { seen[st] = true; disabled.push(st); }
    }
  }
  return {
    autoCompleteGraceHours: (raw.autoCompleteGraceHours === undefined || !isFinite(grace)) ? legacyThankYou : Math.min(720, Math.max(0, Math.round(grace * 4) / 4)),
    reminderEnabled: raw.reminderEnabled === undefined ? defaults.reminderEnabled : (raw.reminderEnabled === true || raw.reminderEnabled === "true"),
    thankYouEnabled: raw.thankYouEnabled === undefined ? defaults.thankYouEnabled : (raw.thankYouEnabled === true || raw.thankYouEnabled === "true"),
    thankYouDisabledStatuses: disabled
  };
}

function normalizeSecuritySettings_(value) {
  var defaults = { sessionTimeoutHours: 12, consentVersion: "v1", auditRetentionDays: 0 };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  var timeout = Number(raw.sessionTimeoutHours);
  var retention = Number(raw.auditRetentionDays);
  return {
    sessionTimeoutHours: (raw.sessionTimeoutHours === undefined || !isFinite(timeout)) ? defaults.sessionTimeoutHours : Math.min(72, Math.max(1, Math.floor(timeout))),
    consentVersion: String(raw.consentVersion == null ? defaults.consentVersion : raw.consentVersion).trim().slice(0, 40) || defaults.consentVersion,
    auditRetentionDays: (raw.auditRetentionDays === undefined || !isFinite(retention)) ? defaults.auditRetentionDays : Math.min(3650, Math.max(0, Math.floor(retention)))
  };
}

function getAdminRecipientEmails_(config) {
  var ns = normalizeNotificationSettings_(config.notificationSettings, config);
  var out = [];
  var seen = {};
  var primary = String(config.contactEmail || "").trim().toLowerCase();
  if (primary && primary.indexOf("@") !== -1) { out.push(primary); seen[primary] = true; }
  var extras = ns.adminRecipients || [];
  for (var i = 0; i < extras.length; i++) {
    var e = String(extras[i] || "").trim().toLowerCase();
    if (e && e.indexOf("@") !== -1 && !seen[e]) { seen[e] = true; out.push(e); }
  }
  return out;
}

function isVisitorEventEnabled_(config, eventKey) {
  var ns = normalizeNotificationSettings_(config.notificationSettings, config);
  if (!ns.visitorEnabled) return false;
  return ns.visitorEvents && ns.visitorEvents[eventKey] !== false;
}

function isAdminEventEnabled_(config, eventKey) {
  var ns = normalizeNotificationSettings_(config.notificationSettings, config);
  if (!ns.adminEnabled) return false;
  return ns.adminEvents && ns.adminEvents[eventKey] !== false;
}

function shouldSendThankYou_(config, status) {
  var as = normalizeAutomationSettings_(config.automationSettings, config);
  if (!as.thankYouEnabled) return false;
  var disabled = as.thankYouDisabledStatuses || [];
  for (var i = 0; i < disabled.length; i++) {
    if (String(disabled[i]) === String(status)) return false;
  }
  return true;
}

function mergeConfig_(base, override) {
  var result = {};
  var key;
  base = base || {};
  override = override || {};

  for (key in base) {
    if (Object.prototype.hasOwnProperty.call(base, key)) result[key] = base[key];
  }
  for (key in override) {
    if (Object.prototype.hasOwnProperty.call(override, key)) result[key] = override[key];
  }

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "cancellation", "rejectionNotification", "visitReminder", "thankYouNote"];
  var baseTemplates = base.emailTemplates || {};
  var overrideTemplates = override.emailTemplates || {};
  result.emailTemplates = {};

  for (var i = 0; i < templateKeys.length; i++) {
    var templateKey = templateKeys[i];
    var mergedTemplate = {};
    var baseTemplate = baseTemplates[templateKey] || {};
    var overrideTemplate = overrideTemplates[templateKey] || {};
    for (key in baseTemplate) {
      if (Object.prototype.hasOwnProperty.call(baseTemplate, key)) mergedTemplate[key] = baseTemplate[key];
    }
    for (key in overrideTemplate) {
      if (Object.prototype.hasOwnProperty.call(overrideTemplate, key)) mergedTemplate[key] = overrideTemplate[key];
    }
    result.emailTemplates[templateKey] = mergedTemplate;
  }

  var rawOperatingDays = Array.isArray(override.operatingDays)
    ? override.operatingDays
    : (Array.isArray(base.operatingDays) ? base.operatingDays : []);
  result.operatingDays = normalizeOperatingDays_(rawOperatingDays);
  result.dateFormat = normalizeDateFormat_(override.dateFormat || base.dateFormat);
  result.timeFormat = normalizeTimeFormat_(override.timeFormat || base.timeFormat);
  result.timezone = normalizeTimezone_(override.timezone || base.timezone || result.timezone);
  result.bookingCodePrefix = normalizeBookingCodePrefix_(override.bookingCodePrefix || base.bookingCodePrefix);
  result.confirmationCodePrefix = normalizeConfirmationCodePrefix_(override.confirmationCodePrefix || base.confirmationCodePrefix);
  result.googleOAuthClientId = String(override.googleOAuthClientId != null ? override.googleOAuthClientId : (base.googleOAuthClientId || "")).trim();
  result.allowPendingScheduleEdit = override.allowPendingScheduleEdit === true || override.allowPendingScheduleEdit === "true";
  result.allowApprovedScheduleEdit = override.allowApprovedScheduleEdit === true || override.allowApprovedScheduleEdit === "true";
  result.completionMode = normalizeCompletionMode_(override.completionMode != null ? override.completionMode : base.completionMode);
  result.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(override.maxBookingAdvanceDays != null ? override.maxBookingAdvanceDays : base.maxBookingAdvanceDays);
  result.capacityThresholds = normalizeCapacityThresholds_(override.capacityThresholds != null ? override.capacityThresholds : base.capacityThresholds);
  var _tbe = override.timeSlotBlockersEnabled !== undefined ? override.timeSlotBlockersEnabled : base.timeSlotBlockersEnabled;
  result.timeSlotBlockersEnabled = _tbe !== false && _tbe !== 'false';
  var _bde = override.blockedDatesEnabled !== undefined ? override.blockedDatesEnabled : base.blockedDatesEnabled;
  result.blockedDatesEnabled = _bde !== false && _bde !== 'false';
  result.blockedDates = Array.isArray(override.blockedDates)
    ? override.blockedDates.slice()
    : (Array.isArray(base.blockedDates) ? base.blockedDates.slice() : []);
  var overrideHasByDay = override.operatingHoursByDay && typeof override.operatingHoursByDay === "object" && !Array.isArray(override.operatingHoursByDay);
  var baseHasByDay = base.operatingHoursByDay && typeof base.operatingHoursByDay === "object" && !Array.isArray(base.operatingHoursByDay);
  result.operatingHoursByDay = normalizeOperatingHoursByDay_(
    overrideHasByDay ? override.operatingHoursByDay : (baseHasByDay ? base.operatingHoursByDay : {})
  );
  var overrideHasRecurring = Array.isArray(override.recurringBlockedDates);
  var baseHasRecurring = Array.isArray(base.recurringBlockedDates);
  var _rbe = override.recurringBlockedDatesEnabled !== undefined ? override.recurringBlockedDatesEnabled : base.recurringBlockedDatesEnabled;
  result.recurringBlockedDatesEnabled = _rbe !== false && _rbe !== 'false';
  result.recurringBlockedDates = normalizeRecurringBlockedDates_(
    overrideHasRecurring ? override.recurringBlockedDates : (baseHasRecurring ? base.recurringBlockedDates : [])
  );
  var overrideHasSpecialEvents = Array.isArray(override.specialEventDays);
  var baseHasSpecialEvents = Array.isArray(base.specialEventDays);
  var _see = override.specialEventDaysEnabled !== undefined ? override.specialEventDaysEnabled : base.specialEventDaysEnabled;
  result.specialEventDaysEnabled = _see !== false && _see !== 'false';
  result.specialEventDays = normalizeSpecialEventDays_(
    overrideHasSpecialEvents ? override.specialEventDays : (baseHasSpecialEvents ? base.specialEventDays : [])
  );
  result.visitPurposes = Array.isArray(override.visitPurposes)
    ? normalizeVisitPurposes_(override.visitPurposes)
    : (Array.isArray(base.visitPurposes) ? normalizeVisitPurposes_(base.visitPurposes) : normalizeVisitPurposes_([]));
  var overrideHasFormPolicy = override.visitorFormPolicy && typeof override.visitorFormPolicy === "object" && !Array.isArray(override.visitorFormPolicy);
  var baseHasFormPolicy = base.visitorFormPolicy && typeof base.visitorFormPolicy === "object" && !Array.isArray(base.visitorFormPolicy);
  result.visitorFormPolicy = normalizeVisitorFormPolicy_(
    overrideHasFormPolicy ? override.visitorFormPolicy : (baseHasFormPolicy ? base.visitorFormPolicy : {})
  );
  var overrideHasWorkflow = override.approvalWorkflow && typeof override.approvalWorkflow === "object" && !Array.isArray(override.approvalWorkflow);
  var baseHasWorkflow = base.approvalWorkflow && typeof base.approvalWorkflow === "object" && !Array.isArray(base.approvalWorkflow);
  result.approvalWorkflow = normalizeApprovalWorkflow_(
    overrideHasWorkflow ? override.approvalWorkflow : (baseHasWorkflow ? base.approvalWorkflow : {})
  );
  var overrideHasNotif = override.notificationSettings && typeof override.notificationSettings === "object" && !Array.isArray(override.notificationSettings);
  var baseHasNotif = base.notificationSettings && typeof base.notificationSettings === "object" && !Array.isArray(base.notificationSettings);
  result.notificationSettings = normalizeNotificationSettings_(
    overrideHasNotif ? override.notificationSettings : (baseHasNotif ? base.notificationSettings : {}),
    result
  );
  // Keep legacy flags in sync for backward compatibility.
  if (result.notificationSettings) {
    result.emailNotificationVisitor = result.notificationSettings.visitorEnabled !== false;
    result.emailNotificationAdmin = result.notificationSettings.adminEnabled !== false;
  }
  var overrideHasCal = override.calendarSettings && typeof override.calendarSettings === "object" && !Array.isArray(override.calendarSettings);
  var baseHasCal = base.calendarSettings && typeof base.calendarSettings === "object" && !Array.isArray(base.calendarSettings);
  result.calendarSettings = normalizeCalendarEventSettings_(
    overrideHasCal ? override.calendarSettings : (baseHasCal ? base.calendarSettings : {}),
    result
  );
  var overrideHasPublic = override.publicContent && typeof override.publicContent === "object" && !Array.isArray(override.publicContent);
  var baseHasPublic = base.publicContent && typeof base.publicContent === "object" && !Array.isArray(base.publicContent);
  result.publicContent = normalizePublicContent_(
    overrideHasPublic ? override.publicContent : (baseHasPublic ? base.publicContent : {})
  );
  var overrideHasAuto = override.automationSettings && typeof override.automationSettings === "object" && !Array.isArray(override.automationSettings);
  var baseHasAuto = base.automationSettings && typeof base.automationSettings === "object" && !Array.isArray(base.automationSettings);
  result.automationSettings = normalizeAutomationSettings_(
    overrideHasAuto ? override.automationSettings : (baseHasAuto ? base.automationSettings : {}),
    result
  );
  // Keep legacy reminder toggle in sync where possible (lead hours semantics preserved separately).
  if (result.automationSettings && result.automationSettings.reminderEnabled === false) {
    // preserve numeric lead hours value for UI/history; reminderEnabled gate handled by automation logic
  }
  var overrideHasSec = override.securitySettings && typeof override.securitySettings === "object" && !Array.isArray(override.securitySettings);
  var baseHasSec = base.securitySettings && typeof base.securitySettings === "object" && !Array.isArray(base.securitySettings);
  var prevSec = normalizeSecuritySettings_(baseHasSec ? base.securitySettings : {});
  var secRaw = prevSec;
  if (overrideHasSec) {
    // Public payloads expose only consentVersion; preserve admin-only fields when omitted.
    secRaw = {
      sessionTimeoutHours: Object.prototype.hasOwnProperty.call(override.securitySettings, 'sessionTimeoutHours') ? override.securitySettings.sessionTimeoutHours : prevSec.sessionTimeoutHours,
      consentVersion: Object.prototype.hasOwnProperty.call(override.securitySettings, 'consentVersion') ? override.securitySettings.consentVersion : prevSec.consentVersion,
      auditRetentionDays: Object.prototype.hasOwnProperty.call(override.securitySettings, 'auditRetentionDays') ? override.securitySettings.auditRetentionDays : prevSec.auditRetentionDays
    };
  }
  result.securitySettings = normalizeSecuritySettings_(secRaw);
  if (Array.isArray(override.timeSlotBlockers)) {
    result.timeSlotBlockers = normalizeTimeSlotBlockers_(override.timeSlotBlockers);
  } else {
    // Derive from merged legacy break fields. This preserves old configs with
    // custom break times and also restores defaults when storage omitted the
    // blockers array because it equaled defaults (legacy fields stay in sync).
    result.timeSlotBlockers = normalizeTimeSlotBlockers_(undefined, result.breakStartTime, result.breakEndTime);
  }
  var primaryBlocker = result.timeSlotBlockers[0];
  if (primaryBlocker) {
    result.breakStartTime = primaryBlocker.startTime;
    result.breakEndTime = primaryBlocker.endTime;
  }
  var overrideHasDateSpecificBlockers = Array.isArray(override.dateSpecificTimeSlotBlockers);
  var baseHasDateSpecificBlockers = Array.isArray(base.dateSpecificTimeSlotBlockers);
  result.dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers_(
    overrideHasDateSpecificBlockers
      ? override.dateSpecificTimeSlotBlockers
      : (baseHasDateSpecificBlockers ? base.dateSpecificTimeSlotBlockers : result.dateSpecificTimeSlotBlockers)
  );

  result.operationPolicies = normalizeOperationPolicies_(override.operationPolicies || base.operationPolicies);

  return result;
}

