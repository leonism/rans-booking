/* ================================ EMAIL ================================ */

function buildTemplateVars_(b, config) {
  return {
    visitorName: b.visitorName || "",
    bookingId: b.id || "",
    visitDate: formatDisplayDate_(b.visitDate, config.dateFormat),
    timeSlot: formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat),
    visitorCount: String(b.visitorCount || ""),
    purpose: PURPOSE_LABELS[b.purpose] || b.purpose || "",
    donationNotes: b.donationNotes || "-",
    adminNotes: b.adminNotes || "-",
    orgName: config.organizationName || ORG_NAME,
    orgAddress: config.location || ORG_ADDRESS,
    orgPhone: config.contactPhone || ORG_PHONE,
    confirmationCode: b.confirmationCode || ""
  };
}

function renderTemplate_(template, vars) {
  return String(template || "").replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, function (match, key) {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "";
  });
}

function sendTemplateEmail_(templateKey, booking, config) {
  if (!booking || !booking.email || booking.email.indexOf("@") === -1) return;
  var templates = config.emailTemplates || {};
  var template = templates[templateKey] || {};
  var vars = buildTemplateVars_(booking, config);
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
    "Tujuan: " + (PURPOSE_LABELS[booking.purpose] || booking.purpose) + "\n" +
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

  var vars = buildTemplateVars_(sampleBooking, config);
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

  var orgName = config.organizationName || ORG_NAME;
  var orgAddress = config.location || ORG_ADDRESS;
  var orgPhone = config.contactPhone || ORG_PHONE;
  var oldDate = formatDisplayDate_(previousVisitDate, config.dateFormat);
  var oldTime = formatTimeForDisplay_(previousStart, config.timeFormat) + " - " + formatTimeForDisplay_(previousEnd, config.timeFormat);
  var newDate = formatDisplayDate_(booking.visitDate, config.dateFormat);
  var newTime = formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat);
  var subject = "[RAnS] Perubahan Jadwal Kunjungan - " + booking.id;

  var body =
    '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
      '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
        '<div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">' +
          '<p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">' + escapeHtml(orgName) + '</p>' +
          '<h2 style="margin:0;font-size:20px;line-height:1.3;">Perubahan Jadwal Kunjungan</h2>' +
        '</div>' +
        '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
          '<p style="margin:0 0 12px;">Halo <strong>' + escapeHtml(booking.visitorName || "") + '</strong>,</p>' +
          '<p style="margin:0 0 16px;">Jadwal reservasi kunjungan Anda (status: <strong>Menunggu Konfirmasi</strong>) telah diperbarui oleh pengurus.</p>' +
          '<div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">' +
            '<p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Detail Perubahan Jadwal</p>' +
            '<ul style="margin:0;padding-left:18px;">' +
              '<li><strong>Kode Booking:</strong> ' + escapeHtml(booking.id || "") + '</li>' +
              '<li><strong>Jadwal Sebelumnya:</strong> ' + escapeHtml(oldDate) + ' · ' + escapeHtml(oldTime) + ' WIB</li>' +
              '<li><strong>Jadwal Baru:</strong> ' + escapeHtml(newDate) + ' · ' + escapeHtml(newTime) + ' WIB</li>' +
              '<li><strong>Jumlah Rombongan:</strong> ' + escapeHtml(String(booking.visitorCount || "")) + ' orang</li>' +
            '</ul>' +
          '</div>' +
          '<p style="margin:0 0 12px;">Reservasi Anda masih menunggu persetujuan. Jika jadwal baru ini sesuai, Anda tidak perlu melakukan tindakan apa pun. Jika ada pertanyaan atau perlu penyesuaian, silakan hubungi pengurus.</p>' +
          '<p style="margin:0;">Kontak WhatsApp Pengurus: ' + escapeHtml(orgPhone) + '<br/>Alamat: ' + escapeHtml(orgAddress) + '</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  GmailApp.sendEmail(booking.email, subject, body, {
    htmlBody: body,
    name: orgName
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
  var description =
    marker + "\n" +
    "Tujuan: " + (PURPOSE_LABELS[booking.purpose] || booking.purpose) + "\n" +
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
