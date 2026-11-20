/* ================================ EMAIL ================================ */

function buildTemplateVars_(b, config, extra) {
  var vars = {
    visitorName: b.visitorName || "",
    bookingId: b.id || "",
    visitDate: formatDisplayDate_(b.visitDate, config.dateFormat),
    timeSlot: formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat),
    visitorCount: String(b.visitorCount || ""),
    purpose: getPurposeLabel_(b.purpose, config),
    donationNotes: b.donationNotes || "-",
    adminNotes: b.adminNotes || "-",
    orgName: config.organizationName || ORG_NAME,
    orgAddress: config.location || ORG_ADDRESS,
    orgPhone: config.contactPhone || ORG_PHONE,
    confirmationCode: b.confirmationCode || "",
    previousVisitDate: "",
    previousTimeSlot: ""
  };
  if (extra && typeof extra === "object") {
    for (var key in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, key)) vars[key] = extra[key];
    }
  }
  return vars;
}

function renderTemplate_(template, vars) {
  return String(template || "").replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, function (match, key) {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "";
  });
}

function sendTemplateEmail_(templateKey, booking, config, extraVars) {
  if (!booking || !booking.email || booking.email.indexOf("@") === -1) return;
  var templates = config.emailTemplates || {};
  var template = templates[templateKey] || {};
  var vars = buildTemplateVars_(booking, config, extraVars || null);
  var subject = renderTemplate_(template.subject || "", vars);
  var body = renderTemplate_(template.body || "", vars);

  if (!subject) subject = "Informasi Kunjungan " + (config.organizationName || ORG_NAME) + " - " + booking.id;
  if (!body) body = "Halo " + booking.visitorName + ",\n\nTerima kasih atas kunjungan Anda ke " + (config.organizationName || ORG_NAME) + ".";

  GmailApp.sendEmail(booking.email, subject, body, {
    htmlBody: bodyToHtml_(body),
    name: config.organizationName || ORG_NAME
  });
}

function sendAdminBookingNotification_(booking, config) {
  var subject = "[Notifikasi Admin] Booking Kunjungan Baru: " + booking.visitorName + " (" + formatDisplayDate_(booking.visitDate, config.dateFormat) + ")";
  var body =
    "Ada reservasi kunjungan baru:\n\n" +
    "ID: " + booking.id + "\n" +
    "Nama: " + booking.visitorName + "\n" +
    "Email: " + booking.email + "\n" +
    "WhatsApp: " + booking.whatsapp + "\n" +
    "Organisasi: " + (booking.organization || "-") + "\n" +
    "Tanggal: " + formatDisplayDate_(booking.visitDate, config.dateFormat) + "\n" +
    "Waktu: " + formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat) + " WIB\n" +
    "Jumlah: " + booking.visitorCount + " orang\n" +
    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
    "Catatan Donasi: " + (booking.donationNotes || "-") + "\n" +
    "Status: " + booking.status + "\n\n" +
    "Buka Dashboard Admin untuk memverifikasi reservasi ini.";

  GmailApp.sendEmail(config.contactEmail || ADMIN_EMAIL, subject, body, {
    name: "RAnS Booking Bot"
  });
}

function handleSendTestEmail_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();

  var config = getSystemConfig_();
  var toEmail = String(config.contactEmail || "").trim();
  if (!toEmail || toEmail.indexOf("@") === -1) {
    return jsonResponse_({ success: false, error: "Email Pengurus belum dikonfigurasi." });
  }

  var subjectTemplate = String(payload.subject || "");
  var bodyTemplate = String(payload.body || "");
  if (!subjectTemplate && !bodyTemplate) {
    return jsonResponse_({ success: false, error: "Subjek atau isi email uji coba kosong." });
  }

  var sampleBooking = {
    id: "RANS-202611-001",
    visitorName: "Budi Santoso & Keluarga",
    visitDate: "2026-11-12",
    timeSlotStart: "10:00",
    timeSlotEnd: "11:00",
    visitorCount: 4,
    purpose: "donation",
    donationNotes: "5 kardus popok size M dan perlengkapan mandi balita",
    adminNotes: "Mohon maaf, jadwal pada sesi tersebut sedang penuh. Silakan pilih jadwal alternatif.",
    confirmationCode: "KNF-48213",
    email: toEmail,
    whatsapp: "081226057151",
    organization: "Komunitas Peduli",
    status: "pending"
  };

  var sampleExtra = {
    previousVisitDate: formatDisplayDate_("2026-11-10", config.dateFormat),
    previousTimeSlot: formatTimeForDisplay_("09:00", config.timeFormat) + " - " + formatTimeForDisplay_("10:00", config.timeFormat)
  };
  var vars = buildTemplateVars_(sampleBooking, config, sampleExtra);
  var subject = renderTemplate_(subjectTemplate, vars);
  var body = renderTemplate_(bodyTemplate, vars);

  if (!subject) subject = "[Uji Coba] Informasi Kunjungan " + (config.organizationName || ORG_NAME);
  if (!body) body = "Ini adalah email uji coba template notifikasi.";

  try {
    GmailApp.sendEmail(toEmail, subject, body, {
      htmlBody: bodyToHtml_(body),
      name: (config.organizationName || ORG_NAME) + " (Uji Coba)"
    });
    appendLog_("EMAIL_TEST", "Admin", "Test email sent to " + toEmail, "");
    return jsonResponse_({ success: true, message: "Email uji coba berhasil dikirim ke " + toEmail + "." });
  } catch (err) {
    appendErrorLog_("ERROR", "handleSendTestEmail_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal mengirim email uji coba: " + String(err) });
  }
}

function sendDeclineEmail_(booking, reason, config) {
  if (!booking) return;
  if (reason && !booking.adminNotes) booking.adminNotes = reason;
  sendTemplateEmail_("rejectionNotification", booking, config);
}

function sendScheduleChangeEmail_(booking, previousVisitDate, previousStart, previousEnd, config) {
  if (!booking || !booking.email || booking.email.indexOf("@") === -1) return;

  var oldDate = formatDisplayDate_(previousVisitDate, config.dateFormat);
  var oldTime = formatTimeForDisplay_(previousStart, config.timeFormat) + " - " + formatTimeForDisplay_(previousEnd, config.timeFormat);
  sendTemplateEmail_("scheduleChange", booking, config, {
    previousVisitDate: oldDate,
    previousTimeSlot: oldTime
  });
}

function textToHtml_(text) {
  return escapeHtml(text).replace(/\n/g, "<br>");
}

/** Renders admin-authored HTML as HTML; plain text is wrapped in a branded, email-safe layout. */
function bodyToHtml_(body) {
  var text = String(body || "");
  if (!text) return "";

  // If body already looks like a full/structured HTML email or rich template, send as-is.
  if (/<html[\s>]/i.test(text) || /<!doctype/i.test(text)) return text;
  if (/<body[\s>]/i.test(text)) return text;
  if (/<div[^>]+style=["'][^"']*background:#fff7fa/i.test(text)) return text;
  if (/<[a-z][\s\S]*>/i.test(text)) return text;

  // Plain text fallback: render with a simple professional branded wrapper.
  return '' +
    '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
      '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
        '<div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:18px 24px;color:#ffffff;">' +
          '<h2 style="margin:0;font-size:18px;line-height:1.3;">Rumah Anak Surga Semarang</h2>' +
        '</div>' +
        '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
          textToHtml_(text) +
        '</div>' +
      '</div>' +
    '</div>';
}

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ============================== CALENDAR =============================== */

function createCalendarEvent_(booking) {
  if (!booking || !booking.visitDate || !booking.timeSlotStart || !booking.timeSlotEnd) return;
  // Booking times are local to the orphanage (WIB, UTC+7). Build explicit
  // offset-aware instants so invites are correct regardless of script timezone.
  var startDateTime = new Date(booking.visitDate + "T" + booking.timeSlotStart + ":00+07:00");
  var endDateTime = new Date(booking.visitDate + "T" + booking.timeSlotEnd + ":00+07:00");
  if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime()) || endDateTime <= startDateTime) return;

  var calendar = CalendarApp.getDefaultCalendar();
  var marker = "RAnS Booking ID: " + booking.id;
  var existingEvents = calendar.getEventsForDay(startDateTime);
  for (var i = 0; i < existingEvents.length; i++) {
    if (String(existingEvents[i].getDescription() || "").indexOf(marker) !== -1) return;
  }

  var title = "Kunjungan RAnS: " + booking.visitorName + " (" + booking.visitorCount + " org)";
  var config = getSystemConfig_();
  var description =
    marker + "\n" +
    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
    "WhatsApp: " + (booking.whatsapp || "-") + "\n" +
    "Donasi/Catatan: " + (booking.donationNotes || "-");

  var event = calendar.createEvent(title, startDateTime, endDateTime, {
    description: description,
    location: ORG_ADDRESS
  });

  if (booking.email && booking.email.indexOf("@") !== -1) {
    event.addGuest(booking.email);
  }
}

/* ============================ AUTOMATIONS ============================== */

function autoCompleteExpiredBookings_(config) {
  if (normalizeCompletionMode_(config && config.completionMode) !== "automatic") {
    return { completed: 0 };
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var now = new Date();
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);
  var completedCount = 0;

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;

    var booking = rowToBooking_(data[i]);
    if (booking.status !== "approved") continue;

    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);
    if (isNaN(end.getTime())) continue;
    if (end.getTime() + thankYouDelayHours * 60 * 60 * 1000 > now.getTime()) continue;

    sheet.getRange(i + 1, 13).setValue("completed");
    booking.status = "completed";
    data[i][12] = "completed";

    if (config.emailNotificationVisitor && !booking.thankYouSent) {
      try {
        sendTemplateEmail_("thankYouNote", booking, config);
        sheet.getRange(i + 1, 17).setValue(true);
        booking.thankYouSent = true;
        data[i][16] = true;
      } catch (notifyErr) {
        appendErrorLog_("WARN", "autoCompleteExpiredBookings_:thankYou", booking.id, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
        Logger.log("Auto-complete thank-you warning: " + notifyErr.toString());
      }
    }

    appendLog_("STATUS_CHANGE", "Automation", "Booking " + booking.id + " -> completed (auto)", booking.id);
    completedCount++;
  }

  return { completed: completedCount };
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
  var config = getSystemConfig_();
  try {
    autoCompleteExpiredBookings_(config);
  } catch (autoErr) {
    appendErrorLog_("WARN", "runDailyAutomations:autoComplete", "", autoErr.toString(), autoErr && autoErr.stack ? autoErr.stack : "");
    Logger.log("Auto-complete warning: " + autoErr.toString());
  }

  // Re-read after auto-completion so reminders/catch-up see the latest states.
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var now = new Date();
  var reminderHours = Math.max(0, Number(config.reminderLeadHours) || 0);
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    var booking = rowToBooking_(data[i]);
    var start = parseDateTime_(booking.visitDate, booking.timeSlotStart);
    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);

    if (
      config.emailNotificationVisitor &&
      booking.status === "approved" &&
      !booking.reminderSent &&
      !isNaN(start.getTime())
    ) {
      var untilStart = start.getTime() - now.getTime();
      if (untilStart > 0 && untilStart <= reminderHours * 60 * 60 * 1000) {
        try {
          sendTemplateEmail_("visitReminder", booking, config);
          sheet.getRange(i + 1, 16).setValue(true);
        } catch (reminderErr) {
          Logger.log("Reminder warning: " + reminderErr.toString());
        }
      }
    }

    // Catch-up: send thank-you for completed bookings if a previous send failed.
    if (
      config.emailNotificationVisitor &&
      booking.status === "completed" &&
      !booking.thankYouSent &&
      !isNaN(end.getTime())
    ) {
      if (end.getTime() + thankYouDelayHours * 60 * 60 * 1000 <= now.getTime()) {
        try {
          sendTemplateEmail_("thankYouNote", booking, config);
          sheet.getRange(i + 1, 17).setValue(true);
        } catch (thankYouErr) {
          Logger.log("Thank-you warning: " + thankYouErr.toString());
        }
      }
    }
  }
}

// Backward-compatible helper: reminder emails now use the visitReminder template.
function sendReminderEmail_(booking, config) {
  sendTemplateEmail_("visitReminder", booking, config);
}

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
