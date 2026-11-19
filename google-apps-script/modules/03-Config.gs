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

function getSystemConfig_() {
  var parsed = null;
  var lastUpdated = null;
  try {
    var sheet = getSettingsSheet_();
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      var key = String(data[i][0] || "");
      if (key === SETTINGS_CONFIG_KEY) {
        try {
          parsed = JSON.parse(String(data[i][1] || "{}"));
        } catch (e) {
          Logger.log("Konfigurasi tersimpan tidak valid: " + e.toString());
          parsed = null;
        }
        lastUpdated = data[i][3] || null;
      } else if (key.indexOf(SETTINGS_EMAIL_TEMPLATE_PREFIX) === 0) {
        var templateKey = key.substring(SETTINGS_EMAIL_TEMPLATE_PREFIX.length);
        try {
          var templateValue = JSON.parse(String(data[i][1] || "{}"));
          if (!parsed) parsed = {};
          if (!parsed.emailTemplates || typeof parsed.emailTemplates !== "object") parsed.emailTemplates = {};
          parsed.emailTemplates[templateKey] = templateValue;
        } catch (tplErr) {
          Logger.log("Template email tersimpan tidak valid (" + templateKey + "): " + tplErr.toString());
        }
      }
    }
  } catch (err) {
    Logger.log("getSystemConfig_ warning: " + err.toString());
  }

  var merged = mergeConfig_(DEFAULT_CONFIG, parsed || {});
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

  return storable;
}

function saveSystemConfig_(config) {
  var merged = mergeConfig_(DEFAULT_CONFIG, config || {});
  merged.operatingDays = normalizeOperatingDays_(merged.operatingDays);
  merged.updatedAt = new Date().toISOString();

  var storable = compactConfigForStorage_(merged);
  var serialized = JSON.stringify(storable);

  // One Settings cell holds at most 50,000 characters. Fail loudly with an
  // actionable message instead of letting setValue throw an opaque error.
  if (serialized.length > 49000) {
    throw new Error(
      "Konfigurasi utama terlalu besar (" + serialized.length + " karakter, batas sel Google Sheets 50.000). " +
      "Persingkat data konfigurasi lalu simpan lagi."
    );
  }

  var sheet = getSettingsSheet_();
  upsertSettingRow_(sheet, SETTINGS_CONFIG_KEY, serialized, "System configuration JSON (without email template bodies)");

  var templateKeys = ["pendingRegistration", "approvalNotification", "rejectionNotification", "visitReminder", "thankYouNote"];
  var templates = merged.emailTemplates || {};
  for (var i = 0; i < templateKeys.length; i++) {
    var templateKey = templateKeys[i];
    var template = templates[templateKey] || (DEFAULT_CONFIG.emailTemplates && DEFAULT_CONFIG.emailTemplates[templateKey]) || {};
    var templateSerialized = JSON.stringify(template);
    if (templateSerialized.length > 49000) {
      throw new Error(
        "Template email \"" + templateKey + "\" terlalu besar (" + templateSerialized.length + " karakter, batas sel Google Sheets 50.000). " +
        "Persingkat HTML template tersebut lalu simpan lagi."
      );
    }
    upsertSettingRow_(sheet, SETTINGS_EMAIL_TEMPLATE_PREFIX + templateKey, templateSerialized, "Email template: " + templateKey);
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

  var templateKeys = ["pendingRegistration", "approvalNotification", "rejectionNotification", "visitReminder", "thankYouNote"];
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
  result.blockedDates = Array.isArray(override.blockedDates)
    ? override.blockedDates.slice()
    : (Array.isArray(base.blockedDates) ? base.blockedDates.slice() : []);

  return result;
}
