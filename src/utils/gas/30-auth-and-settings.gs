/* ================================ AUTH ================================= */

function createSession_() {
  var token = Utilities.getUuid().replace(/-/g, "");
  CacheService.getScriptCache().put(SESSION_CACHE_PREFIX + token, "1", SESSION_TTL_SECONDS);
  return token;
}

function getSessionToken_(payload) {
  if (!payload) return "";
  return String(payload.token || payload.sessionToken || "");
}

function isValidSession_(token) {
  if (!token) return false;
  return CacheService.getScriptCache().get(SESSION_CACHE_PREFIX + token) === "1";
}

function authRequired_() {
  return jsonResponse_({
    success: false,
    code: "AUTH_REQUIRED",
    error: "Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali."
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
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.operatingHoursByDay = normalizeOperatingHoursByDay_(merged.operatingHoursByDay);
  merged.recurringBlockedDates = normalizeRecurringBlockedDates_(merged.recurringBlockedDates);
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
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

  return storable;
}

function saveSystemConfig_(config) {
  var merged = mergeConfig_(DEFAULT_CONFIG, config || {});
  merged.operatingDays = normalizeOperatingDays_(merged.operatingDays);
  merged.visitPurposes = normalizeVisitPurposes_(merged.visitPurposes);
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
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

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "rejectionNotification", "visitReminder", "thankYouNote"];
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

function normalizeBookingCodePrefix_(value) {
  var prefix = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return prefix || "RANS";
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

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "rejectionNotification", "visitReminder", "thankYouNote"];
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
  result.bookingCodePrefix = normalizeBookingCodePrefix_(override.bookingCodePrefix || base.bookingCodePrefix);
  result.allowPendingScheduleEdit = override.allowPendingScheduleEdit === true || override.allowPendingScheduleEdit === "true";
  result.completionMode = normalizeCompletionMode_(override.completionMode != null ? override.completionMode : base.completionMode);
  result.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(override.maxBookingAdvanceDays != null ? override.maxBookingAdvanceDays : base.maxBookingAdvanceDays);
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
  result.recurringBlockedDates = normalizeRecurringBlockedDates_(
    overrideHasRecurring ? override.recurringBlockedDates : (baseHasRecurring ? base.recurringBlockedDates : [])
  );
  result.visitPurposes = Array.isArray(override.visitPurposes)
    ? normalizeVisitPurposes_(override.visitPurposes)
    : (Array.isArray(base.visitPurposes) ? normalizeVisitPurposes_(base.visitPurposes) : normalizeVisitPurposes_([]));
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

  result.operationPolicies = normalizeOperationPolicies_(override.operationPolicies || base.operationPolicies);

  return result;
}

