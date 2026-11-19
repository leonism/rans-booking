/* =============================== HELPERS =============================== */

function jsonResponse_(data) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function appendLog_(action, actor, details, bookingId) {
  try {
    getLogsSheet_().appendRow([
      "log-" + Date.now(),
      new Date().toISOString(),
      action,
      bookingId || "",
      actor,
      details
    ]);
  } catch (e) {
    Logger.log("appendLog_ warning: " + e.toString());
  }
}

function formatDateString(val) {
  if (val === null || val === undefined || val === "") return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, "Asia/Jakarta", "yyyy-MM-dd");
  }
  var str = String(val);
  var iso = str.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[1] + "-" + iso[2] + "-" + iso[3];
  var parsed = new Date(str);
  if (!isNaN(parsed.getTime()) && str.length > 10) {
    return Utilities.formatDate(parsed, "Asia/Jakarta", "yyyy-MM-dd");
  }
  return str.substring(0, 10);
}

function formatTimeString(val) {
  if (val === null || val === undefined || val === "") return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, "Asia/Jakarta", "HH:mm");
  }
  var str = String(val).trim();
  var match = str.match(/(\d{1,2}):(\d{2})/);
  if (match) return pad2_(match[1]) + ":" + match[2];
  return str.substring(0, 5);
}

/**
 * Formats a stored HH:mm time using the admin-selected display pattern.
 * Storage stays HH:mm; only the rendered text changes.
 */
function formatTimeForDisplay_(time, format) {
  var match = String(time || "").match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(time || "");

  var hours = Number(match[1]);
  var minutes = match[2];
  if (isNaN(hours) || hours > 23) return String(time || "");

  if (format === "HH.mm") return pad2_(hours) + "." + minutes;
  if (format === "h:mm A") {
    var period = hours < 12 ? "AM" : "PM";
    var hour12 = hours % 12 || 12;
    return hour12 + ":" + minutes + " " + period;
  }
  return pad2_(hours) + ":" + minutes;
}

/**
 * Formats an ISO date for display using the admin-selected pattern.
 * Storage stays ISO; only the rendered text changes.
 */
function formatDisplayDate_(dateStr, format) {
  var parts = String(dateStr || "").split("-");
  if (parts.length !== 3) return dateStr || "";

  var year = Number(parts[0]);
  var month = Number(parts[1]) - 1;
  var day = Number(parts[2]);
  var date = new Date(year, month, day);
  if (isNaN(date.getTime()) || date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return dateStr || "";
  }

  var pattern = normalizeDateFormat_(format);
  return pattern.replace(/dddd|YYYY|MMMM|MMM|MM|DD|D/g, function (token) {
    if (token === "dddd") return DAY_NAMES_ID[date.getDay()];
    if (token === "YYYY") return String(year);
    if (token === "MMMM") return MONTH_NAMES_ID[month];
    if (token === "MMM") return SHORT_MONTH_NAMES_ID[month];
    if (token === "MM") return pad2_(month + 1);
    if (token === "DD") return pad2_(day);
    return String(day);
  });
}

function formatDateHuman_(dateStr) {
  return formatDisplayDate_(dateStr, "D MMMM YYYY");
}

function toIsoString_(val) {
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return val.toISOString();
  }
  var parsed = new Date(val);
  if (!isNaN(parsed.getTime())) return parsed.toISOString();
  return new Date().toISOString();
}

function parseDateTime_(dateStr, timeStr) {
  // Treat booking times as WIB (UTC+7) so comparisons/triggers are timezone-safe.
  return new Date(String(dateStr || "") + "T" + String(timeStr || "") + ":00+07:00");
}

function timeToMinutes_(time) {
  var parts = String(time || "").split(":");
  if (parts.length !== 2) return NaN;
  var hours = Number(parts[0]);
  var minutes = Number(parts[1]);
  if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return NaN;
  return hours * 60 + minutes;
}

function minutesToTime_(totalMinutes) {
  var hours = Math.floor(totalMinutes / 60);
  var minutes = totalMinutes % 60;
  return pad2_(hours) + ":" + pad2_(minutes);
}

function pad2_(value) {
  return String(value).padStart(2, "0");
}

function isTruthy_(value) {
  if (value === true) return true;
  return String(value || "").toLowerCase() === "true";
}
