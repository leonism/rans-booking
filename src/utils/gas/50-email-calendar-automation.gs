/* ================================ EMAIL ================================ */

function buildTemplateVars_(b, config, extra) {
  var tz = typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB");
  var vars = {
    visitorName: b.visitorName || "",
    bookingId: b.id || "",
    visitDate: formatDisplayDate_(b.visitDate, config.dateFormat),
    timeSlot: formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat) + " " + tz,
    timezone: tz,
    visitorCount: String(b.visitorCount || ""),
    purpose: getPurposeLabel_(b.purpose, config),
    donationNotes: b.donationNotes || "-",
    adminNotes: b.adminNotes || "-",
    orgName: config.organizationName || ORG_NAME,
    orgAddress: config.location || ORG_ADDRESS,
    orgPhone: config.contactPhone || ORG_PHONE,
    confirmationCode: b.confirmationCode || "",
    bookingURL: (config.publicContent && String(config.publicContent.bookingUrl || "").trim()) ? String(config.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/",
    bookingUrl: (config.publicContent && String(config.publicContent.bookingUrl || "").trim()) ? String(config.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/",
    logoUrl: ((config.publicContent && String(config.publicContent.bookingUrl || "").trim()) ? String(config.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/").replace(/\/+$/, "") + "/assets/img/rans-logo.png",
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

function visitorEventKeyForTemplate_(templateKey) {
  var map = {
    pendingRegistration: "pendingRegistration",
    approvalNotification: "approval",
    scheduleChange: "scheduleChange",
    cancellation: "cancellation",
    rejectionNotification: "rejection",
    visitReminder: "reminder",
    thankYouNote: "thankYou"
  };
  return map[String(templateKey || "")] || "";
}

function lifecycleEmailMeta_(templateKey) {
  var map = {
    pendingRegistration: { action: "EMAIL_PENDING_REGISTRATION", label: "Registrasi Masuk" },
    approvalNotification: { action: "EMAIL_APPROVAL", label: "Jadwal Disetujui" },
    scheduleChange: { action: "EMAIL_SCHEDULE_CHANGE", label: "Perubahan Jadwal" },
    cancellation: { action: "EMAIL_CANCELLATION", label: "Batal Jadwal" },
    rejectionNotification: { action: "EMAIL_REJECTION", label: "Jadwal Ditolak" },
    visitReminder: { action: "EMAIL_REMINDER", label: "Pengingat (Reminder)" },
    thankYouNote: { action: "EMAIL_THANK_YOU", label: "Terima Kasih (Post-Visit)" }
  };
  return map[String(templateKey || "")] || null;
}

function notificationAuditReasonCode_(status, reason) {
  if (status === "failed") return "provider_error";
  if (status === "sent") return "provider_accepted";
  if (status !== "skipped") return "unknown";
  var text = String(reason || "").toLowerCase();
  if (/dinonaktifkan|disabled/.test(text)) return "notification_disabled";
  if (/tidak valid|kosong|invalid/.test(text)) return "recipient_unavailable";
  return "not_attempted";
}

function logLifecycleEmail_(templateKey, booking, status, actor, reason) {
  var meta = lifecycleEmailMeta_(templateKey);
  if (!meta) return;
  var who = actor || "System";
  var bookingId = booking && booking.id ? String(booking.id) : "";
  var reasonCode = notificationAuditReasonCode_(status, reason);
  // Keep visitor identity and message content out of audit details. Booking ID
  // remains a separate, permission-protected target field for reconciliation.
  var detail = "channel=visitor;provider=gmail;template=" + String(templateKey) + ";evidence=" + reasonCode;
  appendLog_(meta.action, who, detail, bookingId, status);
}

function logAdminBookingNotification_(booking, status, attempted, failed, reasonCode) {
  var bookingId = booking && booking.id ? String(booking.id) : "";
  var detail = "channel=admin;provider=gmail;attempted=" + Number(attempted || 0) +
    ";failed=" + Number(failed || 0) + ";evidence=" + String(reasonCode || notificationAuditReasonCode_(status, ""));
  appendLog_("EMAIL_ADMIN_BOOKING", "System", detail, bookingId, status);
}

function sendTemplateEmail_(templateKey, booking, config, extraVars, options) {
  options = options || {};
  var actor = options.actor || "System";
  var lifecycle = !!lifecycleEmailMeta_(templateKey);
  var returnStatus = options.returnStatus === true;
  function result(status) { return returnStatus ? { status: status } : (status === "ok"); }

  if (!booking || !booking.email || booking.email.indexOf("@") === -1) {
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Email penerima tidak valid/kosong");
    return result("skipped");
  }

  var eventKey = visitorEventKeyForTemplate_(templateKey);
  if (!options.bypassVisitorEventCheck && eventKey) {
    if (typeof isVisitorEventEnabled_ === "function" && !isVisitorEventEnabled_(config, eventKey)) {
      if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Notifikasi event dinonaktifkan");
      return result("skipped");
    }
    if (typeof isVisitorEventEnabled_ !== "function" && config.emailNotificationVisitor === false) {
      if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Notifikasi email pengunjung dinonaktifkan");
      return result("skipped");
    }
  } else if (typeof isVisitorEventEnabled_ !== "function" && config.emailNotificationVisitor === false && !options.bypassVisitorEventCheck) {
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Notifikasi email pengunjung dinonaktifkan");
    return result("skipped");
  }

  var templates = config.emailTemplates || {};
  var template = templates[templateKey] || {};
  var vars = buildTemplateVars_(booking, config, extraVars || null);
  var subject = renderTemplate_(template.subject || "", vars);
  var body = renderTemplate_(template.body || "", vars);

  if (!subject) subject = "Informasi Kunjungan " + (config.organizationName || ORG_NAME) + " - " + booking.id;
  if (!body) body = "Halo " + booking.visitorName + ",\n\nTerima kasih atas kunjungan Anda ke " + (config.organizationName || ORG_NAME) + ".";

  try {
    GmailApp.sendEmail(booking.email, subject, body, {
      htmlBody: bodyToHtml_(body, config),
      name: config.organizationName || ORG_NAME
    });
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "sent", actor, "Subjek: " + subject);
    return result("ok");
  } catch (e) {
    var errMsg = (e && e.message) ? e.message : String(e);
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "failed", actor, "Gagal kirim: " + errMsg);
    return result("failed");
  }
}

function sendAdminBookingNotification_(booking, config, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function result(status, attempted, failed, reasonCode) {
    logAdminBookingNotification_(booking, status === "ok" ? "sent" : status, attempted, failed, reasonCode);
    return returnStatus ? { status: status, attempted: attempted || 0, failed: failed || 0 } : ((attempted || 0) > 0);
  }
  if (typeof isAdminEventEnabled_ === "function" && !isAdminEventEnabled_(config, "newBooking")) return result("skipped", 0, 0, "notification_disabled");
  if (typeof isAdminEventEnabled_ !== "function" && config.emailNotificationAdmin === false) return result("skipped", 0, 0, "notification_disabled");

  var recipients = typeof getAdminRecipientEmails_ === "function"
    ? getAdminRecipientEmails_(config)
    : [String(config.contactEmail || ADMIN_EMAIL || "").trim()].filter(function (e) { return e && e.indexOf("@") !== -1; });
  if (!recipients.length) return result("skipped", 0, 0, "recipient_unavailable");

  var subject = "[Notifikasi Admin] Booking Kunjungan Baru: " + booking.visitorName + " (" + formatDisplayDate_(booking.visitDate, config.dateFormat) + ")";
  var body =
    "Ada reservasi kunjungan baru:\n\n" +
    "ID: " + booking.id + "\n" +
    "Nama: " + booking.visitorName + "\n" +
    "Email: " + booking.email + "\n" +
    "WhatsApp: " + booking.whatsapp + "\n" +
    "Organisasi: " + (booking.organization || "-") + "\n" +
    "Tanggal: " + formatDisplayDate_(booking.visitDate, config.dateFormat) + "\n" +
    "Waktu: " + formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat) + " " + (typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB")) + "\n" +
    "Jumlah: " + booking.visitorCount + " orang\n" +
    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
    "Catatan Donasi: " + (booking.donationNotes || "-") + "\n" +
    "Status: " + booking.status + "\n\n" +
    "Buka Dashboard Admin untuk memverifikasi reservasi ini.";

  var failed = 0;
  for (var i = 0; i < recipients.length; i++) {
    try {
      GmailApp.sendEmail(recipients[i], subject, body, { name: "RAnS Booking Bot" });
    } catch (e) {
      failed++;
      // continue to other recipients
    }
  }
  return result(failed ? "failed" : "ok", recipients.length, failed, failed ? "provider_error" : "provider_accepted");
}

function sendAdminInviteEmail_(user, role, actor, config) {
  try {
    if (!user || !user.email || String(user.email).indexOf("@") === -1) return false;
    var cfg = config || (typeof getSystemConfig_ === "function" ? getSystemConfig_() : {});
    var orgName = String(cfg.organizationName || ORG_NAME || "Rumah Anak Surga Semarang");
    var baseUrl = String((cfg.publicContent && cfg.publicContent.bookingUrl) || "https://rans-booking.pages.dev/").trim().replace(/\/+$/, "");
    var bunaUrl = baseUrl + "/buna/";
    var recipientName = String(user.displayName || user.email || "Pengurus");
    var roleName = String((role && role.name) || user.roleId || "Admin");
    var inviter = String((actor && (actor.displayName || actor.email)) || "Super Admin");
    var subject = "[" + orgName + "] Anda diundang sebagai Pengurus / Admin Portal";
    var body =
      "Halo " + recipientName + ",\n\n" +
      "Anda telah ditambahkan sebagai pengguna pada Portal Pengurus / Buna " + orgName + ".\n\n" +
      "Detail akses:\n" +
      "- Email: " + String(user.email) + "\n" +
      "- Peran: " + roleName + "\n" +
      "- Status: " + (String(user.status) === "suspended" ? "Ditangguhkan" : "Aktif") + "\n" +
      "- Diundang oleh: " + inviter + "\n\n" +
      "Silakan masuk ke portal admin melalui tautan berikut:\n" +
      bunaUrl + "\n\n" +
      "Gunakan akun Google dengan email yang terdaftar untuk masuk. Jika Anda belum memiliki akses atau merasa ini keliru, silakan hubungi pengurus " + orgName + ".\n\n" +
      "Salam hormat,\n" +
      orgName;
    var htmlBody =
      '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
        '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
          '<div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">' +
            '<p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">' + escapeHtml(orgName) + '</p>' +
            '<h2 style="margin:0;font-size:20px;line-height:1.3;">Undangan Akses Portal Pengurus</h2>' +
          '</div>' +
          '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
            '<p style="margin:0 0 12px;">Halo <strong>' + escapeHtml(recipientName) + '</strong>,</p>' +
            '<p style="margin:0 0 16px;">Anda telah ditambahkan sebagai pengguna pada <strong>Portal Pengurus / Buna</strong> ' + escapeHtml(orgName) + '.</p>' +
            '<div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">' +
              '<p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Detail Akses</p>' +
              '<ul style="margin:0;padding-left:18px;">' +
                '<li><strong>Email:</strong> ' + escapeHtml(String(user.email)) + '</li>' +
                '<li><strong>Peran:</strong> ' + escapeHtml(roleName) + '</li>' +
                '<li><strong>Status:</strong> ' + escapeHtml(String(user.status) === "suspended" ? "Ditangguhkan" : "Aktif") + '</li>' +
                '<li><strong>Diundang oleh:</strong> ' + escapeHtml(inviter) + '</li>' +
              '</ul>' +
            '</div>' +
            '<p style="margin:0 0 16px;">Silakan masuk menggunakan akun Google dengan email yang terdaftar.</p>' +
            '<p style="margin:0 0 20px;"><a href="' + escapeHtml(bunaUrl) + '" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Buka Portal Pengurus (/buna)</a></p>' +
            '<p style="margin:0;font-size:12px;color:#64748b;">Jika tombol tidak berfungsi, buka tautan ini: <a href="' + escapeHtml(bunaUrl) + '" style="color:#BD428D;text-decoration:none;">' + escapeHtml(bunaUrl) + '</a></p>' +
          '</div>' +
          '<div style="padding:0 24px 24px;font-size:12px;line-height:1.7;color:#64748b;">' +
            '<hr style="border:none;border-top:1px solid #f1c4d6;margin:0 0 16px;" />' +
            '<p style="margin:0;">Jika Anda merasa tidak seharusnya menerima email ini, silakan hubungi pengurus ' + escapeHtml(orgName) + '.</p>' +
          '</div>' +
        '</div>' +
      '</div>';
    GmailApp.sendEmail(String(user.email), subject, body, {
      htmlBody: htmlBody,
      name: orgName
    });
    if (typeof appendLog_ === "function") {
      appendLog_("ADMIN_INVITE_EMAIL", inviter, "Sent admin invite email to " + String(user.email) + " role=" + roleName, "", "success", {
        targetType: "user",
        targetId: String(user.id || ""),
        outcome: "success"
      });
    }
    return true;
  } catch (e) {
    if (typeof appendLog_ === "function") {
      appendLog_("ADMIN_INVITE_EMAIL", "System", "Failed to send admin invite email to " + String(user && user.email || ""), "", "failed", {
        targetType: "user",
        targetId: String(user && user.id || ""),
        outcome: "failed"
      });
    }
    return false;
  }
}

function handleSendTestEmail_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "emails.send_test");
  if (!auth.ok) return auth.response;

  var config = getSystemConfig_();
  var toEmail = String(config.contactEmail || "").trim().toLowerCase();
  if (!toEmail || toEmail.indexOf("@") === -1) {
    return jsonResponse_({ success: false, error: "Email Pengurus belum dikonfigurasi." });
  }

  var subjectTemplate = String(payload.subject || "");
  var bodyTemplate = String(payload.body || "");
  if (!subjectTemplate && !bodyTemplate) {
    return jsonResponse_({ success: false, error: "Subjek atau isi email uji coba kosong." });
  }

  var requestedAdditional = Array.isArray(payload.additionalRecipients) ? payload.additionalRecipients : [];
  var extraRecipients = [];
  var seenExtra = {};
  seenExtra[toEmail] = true;
  for (var j = 0; j < requestedAdditional.length && extraRecipients.length < 20; j++) {
    var re = String(requestedAdditional[j] || "").trim().toLowerCase();
    if (!re || re.indexOf("@") === -1 || seenExtra[re]) continue;
    seenExtra[re] = true;
    extraRecipients.push(re);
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

  var tz = typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB");
  var sampleExtra = {
    previousVisitDate: formatDisplayDate_("2026-11-10", config.dateFormat),
    previousTimeSlot: formatTimeForDisplay_("09:00", config.timeFormat) + " - " + formatTimeForDisplay_("10:00", config.timeFormat) + " " + tz
  };
  var vars = buildTemplateVars_(sampleBooking, config, sampleExtra);
  var subject = renderTemplate_(subjectTemplate, vars);
  var body = renderTemplate_(bodyTemplate, vars);

  if (!subject) subject = "[Uji Coba] Informasi Kunjungan " + (config.organizationName || ORG_NAME);
  if (!body) body = "Ini adalah email uji coba template notifikasi.";

  try {
    var htmlBody = bodyToHtml_(body, config);
    var senderName = (config.organizationName || ORG_NAME) + " (Uji Coba)";
    GmailApp.sendEmail(toEmail, subject, body, { htmlBody: htmlBody, name: senderName });

    var failedExtra = [];
    for (var k = 0; k < extraRecipients.length; k++) {
      try {
        GmailApp.sendEmail(extraRecipients[k], subject, body, { htmlBody: htmlBody, name: senderName });
      } catch (extraErr) {
        failedExtra.push(extraRecipients[k]);
      }
    }

    var sentTotal = 1 + (extraRecipients.length - failedExtra.length);
    appendLog_("EMAIL_TEST", "Admin", "Test email sent to " + toEmail + (extraRecipients.length ? (" + " + extraRecipients.length + " additional") : ""), "", failedExtra.length ? "partial" : "success");
    if (failedExtra.length) {
      return jsonResponse_({ success: true, message: "Email uji coba terkirim ke " + sentTotal + " penerima. Gagal ke: " + failedExtra.join(", ") + "." });
    }
    var message = extraRecipients.length
      ? "Email uji coba berhasil dikirim ke " + toEmail + " dan " + extraRecipients.length + " penerima admin tambahan."
      : "Email uji coba berhasil dikirim ke " + toEmail + ".";
    return jsonResponse_({ success: true, message: message });
  } catch (err) {
    appendErrorLog_("ERROR", "handleSendTestEmail_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal mengirim email uji coba: " + String(err) });
  }
}

function sendDeclineEmail_(booking, reason, config, actor) {
  if (!booking) return;
  if (reason && !booking.adminNotes) booking.adminNotes = reason;
  sendTemplateEmail_("rejectionNotification", booking, config, null, { actor: actor || "System" });
}

function sendScheduleChangeEmail_(booking, previousVisitDate, previousStart, previousEnd, config, actor, options) {
  options = options || {};
  if (!booking) return options.returnStatus === true ? { status: "skipped" } : undefined;

  var tz = typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB");
  var oldDate = formatDisplayDate_(previousVisitDate, config.dateFormat);
  var oldTime = formatTimeForDisplay_(previousStart, config.timeFormat) + " - " + formatTimeForDisplay_(previousEnd, config.timeFormat) + " " + tz;
  return sendTemplateEmail_("scheduleChange", booking, config, {
    previousVisitDate: oldDate,
    previousTimeSlot: oldTime
  }, { actor: actor || "System", returnStatus: options.returnStatus === true });
}

function textToHtml_(text) {
  return escapeHtml(text).replace(/\n/g, "<br>");
}

/** Renders admin-authored HTML as HTML; plain text is wrapped in a branded, email-safe layout. */
function bodyToHtml_(body, config) {
  var text = String(body || "");
  if (!text) return "";

  var cfg = config || {};
  var orgName = cfg.organizationName || ORG_NAME;
  var orgAddress = cfg.location || ORG_ADDRESS;
  var orgPhone = cfg.contactPhone || ORG_PHONE;
  var baseUrl = ((cfg.publicContent && String(cfg.publicContent.bookingUrl || "").trim()) ? String(cfg.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/").replace(/\/+$/, "");
  var logoUrl = baseUrl + "/assets/img/rans-logo.png";

  // If body already looks like a full/structured HTML email or rich template, send as-is.
  if (/<html[\s>]/i.test(text) || /<!doctype/i.test(text)) return text;
  if (/<body[\s>]/i.test(text)) return text;
  // Customised HTML saved before the logo header existed: keep it, add the brand strip when no logo is present.
  if (/<[a-z][\s\S]*>/i.test(text)) {
    if (/<img[\s>]/i.test(text)) return text;
    return '<div style="margin:0;padding:16px 24px;background:#fff7fa;border-bottom:1px solid #f1d4e1;text-align:center;">' +
      '<img src="' + logoUrl + '" width="48" height="48" alt="' + escapeHtml(orgName) + '" style="display:inline-block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;" />' +
    '</div>' + text;
  }

  // Plain text fallback: render with a simple professional branded wrapper.
  return '' +
    '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
      '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
        '<div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:18px 24px;color:#ffffff;">' +
          '<div style="margin:0 0 12px;"><img src="' + logoUrl + '" width="48" height="48" alt="' + escapeHtml(orgName) + '" style="display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;" /></div>' +
          '<h2 style="margin:0;font-size:18px;line-height:1.3;">' + escapeHtml(orgName) + '</h2>' +
        '</div>' +
        '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
          textToHtml_(text) +
        '</div>' +
        '<div style="border-top:1px solid #f1c4d6;padding:16px 24px;font-size:12px;line-height:1.7;color:#64748b;">' +
          '<p style="margin:0;">' + escapeHtml(orgName) + '<br/>' + escapeHtml(orgAddress) + '<br/>WhatsApp: ' + escapeHtml(orgPhone) + '</p>' +
          '<p style="margin:8px 0 0;"><a href="' + baseUrl + '" style="color:#BD428D;text-decoration:none;font-weight:600;">' + escapeHtml(baseUrl) + '</a></p>' +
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

function getCalendarSettings_(config) {
  var cfg = config || getSystemConfig_();
  if (typeof normalizeCalendarEventSettings_ === "function") {
    return normalizeCalendarEventSettings_(cfg.calendarSettings, cfg);
  }
  return {
    enabled: true,
    titleTemplate: "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)",
    descriptionTemplate: "RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}",
    location: String(cfg.location || ORG_ADDRESS),
    reminderMinutes: 0,
    calendarId: ""
  };
}

function resolveBookingCalendar_(config) {
  var calSettings = getCalendarSettings_(config);
  var calendarId = String(calSettings.calendarId || "").trim();
  if (calendarId) {
    var byId = CalendarApp.getCalendarById(calendarId);
    if (!byId) {
      throw new Error("Kalender tidak ditemukan atau tidak dapat diakses: " + calendarId);
    }
    return { calendar: byId, calendarId: calendarId, calSettings: calSettings };
  }
  var def = CalendarApp.getDefaultCalendar();
  if (!def) throw new Error("Kalender default Apps Script tidak tersedia.");
  var defId = "";
  try { defId = String(def.getId() || "").trim(); } catch (e) {}
  return { calendar: def, calendarId: defId, calSettings: calSettings };
}

function buildBookingCalendarPayload_(booking, config) {
  var cfg = config || getSystemConfig_();
  var calSettings = getCalendarSettings_(cfg);
  var tzOffset = (typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : "WIB") === "WITA" ? "+08:00" : ((typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : "WIB") === "WIT" ? "+09:00" : "+07:00");
  var startDateTime = new Date(booking.visitDate + "T" + booking.timeSlotStart + ":00" + tzOffset);
  var endDateTime = new Date(booking.visitDate + "T" + booking.timeSlotEnd + ":00" + tzOffset);
  var marker = "RAnS Booking ID: " + booking.id;
  var vars = buildTemplateVars_(booking, cfg);
  var title = renderTemplate_(calSettings.titleTemplate || "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)", vars);
  if (!title) title = "Kunjungan RAnS: " + booking.visitorName + " (" + booking.visitorCount + " org)";
  var description = renderTemplate_(calSettings.descriptionTemplate || ("RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}"), vars);
  if (description.indexOf(marker) === -1) description = marker + "\n" + description;
  var location = String(calSettings.location || cfg.location || ORG_ADDRESS);
  var reminderMinutes = Math.min(10080, Math.max(0, Math.floor(Number(calSettings.reminderMinutes) || 0)));
  return {
    calSettings: calSettings,
    startDateTime: startDateTime,
    endDateTime: endDateTime,
    marker: marker,
    title: title,
    description: description,
    location: location,
    reminderMinutes: reminderMinutes
  };
}

function findBookingCalendarEvent_(calendar, booking, payload) {
  var eventId = String(booking.calendarEventId || "").trim();
  if (eventId) {
    try {
      var byId = CalendarApp.getEventById(eventId);
      if (byId) return byId;
    } catch (eventLookupErr) {
      throw eventLookupErr;
    }
  }
  if (!calendar || !payload || isNaN(payload.startDateTime.getTime())) return null;
  try {
    var events = calendar.getEventsForDay(payload.startDateTime);
    for (var i = 0; i < events.length; i++) {
      if (String(events[i].getDescription() || "").indexOf(payload.marker) !== -1) return events[i];
    }
  } catch (scanErr) {
    throw scanErr;
  }
  return null;
}

function applyCalendarEventFields_(event, booking, payload) {
  event.setTitle(payload.title);
  event.setDescription(payload.description);
  try { event.setLocation(payload.location); } catch (e) {}
  try { event.setTime(payload.startDateTime, payload.endDateTime); } catch (timeErr) {
    // Fallback for rare cases: recreate by deleting and letting caller create a new one.
    throw timeErr;
  }
  try {
    event.removeAllReminders();
    if (payload.reminderMinutes > 0) event.addPopupReminder(payload.reminderMinutes);
  } catch (remErr) {}
  if (booking.email && booking.email.indexOf("@") !== -1) {
    try { event.addGuest(booking.email); } catch (guestErr) {}
  }
}

function upsertApprovedBookingCalendarEvent_(booking, config, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function finish(value, status) { return returnStatus ? { booking: value, status: status } : value; }
  if (!booking || !booking.id) return finish(booking, "skipped");
  if (String(booking.status || "") !== "approved") return finish(booking, "skipped");
  if (!booking.visitDate || !booking.timeSlotStart || !booking.timeSlotEnd) return finish(booking, "skipped");

  var cfg = config || getSystemConfig_();
  var calSettings = getCalendarSettings_(cfg);
  if (calSettings.enabled === false) return finish(booking, "skipped");

  var payload = buildBookingCalendarPayload_(booking, cfg);
  if (isNaN(payload.startDateTime.getTime()) || isNaN(payload.endDateTime.getTime()) || payload.endDateTime <= payload.startDateTime) {
    return finish(booking, "skipped");
  }

  var resolved = resolveBookingCalendar_(cfg);
  var calendar = resolved.calendar;
  var calendarId = resolved.calendarId;
  var event = findBookingCalendarEvent_(calendar, booking, payload);

  if (event) {
    try {
      applyCalendarEventFields_(event, booking, payload);
    } catch (updateErr) {
      // If updating fails, remove the stale event before creating its replacement.
      try { event.deleteEvent(); } catch (delErr) { throw delErr; }
      event = null;
    }
  }

  if (!event) {
    event = calendar.createEvent(payload.title, payload.startDateTime, payload.endDateTime, {
      description: payload.description,
      location: payload.location
    });
    try {
      event.removeAllReminders();
      if (payload.reminderMinutes > 0) event.addPopupReminder(payload.reminderMinutes);
    } catch (remErr) {}
    if (booking.email && booking.email.indexOf("@") !== -1) {
      try { event.addGuest(booking.email); } catch (guestErr) {}
    }
  }

  var eventId = "";
  try { eventId = String(event.getId() || "").trim(); } catch (idErr) { throw idErr; }
  if (!eventId) throw new Error("Calendar event ID was not returned after upsert.");
  var syncedAt = new Date().toISOString();
  var persisted = persistBookingCalendarFields_(booking.id, {
    calendarEventId: eventId,
    calendarSyncedAt: syncedAt,
    calendarId: calendarId
  });
  if (!persisted) throw new Error("Unable to persist calendar event metadata for booking " + booking.id + ".");
  return finish(persisted, "ok");
}

function removeBookingCalendarEvent_(booking, config, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function finish(value, status) { return returnStatus ? { booking: value, status: status } : value; }
  if (!booking || !booking.id) return finish(booking, "skipped");
  var cfg = config || getSystemConfig_();
  var calSettings = getCalendarSettings_(cfg);
  var hadSync = !!(booking.calendarEventId || booking.calendarSyncedAt || booking.calendarId);
  // If sync is disabled and this booking was never synced, nothing needs cleanup.
  if (calSettings.enabled === false && !hadSync) return finish(booking, "skipped");

  var payload = null;
  if (booking.visitDate && booking.timeSlotStart && booking.timeSlotEnd) {
    payload = buildBookingCalendarPayload_(booking, cfg);
  }

  var calendar = resolveBookingCalendar_(cfg).calendar;
  var event = null;
  var eventId = String(booking.calendarEventId || "").trim();
  if (hadSync && !eventId && !payload) {
    throw new Error("Cannot locate a previously synced calendar event for booking " + booking.id + ".");
  }
  if (eventId) {
    event = CalendarApp.getEventById(eventId);
  }
  if (!event && calendar && payload) {
    event = findBookingCalendarEvent_(calendar, booking, payload);
  }
  if (event) {
    try { event.deleteEvent(); } catch (delErr) {
      appendErrorLog_("WARN", "removeBookingCalendarEvent_", booking.id, String(delErr), delErr && delErr.stack ? delErr.stack : "");
      throw delErr;
    }
  }

  if (hadSync || event) {
    var persisted = persistBookingCalendarFields_(booking.id, {
      calendarEventId: "",
      calendarSyncedAt: "",
      calendarId: ""
    });
    if (!persisted) throw new Error("Unable to persist calendar cleanup metadata for booking " + booking.id + ".");
    return finish(persisted, "ok");
  }
  return finish(booking, "skipped");
}

function syncBookingCalendarLifecycle_(booking, config, previousStatus, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function result(value, outcome) { return returnStatus ? { booking: value, status: outcome } : value; }
  if (!booking) return result(booking, "skipped");
  var cfg = config || getSystemConfig_();
  var status = String(booking.status || "");
  var prev = String(previousStatus == null ? "" : previousStatus);
  try {
    if (status === "approved") {
      var upsertResult = upsertApprovedBookingCalendarEvent_(booking, cfg, { returnStatus: true });
      return result(upsertResult && upsertResult.booking ? upsertResult.booking : booking, upsertResult && upsertResult.status ? upsertResult.status : "failed");
    }
    if (status === "declined" || status === "cancelled" || status === "no_show") {
      var removeResult = removeBookingCalendarEvent_(booking, cfg, { returnStatus: true });
      return result(removeResult && removeResult.booking ? removeResult.booking : booking, removeResult && removeResult.status ? removeResult.status : "failed");
    }
    // pending/completed: keep completed events, no event for pending. Clean up if pending has stale sync.
    if (status === "pending" && (booking.calendarEventId || booking.calendarSyncedAt)) {
      var pendingCleanupResult = removeBookingCalendarEvent_(booking, cfg, { returnStatus: true });
      return result(pendingCleanupResult && pendingCleanupResult.booking ? pendingCleanupResult.booking : booking, pendingCleanupResult && pendingCleanupResult.status ? pendingCleanupResult.status : "failed");
    }
    // completed keeps event per approved lifecycle; do not remove.
    return result(booking, "skipped");
  } catch (err) {
    appendErrorLog_("WARN", "syncBookingCalendarLifecycle_", booking.id, String(err), err && err.stack ? err.stack : "");
    Logger.log("Calendar sync warning (" + booking.id + ", " + prev + "->" + status + "): " + err.toString());
    return result(booking, "failed");
  }
}

// Backward-compatible alias used by older internal callers.
function createCalendarEvent_(booking, config) {
  return syncBookingCalendarLifecycle_(booking, config, "");
}

function handleTestCalendarConnection_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "calendar.manage");
  if (!auth.ok) return auth.response;

  var config = getSystemConfig_();
  var requestedId = String(payload.calendarId == null ? "" : payload.calendarId).trim();
  var testConfig = config;
  if (requestedId || (payload.calendarId !== undefined && payload.calendarId !== null)) {
    testConfig = {};
    for (var k in config) {
      if (Object.prototype.hasOwnProperty.call(config, k)) testConfig[k] = config[k];
    }
    testConfig.calendarSettings = normalizeCalendarEventSettings_(
      Object.assign({}, config.calendarSettings || {}, { calendarId: requestedId }),
      config
    );
  }

  try {
    var resolved = resolveBookingCalendar_(testConfig);
    var cal = resolved.calendar;
    var calendarName = "";
    var calendarId = resolved.calendarId || "";
    try { calendarName = String(cal.getName() || "").trim(); } catch (nameErr) {}
    if (!calendarId) {
      try { calendarId = String(cal.getId() || "").trim(); } catch (idErr) {}
    }
    appendLog_("CALENDAR_TEST", "Admin", "Calendar connection OK: " + (calendarName || calendarId || "default"), "");
    return jsonResponse_({
      success: true,
      calendarName: calendarName,
      calendarId: calendarId,
      message: calendarName
        ? "Koneksi kalender berhasil: " + calendarName + (calendarId ? " (" + calendarId + ")" : "")
        : "Koneksi kalender berhasil."
    });
  } catch (err) {
    appendErrorLog_("WARN", "handleTestCalendarConnection_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({
      success: false,
      error: "Gagal terhubung ke kalender: " + String(err && err.message ? err.message : err)
    });
  }
}

function handleSyncBookingCalendar_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "calendar.manage");
  if (!auth.ok) return auth.response;

  var bookingId = String(payload.bookingId || "").trim();
  if (!bookingId) return jsonResponse_({ success: false, error: "ID booking wajib diisi." });

  var booking = findBookingById_(bookingId);
  if (!booking) return jsonResponse_({ success: false, error: "Reservasi tidak ditemukan." });

  var config = getSystemConfig_();
  var calSettings = getCalendarSettings_(config);
  if (calSettings.enabled === false) {
    return jsonResponse_({ success: false, error: "Sinkronisasi kalender dinonaktifkan di konfigurasi." });
  }

  try {
    var updated = booking;
    if (booking.status === "approved" || (booking.status === "completed" && booking.calendarEventId)) {
      // Completed bookings keep their event; allow manual refresh of details.
      var previousStatus = booking.status;
      updated = upsertApprovedBookingCalendarEvent_(Object.assign({}, booking, { status: "approved" }), config);
      // Preserve actual booking status in memory/returned object if it was completed.
      if (previousStatus === "completed") {
        updated.status = "completed";
      }
    } else {
      updated = syncBookingCalendarLifecycle_(booking, config, booking.status);
    }
    appendLog_("CALENDAR_SYNC", "Admin", "Manual calendar sync for " + bookingId + " (" + booking.status + ")", bookingId);
    return jsonResponse_({ success: true, booking: updated });
  } catch (err) {
    appendErrorLog_("WARN", "handleSyncBookingCalendar_", bookingId, String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal menyinkronkan kalender: " + String(err && err.message ? err.message : err) });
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
  var autoSettings = typeof normalizeAutomationSettings_ === "function"
    ? normalizeAutomationSettings_(config.automationSettings, config)
    : { autoCompleteGraceHours: Math.max(0, Number(config.thankYouDelayHours) || 0), reminderEnabled: (Number(config.reminderLeadHours) || 0) > 0, thankYouEnabled: true, thankYouDisabledStatuses: ["declined", "cancelled", "no_show"] };
  var graceHours = Math.max(0, Number(autoSettings.autoCompleteGraceHours != null ? autoSettings.autoCompleteGraceHours : config.thankYouDelayHours) || 0);
  var completedCount = 0;

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;

    var booking = rowToBooking_(data[i]);
    if (booking.status !== "approved") continue;

    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);
    if (isNaN(end.getTime())) continue;
    if (end.getTime() + graceHours * 60 * 60 * 1000 > now.getTime()) continue;

    sheet.getRange(i + 1, 13).setValue("completed");
    booking.status = "completed";
    data[i][12] = "completed";

    var canSendThankYou = !booking.thankYouSent;
    if (canSendThankYou && typeof shouldSendThankYou_ === "function") canSendThankYou = shouldSendThankYou_(config, booking.status);
    if (canSendThankYou) {
      try {
        var sent = sendTemplateEmail_("thankYouNote", booking, config, null, { actor: "Automation" });
        if (sent) {
          sheet.getRange(i + 1, 17).setValue(true);
          booking.thankYouSent = true;
          data[i][16] = true;
        }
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
  // Hourly trigger keeps reminder/thank-you timing reliable (the previous daily 08:00
  // trigger could miss the reminder window). Digest/SLA are guarded for idempotency.
  ScriptApp.newTrigger("runDailyAutomations")
    .timeBased()
    .everyHours(1)
    .create();
}

function runDailyAutomations() {
  var config = getSystemConfig_();
  try {
    pruneAuditLogs_(config);
  } catch (pruneErr) {
    Logger.log("Audit retention warning: " + pruneErr.toString());
  }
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
  var autoSettings = typeof normalizeAutomationSettings_ === "function"
    ? normalizeAutomationSettings_(config.automationSettings, config)
    : { autoCompleteGraceHours: Math.max(0, Number(config.thankYouDelayHours) || 0), reminderEnabled: reminderHours > 0, thankYouEnabled: true, thankYouDisabledStatuses: ["declined", "cancelled", "no_show"] };
  var reminderEnabled = autoSettings.reminderEnabled !== false && reminderHours > 0;
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);
  var workflow = typeof normalizeApprovalWorkflow_ === "function" ? normalizeApprovalWorkflow_(config.approvalWorkflow) : null;
  var pendingSlaHours = workflow ? Math.max(0, Number(workflow.pendingSlaNotifyHours) || 0) : 0;
  var slaNotifiedCount = 0;

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    var booking = rowToBooking_(data[i]);
    var start = parseDateTime_(booking.visitDate, booking.timeSlotStart);
    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);

    if (pendingSlaHours > 0 && booking.status === "pending" && slaNotifiedCount < 20) {
      var created = new Date(booking.createdAt || "");
      if (!isNaN(created.getTime())) {
        var ageHours = (now.getTime() - created.getTime()) / (60 * 60 * 1000);
        // Daily automation: notify roughly once when the booking first crosses the SLA threshold.
        if (ageHours >= pendingSlaHours && ageHours < pendingSlaHours + 24) {
          try {
            var canSendSla = true;
            if (typeof isAdminEventEnabled_ === "function") canSendSla = isAdminEventEnabled_(config, "pendingSla");
            else canSendSla = config.emailNotificationAdmin !== false;
            if (canSendSla) {
              var slaKey = "rans:sla:" + booking.id;
              var alreadyNotifiedSla = false;
              try { alreadyNotifiedSla = PropertiesService.getScriptProperties().getProperty(slaKey) === "1"; } catch (e) {}
              if (!alreadyNotifiedSla) {
                var recipients = typeof getAdminRecipientEmails_ === "function"
                  ? getAdminRecipientEmails_(config)
                  : [String(config.contactEmail || ADMIN_EMAIL || "").trim()].filter(function (e) { return e && e.indexOf("@") !== -1; });
                if (recipients.length) {
                  var slaSubject = "[RAnS] SLA: Reservasi menunggu > " + pendingSlaHours + " jam - " + booking.id;
                  var slaBody =
                    "Reservasi berikut masih berstatus Menunggu dan telah melewati ambang SLA.\n\n" +
                    "ID: " + booking.id + "\n" +
                    "Nama: " + (booking.visitorName || "-") + "\n" +
                    "Tanggal Kunjungan: " + formatDisplayDate_(booking.visitDate, config.dateFormat) + "\n" +
                    "Waktu: " + formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat) + " " + (typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB")) + "\n" +
                    "Jumlah: " + (booking.visitorCount || "-") + " orang\n" +
                    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
                    "Dibuat: " + (booking.createdAt || "-") + "\n\n" +
                    "Mohon tinjau reservasi ini di dasbor admin.";
                  for (var r = 0; r < recipients.length; r++) {
                    try { GmailApp.sendEmail(recipients[r], slaSubject, slaBody, { name: (config.organizationName || ORG_NAME) + " (SLA)" }); } catch (e) {}
                  }
                  try { PropertiesService.getScriptProperties().setProperty(slaKey, "1"); } catch (e) {}
                  appendLog_("SLA_REMINDER", "Automation", "Pending SLA reminder sent for " + booking.id, booking.id);
                  slaNotifiedCount++;
                }
              }
            }
          } catch (slaErr) {
            Logger.log("SLA reminder warning: " + slaErr.toString());
          }
        }
      }
    }

    if (
      reminderEnabled &&
      booking.status === "approved" &&
      !booking.reminderSent &&
      !isNaN(start.getTime())
    ) {
      var untilStart = start.getTime() - now.getTime();
      if (untilStart > 0 && untilStart <= reminderHours * 60 * 60 * 1000) {
        try {
          var reminderSent = sendTemplateEmail_("visitReminder", booking, config, null, { actor: "Automation" });
          if (reminderSent) sheet.getRange(i + 1, 16).setValue(true);
        } catch (reminderErr) {
          appendErrorLog_("WARN", "runDailyAutomations:reminder", booking.id, reminderErr.toString(), reminderErr && reminderErr.stack ? reminderErr.stack : "");
          Logger.log("Reminder warning: " + reminderErr.toString());
        }
      }
    }

    // Catch-up: send thank-you for completed bookings if a previous send failed.
    if (
      booking.status === "completed" &&
      !booking.thankYouSent &&
      !isNaN(end.getTime())
    ) {
      var canSendThankYouCatchup = true;
      if (typeof shouldSendThankYou_ === "function") canSendThankYouCatchup = shouldSendThankYou_(config, booking.status);
      if (canSendThankYouCatchup && end.getTime() + thankYouDelayHours * 60 * 60 * 1000 <= now.getTime()) {
        try {
          var thankYouSent = sendTemplateEmail_("thankYouNote", booking, config, null, { actor: "Automation" });
          if (thankYouSent) sheet.getRange(i + 1, 17).setValue(true);
        } catch (thankYouErr) {
          appendErrorLog_("WARN", "runDailyAutomations:thankYou", booking.id, thankYouErr.toString(), thankYouErr && thankYouErr.stack ? thankYouErr.stack : "");
          Logger.log("Thank-you warning: " + thankYouErr.toString());
        }
      }
    }
  }

  try {
    sendDailyDigest_(config);
  } catch (digestErr) {
    Logger.log("Daily digest warning: " + digestErr.toString());
  }
}

/**
 * Optional once-a-day summary for admins. Disabled by default so existing
 * installations keep their previous notification volume after upgrading.
 */
function sendDailyDigest_(config) {
  if (typeof isAdminEventEnabled_ === "function" && !isAdminEventEnabled_(config, "dailyDigest")) return false;
  if (typeof isAdminEventEnabled_ !== "function" && (!config.notificationSettings || !config.notificationSettings.adminEvents || config.notificationSettings.adminEvents.dailyDigest !== true)) return false;

  var recipients = typeof getAdminRecipientEmails_ === "function"
    ? getAdminRecipientEmails_(config)
    : [String(config.contactEmail || ADMIN_EMAIL || "").trim()].filter(function (e) { return e && e.indexOf("@") !== -1; });
  if (!recipients.length) return false;

  var today = formatLocalDate_(new Date());
  try {
    var digestProps = PropertiesService.getScriptProperties();
    var digestKey = "rans:dailyDigest:" + today;
    if (digestProps.getProperty(digestKey) === "1") return false;
  } catch (digestGuardErr) {
    // continue without guard rather than skipping digest forever
  }
  var bookings = getAllBookings_();
  var todaysVisits = [];
  var pending = [];
  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    if (b.visitDate === today && (b.status === "approved" || b.status === "pending")) todaysVisits.push(b);
    if (b.status === "pending") pending.push(b);
  }

  function lineFor(b) {
    return "- " + b.id + " · " + (b.visitorName || "-") + " · " +
      formatDisplayDate_(b.visitDate, config.dateFormat) + " " +
      formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + "-" +
      formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat) + " · " +
      (b.visitorCount || 0) + " orang · " + b.status;
  }

  var lines = [];
  lines.push("Ringkasan harian RAnS Booking — " + formatDisplayDate_(today, config.dateFormat));
  lines.push("");
  lines.push("Kunjungan hari ini: " + todaysVisits.length);
  for (var v = 0; v < todaysVisits.length && v < 15; v++) lines.push(lineFor(todaysVisits[v]));
  if (todaysVisits.length > 15) lines.push("- … dan " + (todaysVisits.length - 15) + " kunjungan lain");
  lines.push("");
  lines.push("Reservasi menunggu tindakan: " + pending.length);
  for (var p = 0; p < pending.length && p < 15; p++) lines.push(lineFor(pending[p]));
  if (pending.length > 15) lines.push("- … dan " + (pending.length - 15) + " reservasi lain");
  lines.push("");
  lines.push("Buka dashboard admin untuk melihat detail lengkap.");

  var subject = "[RAnS] Ringkasan Harian - " + formatDisplayDate_(today, config.dateFormat);
  var body = lines.join("\n");
  var sent = 0;
  for (var r = 0; r < recipients.length; r++) {
    try {
      GmailApp.sendEmail(recipients[r], subject, body, { name: (config.organizationName || ORG_NAME) + " (Ringkasan)" });
      sent++;
    } catch (e) {
      // continue to other recipients
    }
  }
  if (sent > 0) {
    try { PropertiesService.getScriptProperties().setProperty("rans:dailyDigest:" + today, "1"); } catch (e) {}
    appendLog_("DAILY_DIGEST", "Automation", "Daily digest sent to " + sent + " recipient(s)", "");
  }
  return sent > 0;
}

/** Removes audit/error log rows older than `securitySettings.auditRetentionDays`. */
function pruneAuditLogs_(config) {
  var sec = typeof normalizeSecuritySettings_ === "function"
    ? normalizeSecuritySettings_(config.securitySettings)
    : { auditRetentionDays: 0 };
  var days = Math.max(0, Number(sec.auditRetentionDays) || 0);
  if (days <= 0) return 0;
  var cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  var removed = pruneLogSheet_(getLogsSheet_(), cutoff) + pruneLogSheet_(getErrorLogsSheet_(), cutoff);
  if (removed > 0) appendLog_("AUDIT_PRUNE", "Automation", "Removed " + removed + " log row(s) older than " + days + " days", "");
  return removed;
}

function pruneLogSheet_(sheet, cutoffMs) {
  var data = sheet.getDataRange().getValues();
  var removed = 0;
  for (var i = data.length - 1; i >= 1; i--) {
    var value = data[i][1];
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime()) || date.getTime() >= cutoffMs) continue;
    sheet.deleteRow(i + 1);
    removed++;
  }
  return removed;
}

function formatLocalDate_(date) {
  var y = date.getFullYear();
  var m = date.getMonth() + 1;
  var d = date.getDate();
  return String(y) + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
}

/** Local calendar day for a Date or timestamp string, so date filters match the UI. */
function localDayFromValue_(value) {
  var date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return String(value || "").slice(0, 10);
  return formatLocalDate_(date);
}

/**
 * Returns newest-first audit logs with optional filters, capped for payload
 * size. Used by the admin activity-log tab in webhook mode.
 */
function getActivityLogs_(filters) {
  filters = filters || {};
  var limit = Math.min(200, Math.max(1, Math.floor(Number(filters.limit) || 100)));
  var offset = Math.max(0, Math.floor(Number(filters.offset) || 0));
  var action = String(filters.action || "").trim().toUpperCase();
  var actor = String(filters.actor || "").trim().toLowerCase();
  var search = String(filters.search || "").trim().toLowerCase();
  var from = String(filters.from || "").trim();
  var to = String(filters.to || "").trim();
  var outcomeFilter = String(filters.outcome || "").trim().toLowerCase();
  var targetTypeFilter = String(filters.targetType || "").trim().toLowerCase();
  var logs = [];
  var totalMatches = 0;

  var sheet = getLogsSheet_();
  var hasFilters = !!(action || actor || search || from || to || outcomeFilter || targetTypeFilter);
  var data;
  var fastPath = false;
  var fastTotal = 0;
  if (!hasFilters) {
    var lastRow = sheet.getLastRow();
    fastTotal = Math.max(0, lastRow - 1);
    var endRow = lastRow - offset;
    var startRow = Math.max(2, endRow - limit + 1);
    var numRows = endRow >= 2 ? (endRow - startRow + 1) : 0;
    var headerRow = sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0];
    var tailRows = numRows > 0 ? sheet.getRange(startRow, 1, numRows, sheet.getLastColumn()).getValues() : [];
    data = [headerRow].concat(tailRows);
    fastPath = true;
  } else {
    data = sheet.getDataRange().getValues();
  }

  // Header-aware column mapping (backward compatible with old 6-col layout).
  var header = (data.length > 0 && data[0]) ? data[0] : [];
  var col = {
    id: 0, timestamp: 1, action: 2, bookingId: 3, actor: 4, status: -1, details: 5,
    actorUserId: -1, actorGoogleSubjectId: -1, actorEmail: -1, actorDisplayName: -1,
    actorUsername: -1, actorRole: -1, targetType: -1, targetId: -1,
    previousValue: -1, newValue: -1, requestId: -1, outcome: -1, ipAddress: -1, userAgent: -1
  };
  var hasHeader = false;
  for (var h = 0; h < header.length; h++) {
    var label = String(header[h] == null ? "" : header[h]).trim().toLowerCase();
    if (label === "log id") { col.id = h; hasHeader = true; }
    else if (label === "timestamp") { col.timestamp = h; hasHeader = true; }
    else if (label === "action") { col.action = h; hasHeader = true; }
    else if (label === "booking id") { col.bookingId = h; hasHeader = true; }
    else if (label === "actor") { col.actor = h; hasHeader = true; }
    else if (label === "status") { col.status = h; hasHeader = true; }
    else if (label === "details" || label === "detail") { col.details = h; hasHeader = true; }
    else if (label === "actor user id") { col.actorUserId = h; }
    else if (label === "actor google subject id") { col.actorGoogleSubjectId = h; }
    else if (label === "actor email") { col.actorEmail = h; }
    else if (label === "actor display name") { col.actorDisplayName = h; }
    else if (label === "actor username") { col.actorUsername = h; }
    else if (label === "actor role") { col.actorRole = h; }
    else if (label === "target type") { col.targetType = h; }
    else if (label === "target id") { col.targetId = h; }
    else if (label === "previous value") { col.previousValue = h; }
    else if (label === "new value") { col.newValue = h; }
    else if (label === "request id") { col.requestId = h; }
    else if (label === "outcome") { col.outcome = h; }
    else if (label === "ip address") { col.ipAddress = h; }
    else if (label === "user agent") { col.userAgent = h; }
  }
  // Old 6-column rows have no Status column: [id, ts, action, bookingId, actor, details].
  if (!hasHeader && header.length <= 6) {
    col.status = -1;
    col.details = 5;
  }

  function cellAt(row, index) {
    if (index < 0 || index >= row.length) return "";
    return row[index];
  }

  // Scan newest-first (sheet is append-ordered) so we only materialize the
  // requested page while still counting total matches for pagination.
  for (var i = data.length - 1; i >= 1; i--) {
    var row = data[i];
    if (!row[col.id] && !row[col.action]) continue;
    var timestampRaw = row[col.timestamp];
    var timestamp = timestampRaw instanceof Date ? timestampRaw.toISOString() : String(timestampRaw || "");
    var day = localDayFromValue_(timestampRaw);
    var rowAction = String(row[col.action] || "");
    var rowActor = String(row[col.actor] || "");
    var bookingId = String(row[col.bookingId] || "");
    var rowStatus = col.status >= 0 ? String(row[col.status] || "") : "";
    var details = String(row[col.details] || "");
    // Guard against legacy/misaligned 6-col row read with 7-col header map.
    if (col.status >= 0 && row.length <= 6 && !rowStatus && details === "") {
      details = String(row[5] || "");
    }

    var actorUserId = String(cellAt(row, col.actorUserId) || "");
    var actorGoogleSubjectId = String(cellAt(row, col.actorGoogleSubjectId) || "");
    var actorEmail = String(cellAt(row, col.actorEmail) || "");
    var actorDisplayName = String(cellAt(row, col.actorDisplayName) || "");
    var actorUsername = String(cellAt(row, col.actorUsername) || "");
    var actorRole = String(cellAt(row, col.actorRole) || "");
    var targetType = String(cellAt(row, col.targetType) || "");
    var targetId = String(cellAt(row, col.targetId) || "");
    var previousValue = String(cellAt(row, col.previousValue) || "");
    var newValue = String(cellAt(row, col.newValue) || "");
    var requestId = String(cellAt(row, col.requestId) || "");
    var outcome = String(cellAt(row, col.outcome) || "");
    var ipAddress = String(cellAt(row, col.ipAddress) || "");
    var userAgent = String(cellAt(row, col.userAgent) || "");

    if (!fastPath) {
      if (action && rowAction.toUpperCase() !== action) continue;
      if (actor && rowActor.toLowerCase().indexOf(actor) === -1) continue;
      if (outcomeFilter && outcome.toLowerCase() !== outcomeFilter) continue;
      if (targetTypeFilter && targetType.toLowerCase() !== targetTypeFilter) continue;
      if (from && day && day < from) continue;
      if (to && day && day > to) continue;
      if (search) {
        var haystack = (
          rowAction + " " + rowActor + " " + rowStatus + " " + details + " " + bookingId + " " +
          actorEmail + " " + actorDisplayName + " " + actorUsername + " " + actorRole + " " +
          targetType + " " + targetId + " " + previousValue + " " + newValue + " " + outcome
        ).toLowerCase();
        if (haystack.indexOf(search) === -1) continue;
      }

      if (totalMatches >= offset && logs.length < limit) {
        logs.push({
          id: String(row[col.id] || ""),
          timestamp: timestamp,
          action: rowAction,
          actor: rowActor,
          status: rowStatus,
          details: details,
          bookingId: bookingId,
          actorUserId: actorUserId,
          actorGoogleSubjectId: actorGoogleSubjectId,
          actorEmail: actorEmail,
          actorDisplayName: actorDisplayName,
          actorUsername: actorUsername,
          actorRole: actorRole,
          targetType: targetType,
          targetId: targetId,
          previousValue: previousValue,
          newValue: newValue,
          requestId: requestId,
          outcome: outcome,
          ipAddress: ipAddress,
          userAgent: userAgent
        });
      }
      totalMatches++;
      continue;
    }

    // Fast path: data already contains only the requested page window.
    logs.push({
      id: String(row[col.id] || ""),
      timestamp: timestamp,
      action: rowAction,
      actor: rowActor,
      status: rowStatus,
      details: details,
      bookingId: bookingId,
      actorUserId: actorUserId,
      actorGoogleSubjectId: actorGoogleSubjectId,
      actorEmail: actorEmail,
      actorDisplayName: actorDisplayName,
      actorUsername: actorUsername,
      actorRole: actorRole,
      targetType: targetType,
      targetId: targetId,
      previousValue: previousValue,
      newValue: newValue,
      requestId: requestId,
      outcome: outcome,
      ipAddress: ipAddress,
      userAgent: userAgent
    });
  }
  return { logs: logs, total: fastPath ? fastTotal : totalMatches };
}

// Backward-compatible helper: reminder emails now use the visitReminder template.
function sendReminderEmail_(booking, config, actor) {
  sendTemplateEmail_("visitReminder", booking, config, null, { actor: actor || "Automation" });
}

/* =============================== HELPERS =============================== */

function jsonResponse_(data) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

/* ============================ AUDIT CONTEXT ============================ */

/**
 * Per-execution audit context. Apps Script serves one request per execution, so
 * a module-level value is safe and lets every appendLog_ call attribute the
 * real authenticated actor without threading a token through every helper.
 */
var ACTIVE_AUDIT_CONTEXT_ = null;

function setAuditRequestContext_(context) {
  ACTIVE_AUDIT_CONTEXT_ = context || null;
}

function getAuditRequestContext_() {
  return ACTIVE_AUDIT_CONTEXT_;
}

function resolveActorAttribution_(actorLabel, context) {
  var label = String(actorLabel || "").trim();
  var actor = context && context.actor ? context.actor : null;
  var isGenericAdmin =
    !label ||
    label === "Admin" ||
    label === "Admin (viewer)" ||
    label === "Admin (legacy)" ||
    label === "Admin (legacy viewer)";

  if (actor) {
    var display = actor.displayName || actor.email || "Admin";
    return {
      label: isGenericAdmin ? display : label,
      userId: actor.userId || "",
      googleSubjectId: actor.googleSubjectId || "",
      email: actor.email || "",
      displayName: actor.displayName || "",
      username: actor.username || "",
      role: actor.roleId || actor.roleName || ""
    };
  }

  return {
    label: label || "System",
    userId: "",
    googleSubjectId: "",
    email: "",
    displayName: label || "System",
    username: "",
    role: ""
  };
}

function outcomeFromStatus_(status, action) {
  var key = String(status || "").trim().toLowerCase();
  var act = String(action || "").toUpperCase();
  if (key === "failed" || key === "failure" || key === "error") return "failure";
  if (key === "skipped") return "skipped";
  if (key === "sent" || key === "success" || key === "ok") return "success";
  if (act.indexOf("FAILED") !== -1 || act.indexOf("DENIED") !== -1 || act.indexOf("LOCKOUT") !== -1) {
    return "failure";
  }
  return "success";
}

function stringifyLogValue_(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch (e) {
    return String(value);
  }
}

/**
 * Appends one audit row. `meta` carries structured target/change/outcome data;
 * actor identity is resolved from the authenticated request context whenever
 * the caller passes the generic "Admin" label.
 */
function appendLog_(action, actor, details, bookingId, status, meta) {
  try {
    var context = getAuditRequestContext_();
    meta = meta || {};
    var attr = resolveActorAttribution_(actor, context);
    var targetType = String(meta.targetType || (bookingId ? "booking" : ""));
    var targetId = meta.targetId != null ? String(meta.targetId) : (bookingId ? String(bookingId) : "");
    var outcome = String(meta.outcome || outcomeFromStatus_(status, action));
    getLogsSheet_().appendRow([
      "log-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      new Date().toISOString(),
      action,
      bookingId || "",
      attr.label,
      status || "",
      details,
      attr.userId,
      attr.googleSubjectId,
      attr.email,
      attr.displayName,
      attr.username,
      attr.role,
      targetType,
      targetId,
      stringifyLogValue_(meta.previousValue),
      stringifyLogValue_(meta.newValue),
      meta.requestId || (context && context.requestId) || "",
      outcome,
      meta.ipAddress || (context && context.ipAddress) || "",
      meta.userAgent || (context && context.userAgent) || ""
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
