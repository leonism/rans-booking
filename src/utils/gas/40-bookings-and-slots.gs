/* ============================== BOOKINGS =============================== */

/**
 * Normalizes visitor free-text before it is stored, emailed, or rendered in a
 * Calendar event. Control characters and angle brackets are stripped so
 * visitor input cannot inject HTML into notification emails.
 */
function sanitizeVisitorText_(value, maxLength) {
  var text = String(value == null ? "" : value)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim();
  if (maxLength && text.length > maxLength) text = text.substring(0, maxLength);
  return text;
}

/** Generates a high-entropy, human-readable public confirmation code. */
function generatePublicConfirmationCode_(config) {
  var prefix = normalizeConfirmationCodePrefix_(config.confirmationCodePrefix);
  var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var uuid = String(Utilities.getUuid()).replace(/-/g, "");
  var code = "";
  for (var i = 0; i < 8; i++) {
    var byte = parseInt(uuid.substr(i * 2, 2), 16);
    code += alphabet.charAt(byte % alphabet.length);
  }
  return prefix + "-" + code;
}

function getAllBookings_() {
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < data.length; i++) {
    if (data[i][0]) list.push(rowToBooking_(data[i]));
  }
  return list;
}

function getPublicBookings_() {
  // No booking ids are exposed: the self-service portal authenticates with
  // booking id + confirmation code, so the public feed must not enumerate ids.
  return getAllBookings_().map(function (b) {
    return {
      visitDate: b.visitDate,
      timeSlotStart: b.timeSlotStart,
      timeSlotEnd: b.timeSlotEnd,
      visitorCount: b.visitorCount,
      status: b.status
    };
  });
}

function findBookingById_(id) {
  if (!id) return null;
  var bookings = getAllBookings_();
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].id === id) return bookings[i];
  }
  return null;
}

function mergeBookingState_(submitted, existing) {
  var merged = {};
  var key;
  for (key in submitted) {
    if (Object.prototype.hasOwnProperty.call(submitted, key)) merged[key] = submitted[key];
  }
  merged.status = existing.status;
  merged.confirmationCode = existing.confirmationCode;
  merged.createdAt = existing.createdAt;
  merged.reminderSent = existing.reminderSent;
  merged.thankYouSent = existing.thankYouSent;
  // Preserve server-owned calendar sync metadata on idempotent retries.
  if (existing.calendarEventId) merged.calendarEventId = existing.calendarEventId;
  else delete merged.calendarEventId;
  if (existing.calendarSyncedAt) merged.calendarSyncedAt = existing.calendarSyncedAt;
  else delete merged.calendarSyncedAt;
  if (existing.calendarId) merged.calendarId = existing.calendarId;
  else delete merged.calendarId;
  return merged;
}

function buildValidatedBooking_(input, options) {
  options = options || {};
  var actor = options.actor === "admin" ? "admin" : "public";
  var config = options.config || getSystemConfig_();
  var allBookings = options.bookingsList || getAllBookings_();
  var policies = normalizeOperationPolicies_(config.operationPolicies);
  var formPolicy = typeof normalizeVisitorFormPolicy_ === "function"
    ? normalizeVisitorFormPolicy_(config.visitorFormPolicy)
    : { organization: "optional", donationNotes: "optional", preventDuplicateSubmissions: true, duplicateSubmissionScope: "email_date" };

  var b = input || {};
  var name = sanitizeVisitorText_(b.visitorName, 0);
  var email = String(b.email || "").trim().toLowerCase();
  if (email.length > 254) email = email.substring(0, 254);
  var whatsapp = String(b.whatsapp || "").trim();
  if (whatsapp.length > 32) whatsapp = whatsapp.substring(0, 32);
  var phoneDigits = whatsapp.replace(/\D/g, "");
  var visitDate = String(b.visitDate || "").trim();
  var timeSlotStart = String(b.timeSlotStart || "").trim();
  var timeSlotEnd = String(b.timeSlotEnd || "").trim();
  var visitorCount = Math.floor(Number(b.visitorCount) || 1);
  var purpose = String(b.purpose || "silaturahmi").trim();
  var donationNotes = sanitizeVisitorText_(b.donationNotes, 1000);
  var organization = sanitizeVisitorText_(b.organization, 0);

  if (actor === "public") {
    var bot = b.botCheck && typeof b.botCheck === "object" ? b.botCheck : null;
    if (bot) {
      if (String(bot.website || "").trim()) {
        return { ok: false, error: "Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi." };
      }
      var elapsed = Number(bot.elapsedMs);
      if (isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) {
        return { ok: false, error: "Formulir dikirim terlalu cepat. Silakan periksa kembali data Anda lalu coba lagi." };
      }
    }
  }

  if (name.length < 3 || name.length > 120) {
    return { ok: false, error: "Nama lengkap wajib diisi (3-120 karakter)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Alamat email tidak valid." };
  }
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return { ok: false, error: "Nomor WhatsApp tidak valid (9-15 digit)." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return { ok: false, error: "Tanggal kunjungan tidak valid." };
  }
  var visitParts = visitDate.split("-");
  var parsedVisitDate = new Date(Number(visitParts[0]), Number(visitParts[1]) - 1, Number(visitParts[2]));
  if (
    isNaN(parsedVisitDate.getTime()) ||
    parsedVisitDate.getFullYear() !== Number(visitParts[0]) ||
    parsedVisitDate.getMonth() !== Number(visitParts[1]) - 1 ||
    parsedVisitDate.getDate() !== Number(visitParts[2])
  ) {
    return { ok: false, error: "Tanggal kunjungan tidak valid." };
  }
  var maxAdvanceDays = normalizeMaxBookingAdvanceDays_(config.maxBookingAdvanceDays);
  var todayJakarta = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  var todayJakartaParts = todayJakarta.split("-");
  var todayJakartaDate = new Date(Number(todayJakartaParts[0]), Number(todayJakartaParts[1]) - 1, Number(todayJakartaParts[2]));
  var diffDays = Math.round((parsedVisitDate.getTime() - todayJakartaDate.getTime()) / 86400000);
  if (actor === "public" && diffDays > maxAdvanceDays) {
    return { ok: false, error: "Tanggal kunjungan hanya dapat dipilih hingga " + maxAdvanceDays + " hari ke depan." };
  }
  if (!/^\d{2}:\d{2}$/.test(timeSlotStart) || !/^\d{2}:\d{2}$/.test(timeSlotEnd)) {
    return { ok: false, error: "Slot waktu kunjungan tidak valid." };
  }
  if (organization.length > 150) {
    return { ok: false, error: "Nama organisasi terlalu panjang (maksimal 150 karakter)." };
  }
  if (donationNotes.length > 1000) {
    donationNotes = donationNotes.substring(0, 1000);
  }

  if (actor === "public" && formPolicy.organization === "hidden") organization = "";
  if (actor === "public" && formPolicy.donationNotes === "hidden") donationNotes = "";

  var purposeOptions = normalizeVisitPurposes_(config.visitPurposes);
  var validPurposes = [];
  var selectedPurpose = null;
  for (var pi = 0; pi < purposeOptions.length; pi++) validPurposes.push(purposeOptions[pi].id);
  if (validPurposes.indexOf(purpose) === -1) {
    purpose = validPurposes.indexOf("other") !== -1 ? "other" : (validPurposes[0] || "other");
  }
  for (var pj = 0; pj < purposeOptions.length; pj++) {
    if (purposeOptions[pj].id === purpose) { selectedPurpose = purposeOptions[pj]; break; }
  }

  if (actor === "public" && formPolicy.organization === "required" && !organization) {
    return { ok: false, error: "Nama organisasi/komunitas wajib diisi." };
  }
  if (actor === "public" && formPolicy.donationNotes === "required" && !donationNotes) {
    return { ok: false, error: "Catatan/donasi wajib diisi." };
  }
  if (selectedPurpose && selectedPurpose.requiresOrganization && !organization) {
    return { ok: false, error: "Nama organisasi/komunitas wajib diisi untuk tujuan kunjungan ini." };
  }
  if (selectedPurpose && selectedPurpose.requiresDonationNotes && !donationNotes) {
    return { ok: false, error: "Catatan/donasi wajib diisi untuk tujuan kunjungan ini." };
  }

  var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
  var specialEventDay = specialEventDaysEnabled ? findSpecialEventDay_(visitDate, config.specialEventDays) : null;
  if (specialEventDay && specialEventDay.isPublished !== false) {
    var eventCoverage = specialEventDay.coverage === "time_window" ? "time_window" : "full_day";
    var eventPurposeId = String(specialEventDay.purposeId || "");
    var isEventPurpose = purpose === eventPurposeId;
    var slotStartMin = timeToMinutes_(timeSlotStart);
    var slotEndMin = timeToMinutes_(timeSlotEnd);
    var evStartMin = timeToMinutes_(specialEventDay.startTime);
    var evEndMin = timeToMinutes_(specialEventDay.endTime);
    var hasEventWindow = !isNaN(evStartMin) && !isNaN(evEndMin) && evStartMin < evEndMin;

    if (eventCoverage === "full_day") {
      if (!isEventPurpose) {
        return { ok: false, error: "Tanggal ini khusus acara \"" + String(specialEventDay.title || "Acara Khusus") + "\". Pilih tujuan kunjungan acara tersebut." };
      }
    } else if (hasEventWindow && !isNaN(slotStartMin) && !isNaN(slotEndMin)) {
      var overlapsEventWindow = slotStartMin < evEndMin && slotEndMin > evStartMin;
      var insideEventWindow = slotStartMin >= evStartMin && slotEndMin <= evEndMin;
      if (isEventPurpose && !insideEventWindow) {
        return { ok: false, error: "Tujuan acara \"" + String(specialEventDay.title || "Acara Khusus") + "\" hanya dapat dipesan pada periode " + String(specialEventDay.startTime) + "-" + String(specialEventDay.endTime) + "." };
      }
      if (!isEventPurpose && overlapsEventWindow) {
        return { ok: false, error: "Periode " + String(specialEventDay.startTime) + "-" + String(specialEventDay.endTime) + " dikhususkan untuk acara \"" + String(specialEventDay.title || "Acara Khusus") + "\". Pilih slot di luar periode acara atau gunakan tujuan acara." };
      }
    }
  }

  var requestedId = String(b.id || "").trim();
  if (actor === "public" && formPolicy.preventDuplicateSubmissions) {
    var dupScope = String(formPolicy.duplicateSubmissionScope || "email_date");
    for (var di = 0; di < allBookings.length; di++) {
      var db = allBookings[di];
      if (!db) continue;
      if (requestedId && db.id === requestedId) continue; // allow idempotent same-request retry
      if (db.status !== "approved" && db.status !== "pending") continue;
      if (String(db.visitDate || "") !== visitDate) continue;
      var isDup = false;
      if (dupScope === "email_slot") {
        isDup = String(db.email || "").trim().toLowerCase() === email && String(db.timeSlotStart || "") === timeSlotStart;
      } else if (dupScope === "whatsapp_date") {
        var dbPhone = String(db.whatsapp || "").replace(/\D/g, "");
        isDup = dbPhone && dbPhone === phoneDigits;
      } else {
        isDup = String(db.email || "").trim().toLowerCase() === email;
      }
      if (isDup) {
        var dupMsg = "Anda sudah memiliki reservasi aktif pada tanggal tersebut. Hubungi pengurus jika perlu perubahan.";
        if (dupScope === "email_slot") dupMsg = "Anda sudah memiliki reservasi aktif untuk email dan slot waktu ini.";
        if (dupScope === "whatsapp_date") dupMsg = "Nomor WhatsApp ini sudah memiliki reservasi aktif pada tanggal tersebut.";
        return { ok: false, error: dupMsg };
      }
    }
  }

  var globalMaxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  var maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  var allowSlotOverMax = actor === "admin" && policies.slotCapacityOverride.allowAdmin;
  var purposeMin = (selectedPurpose && Number(selectedPurpose.minVisitors) > 0) ? Math.floor(Number(selectedPurpose.minVisitors)) : 1;
  if (purposeMin < 1) purposeMin = 1;
  var purposeMax = (selectedPurpose && Number(selectedPurpose.maxVisitors) > 0) ? Math.floor(Number(selectedPurpose.maxVisitors)) : globalMaxPerSlot;
  if (purposeMax < purposeMin) purposeMax = purposeMin;
  var effectiveMaxPerSlot = Math.min(globalMaxPerSlot, purposeMax);
  if (effectiveMaxPerSlot < purposeMin) effectiveMaxPerSlot = purposeMin;

  if (visitorCount < 1) {
    return { ok: false, error: "Jumlah pengunjung minimal 1 orang." };
  }
  if (visitorCount < purposeMin) {
    return { ok: false, error: "Jumlah pengunjung untuk tujuan ini minimal " + purposeMin + " orang." };
  }
  if (!allowSlotOverMax && visitorCount > effectiveMaxPerSlot) {
    var purposeMaxMsg = (effectiveMaxPerSlot === purposeMin)
      ? ("Jumlah pengunjung untuk tujuan ini harus " + effectiveMaxPerSlot + " orang.")
      : ("Jumlah pengunjung untuk tujuan ini harus antara " + purposeMin + " dan " + effectiveMaxPerSlot + " orang.");
    return { ok: false, error: purposeMaxMsg };
  }

  var slots = generateSlotsForDate_(visitDate, config, allBookings, { actor: actor, purpose: purpose });
  var selectedSlot = null;
  for (var i = 0; i < slots.length; i++) {
    if (slots[i].start === timeSlotStart) {
      selectedSlot = slots[i];
      break;
    }
  }
  if (!selectedSlot) {
    return { ok: false, error: "Slot waktu yang dipilih tidak tersedia pada tanggal tersebut." };
  }
  if (!selectedSlot.isAvailable) {
    return { ok: false, error: selectedSlot.reason || "Slot waktu yang dipilih tidak tersedia." };
  }

  var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
  var slotUsed = Number(selectedSlot.currentBookedVisitors) || 0;
  var slotCapAllowed =
    slotUsed + visitorCount <= globalMaxPerSlot ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
    (actor === "admin" && policies.slotCapacityOverride.allowAdmin);
  if (!slotCapAllowed) {
    var remainingSlot = Math.max(0, globalMaxPerSlot - slotUsed);
    return { ok: false, error: "Sisa kapasitas slot ini hanya " + remainingSlot + " orang." };
  }

  var activeVisitorsThatDay = 0;
  for (var j = 0; j < allBookings.length; j++) {
    var candidate = allBookings[j];
    if (
      candidate.visitDate === visitDate &&
      (candidate.status === "approved" || candidate.status === "pending")
    ) {
      activeVisitorsThatDay += Number(candidate.visitorCount) || 0;
    }
  }
  var dayCapAllowed =
    activeVisitorsThatDay + visitorCount <= maxPerDay ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
    (actor === "admin" && policies.dailyCapacityOverride.allowAdmin);
  if (!dayCapAllowed) {
    var remainingDayCapacity = Math.max(0, maxPerDay - activeVisitorsThatDay);
    return {
      ok: false,
      error: "Kapasitas harian tersisa hanya " + remainingDayCapacity + " orang."
    };
  }

  var prefix = normalizeBookingCodePrefix_(config.bookingCodePrefix);
  var prefixPattern = new RegExp("^" + prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "-[A-Za-z0-9-]{4,48}$");
  var legacyPattern = /^RANS-[A-Za-z0-9-]{4,48}$/;
  var bookingId = (prefixPattern.test(requestedId) || legacyPattern.test(requestedId))
    ? requestedId
    : generateBookingId_(config);

  var initialStatus = "pending";
  if (typeof resolveInitialBookingStatus_ === "function") {
    initialStatus = resolveInitialBookingStatus_(config, { purpose: purpose, visitorCount: visitorCount, visitDate: visitDate });
  } else {
    initialStatus = config.approvalMode === "auto_confirm" ? "approved" : "pending";
  }

  var secSettings = typeof normalizeSecuritySettings_ === "function" ? normalizeSecuritySettings_(config.securitySettings) : { consentVersion: "v1", sessionTimeoutHours: 12 };
  var consentVersion = String(b.consentVersion || secSettings.consentVersion || "v1").trim().slice(0, 40) || "v1";

  return {
    ok: true,
    booking: {
      id: bookingId,
      createdAt: new Date().toISOString(),
      visitorName: name,
      email: email,
      whatsapp: whatsapp,
      organization: organization,
      visitDate: visitDate,
      timeSlotStart: selectedSlot.start,
      timeSlotEnd: selectedSlot.end,
      visitorCount: visitorCount,
      purpose: purpose,
      donationNotes: donationNotes,
      status: initialStatus,
      adminNotes: "",
      reminderSent: false,
      thankYouSent: false,
      confirmationCode: generatePublicConfirmationCode_(config),
      consentVersion: consentVersion
    }
  };
}

function generateBookingId_(config) {
  var cfg = config || getSystemConfig_();
  var codePrefix = normalizeBookingCodePrefix_(cfg.bookingCodePrefix);
  var prefix = codePrefix + "-" + Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyyMM") + "-";
  var existing = getAllBookings_();
  var used = {};
  for (var i = 0; i < existing.length; i++) used[existing[i].id] = true;
  for (var attempt = 0; attempt < 30; attempt++) {
    var candidate = prefix + String(Math.floor(100 + Math.random() * 900));
    if (!used[candidate]) return candidate;
  }
  return prefix + String(Date.now()).slice(-6);
}

function bookingToRow_(b) {
  return [
    b.id,
    new Date().toISOString(),
    b.visitorName,
    b.email,
    b.whatsapp,
    b.organization || "",
    b.visitDate,
    b.timeSlotStart,
    b.timeSlotEnd,
    b.visitorCount,
    b.purpose,
    b.donationNotes || "",
    b.status,
    b.adminNotes || "",
    b.confirmationCode,
    Boolean(b.reminderSent),
    Boolean(b.thankYouSent),
    b.consentVersion ? String(b.consentVersion) : "",
    b.calendarEventId ? String(b.calendarEventId) : "",
    b.calendarSyncedAt ? String(b.calendarSyncedAt) : "",
    b.calendarId ? String(b.calendarId) : "",
    b.actualVisitorCount === null || b.actualVisitorCount === undefined || b.actualVisitorCount === ""
      ? ""
      : Math.max(0, Math.floor(Number(b.actualVisitorCount) || 0)),
    b.attendanceStatus ? String(b.attendanceStatus) : "",
    b.attendedAt ? String(b.attendedAt) : "",
    b.attendanceNotes ? String(b.attendanceNotes) : ""
  ];
}

function rowToBooking_(row) {
  var booking = {
    id: String(row[0] || ""),
    createdAt: toIsoString_(row[1]),
    visitorName: String(row[2] || ""),
    email: String(row[3] || ""),
    whatsapp: String(row[4] || ""),
    organization: String(row[5] || ""),
    visitDate: formatDateString(row[6]),
    timeSlotStart: formatTimeString(row[7]),
    timeSlotEnd: formatTimeString(row[8]),
    visitorCount: Number(row[9]) || 1,
    purpose: normalizePurpose_(row[10]),
    donationNotes: String(row[11] || ""),
    status: normalizeStatus_(row[12]),
    adminNotes: String(row[13] || ""),
    confirmationCode: String(row[14] || ""),
    reminderSent: isTruthy_(row[15]),
    thankYouSent: isTruthy_(row[16])
  };
  var consentVersion = row.length > 17 ? String(row[17] || "").trim() : "";
  if (consentVersion) booking.consentVersion = consentVersion;
  var calendarEventId = row.length > 18 ? String(row[18] || "").trim() : "";
  if (calendarEventId) booking.calendarEventId = calendarEventId;
  var calendarSyncedAt = row.length > 19 ? String(row[19] || "").trim() : "";
  if (calendarSyncedAt) booking.calendarSyncedAt = calendarSyncedAt;
  var calendarId = row.length > 20 ? String(row[20] || "").trim() : "";
  if (calendarId) booking.calendarId = calendarId;
  var actualVisitorCountRaw = row.length > 21 ? row[21] : "";
  if (actualVisitorCountRaw !== "" && actualVisitorCountRaw !== null && actualVisitorCountRaw !== undefined) {
    var actualVisitorCount = Math.max(0, Math.floor(Number(actualVisitorCountRaw)));
    if (isFinite(actualVisitorCount)) booking.actualVisitorCount = actualVisitorCount;
  }
  var attendanceStatus = row.length > 22 ? String(row[22] || "").trim() : "";
  if (attendanceStatus === "checked_in" || attendanceStatus === "completed" || attendanceStatus === "no_show" || attendanceStatus === "unknown") {
    booking.attendanceStatus = attendanceStatus;
  }
  var attendedAt = row.length > 23 ? String(row[23] || "").trim() : "";
  if (attendedAt) booking.attendedAt = attendedAt;
  var attendanceNotes = row.length > 24 ? String(row[24] || "").trim() : "";
  if (attendanceNotes) booking.attendanceNotes = attendanceNotes;
  return booking;
}

function persistBookingCalendarFields_(bookingId, fields) {
  var id = String(bookingId || "").trim();
  if (!id) return null;
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== id) continue;
    var rowIndex = i + 1;
    var eventId = fields && fields.calendarEventId ? String(fields.calendarEventId).trim() : "";
    var syncedAt = fields && fields.calendarSyncedAt ? String(fields.calendarSyncedAt).trim() : "";
    var calendarId = fields && fields.calendarId ? String(fields.calendarId).trim() : "";
    sheet.getRange(rowIndex, 19).setValue(eventId);
    sheet.getRange(rowIndex, 20).setValue(syncedAt);
    sheet.getRange(rowIndex, 21).setValue(calendarId);
    var booking = rowToBooking_(data[i]);
    if (eventId) booking.calendarEventId = eventId;
    else delete booking.calendarEventId;
    if (syncedAt) booking.calendarSyncedAt = syncedAt;
    else delete booking.calendarSyncedAt;
    if (calendarId) booking.calendarId = calendarId;
    else delete booking.calendarId;
    return booking;
  }
  return null;
}

function normalizePurpose_(value) {
  var purpose = String(value || "").trim();
  return purpose || "silaturahmi";
}

function normalizeStatus_(value) {
  var status = String(value || "pending").trim();
  return VALID_STATUSES.indexOf(status) === -1 ? "pending" : status;
}

/* ========================= AVAILABILITY RULES ========================== */

function generateSlotsForDate_(dateStr, config, bookings, options) {
  var slots = [];
  options = options || {};
  var actor = options.actor === "admin" ? "admin" : "public";
  var purpose = options.purpose;
  var policies = normalizeOperationPolicies_(config.operationPolicies);
  var blockedPolicy = policies.blockedSlotOverride;
  var timeSlotBlockersEnabled = config.timeSlotBlockersEnabled !== false && config.timeSlotBlockersEnabled !== 'false';
  var blockedDatesEnabled = config.blockedDatesEnabled !== false && config.blockedDatesEnabled !== 'false';
  var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
  var eventDay = specialEventDaysEnabled ? findSpecialEventDay_(dateStr, config.specialEventDays) : null;
  var publishedEvent = eventDay && eventDay.isPublished !== false ? eventDay : null;
  var coverage = publishedEvent && publishedEvent.coverage === "time_window" ? "time_window" : "full_day";
  var purposeValue = String(purpose == null ? "" : purpose).trim();
  var isEventPurpose = !!publishedEvent && purposeValue !== "" && purposeValue === String(publishedEvent.purposeId || "");
  var fullDayEventApplies = !!publishedEvent && coverage === "full_day" && (purpose === undefined ? true : isEventPurpose);
  var timeWindowEventPurposeMode = !!publishedEvent && coverage === "time_window" && isEventPurpose;
  var usesEventOverrides = fullDayEventApplies || timeWindowEventPurposeMode;

  var partsForDow = String(dateStr || "").split("-");
  var dowForHours = -1;
  if (partsForDow.length === 3) {
    var dForHours = new Date(Number(partsForDow[0]), Number(partsForDow[1]) - 1, Number(partsForDow[2]));
    if (!isNaN(dForHours.getTime())) dowForHours = dForHours.getDay();
  }
  var effectiveHours = dowForHours >= 0
    ? getEffectiveOperatingHoursForDay_(dowForHours, config)
    : { start: config.operatingHoursStart || "09:00", end: config.operatingHoursEnd || "16:30" };
  var eventWindow = (publishedEvent && publishedEvent.startTime && publishedEvent.endTime)
    ? { start: publishedEvent.startTime, end: publishedEvent.endTime }
    : null;
  if ((fullDayEventApplies || timeWindowEventPurposeMode) && eventWindow) {
    effectiveHours = { start: eventWindow.start, end: eventWindow.end };
  }
  var startMinutes = timeToMinutes_(effectiveHours.start || config.operatingHoursStart || "09:00");
  var endMinutes = timeToMinutes_(effectiveHours.end || config.operatingHoursEnd || "16:30");
  var eventWindowMinutes = eventWindow ? { start: timeToMinutes_(eventWindow.start), end: timeToMinutes_(eventWindow.end) } : null;
  var blockers = [];
  if (!fullDayEventApplies && !timeWindowEventPurposeMode) {
    if (timeSlotBlockersEnabled) {
      blockers = normalizeTimeSlotBlockers_(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime);
    }
    if (blockedDatesEnabled) {
      var dateSpecific = normalizeDateSpecificTimeSlotBlockers_(config.dateSpecificTimeSlotBlockers);
      for (var ds = 0; ds < dateSpecific.length; ds++) {
        if (String(dateSpecific[ds].date || '') === String(dateStr || '')) {
          blockers.push({ id: dateSpecific[ds].id, label: dateSpecific[ds].reason || 'Waktu Tidak Tersedia', startTime: dateSpecific[ds].startTime, endTime: dateSpecific[ds].endTime });
        }
      }
    }
  }
  var interval = Number((usesEventOverrides && publishedEvent && publishedEvent.slotIntervalMinutes) ? publishedEvent.slotIntervalMinutes : config.slotIntervalMinutes) || 60;
  if (interval < 5) interval = 5;
  if (isNaN(startMinutes) || isNaN(endMinutes) || interval <= 0 || startMinutes >= endMinutes) {
    return slots;
  }

  var globalState = getGlobalAvailability_(dateStr, config, purpose);
  var activeForDate = [];
  for (var i = 0; i < bookings.length; i++) {
    var booking = bookings[i];
    if (booking.visitDate === dateStr && (booking.status === "approved" || booking.status === "pending")) {
      activeForDate.push(booking);
    }
  }

  var maxPerSlot = Number((usesEventOverrides && publishedEvent && publishedEvent.maxVisitorsPerSlot) ? publishedEvent.maxVisitorsPerSlot : config.maxVisitorsPerSlot) || 10;
  var maxPerDay = Number((usesEventOverrides && publishedEvent && publishedEvent.maxVisitorsTotal) ? publishedEvent.maxVisitorsTotal : config.maxVisitorsPerDay) || 25;
  if (maxPerSlot < 1) maxPerSlot = 1;
  if (maxPerDay < 1) maxPerDay = 1;
  var totalVisitors = 0;
  for (var j = 0; j < activeForDate.length; j++) {
    totalVisitors += Number(activeForDate[j].visitorCount) || 0;
  }
  var isDayFull = totalVisitors >= maxPerDay;

  var leadHours = Math.max(0, Number(config.leadTimeHours) || 0);
  var now = new Date();

  var current = startMinutes;
  while (current + interval <= endMinutes) {
    var slotStart = current;
    var slotEnd = current + interval;
    var startStr = minutesToTime_(slotStart);
    var endStr = minutesToTime_(slotEnd);
    var overlappingBlocker = null;
    for (var bi = 0; bi < blockers.length; bi++) {
      var bStart = timeToMinutes_(blockers[bi].startTime);
      var bEnd = timeToMinutes_(blockers[bi].endTime);
      if (isNaN(bStart) || isNaN(bEnd) || bStart >= bEnd) continue;
      if (slotStart < bEnd && slotEnd > bStart) {
        overlappingBlocker = blockers[bi];
        break;
      }
    }
    var overlapsTimeWindowEvent =
      !!publishedEvent &&
      coverage === "time_window" &&
      !isEventPurpose &&
      !!eventWindowMinutes &&
      !isNaN(eventWindowMinutes.start) &&
      !isNaN(eventWindowMinutes.end) &&
      slotStart < eventWindowMinutes.end &&
      slotEnd > eventWindowMinutes.start;
    var bookedVisitors = 0;

    for (var k = 0; k < activeForDate.length; k++) {
      if (formatTimeString(activeForDate[k].timeSlotStart) === startStr) {
        bookedVisitors += Number(activeForDate[k].visitorCount) || 0;
      }
    }

    var remaining = Math.max(0, maxPerSlot - bookedVisitors);
    var slotStartDate = new Date(dateStr + "T" + startStr + ":00+07:00");
    var tooSoon = !isNaN(slotStartDate.getTime()) &&
      slotStartDate.getTime() - now.getTime() < leadHours * 60 * 60 * 1000;

    var isAvailable = true;
    var reason = "";
    var warnings = [];
    var overridesApplied = {};

    if (!globalState.available) {
      isAvailable = false;
      reason = globalState.reason;
    } else if (overlapsTimeWindowEvent) {
      isAvailable = false;
      reason = "Khusus acara: " + (publishedEvent ? publishedEvent.title : "Acara khusus");
    } else {
      var blockedByBlocker = !!overlappingBlocker;
      var canUseBlockedSlotOverride =
        blockedByBlocker &&
        blockedPolicy.enabled &&
        ((actor === "public" && (blockedPolicy.allow === "public" || blockedPolicy.allow === "both")) ||
          (actor === "admin" && (blockedPolicy.allow === "admin" || blockedPolicy.allow === "both")));

      if (blockedByBlocker && !canUseBlockedSlotOverride) {
        isAvailable = false;
        reason = (overlappingBlocker && overlappingBlocker.label) || "Waktu Tidak Tersedia";
      } else {
        if (blockedByBlocker && canUseBlockedSlotOverride) {
          overridesApplied.blockedSlot = true;
          warnings.push("Masuk waktu blokir: " + ((overlappingBlocker && overlappingBlocker.label) || "Waktu blokir"));
        }

        if (tooSoon) {
          var canOverrideLead = actor === "admin" && policies.leadTimeOverride.allowAdmin;
          if (canOverrideLead) {
            overridesApplied.leadTime = true;
            warnings.push("Melewati batas minimal waktu pemesanan");
          } else {
            isAvailable = false;
            reason = leadHours > 0 ? "Minimal " + leadHours + " jam sebelumnya" : "Waktu sudah lewat";
          }
        }

        if (isAvailable && isDayFull) {
          var ignoredByBlockedSlotDay = overridesApplied.blockedSlot === true && blockedPolicy.enforceDailyCapacity === false;
          var canOverrideDay = actor === "admin" && policies.dailyCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlotDay || canOverrideDay) {
            overridesApplied.dailyCapacity = true;
            warnings.push("Melewati kuota harian");
          } else {
            isAvailable = false;
            reason = "Kapasitas Harian Terpenuhi";
          }
        }

        if (isAvailable && remaining <= 0) {
          var ignoredByBlockedSlotSlot = overridesApplied.blockedSlot === true && blockedPolicy.enforceSlotCapacity === false;
          var canOverrideSlot = actor === "admin" && policies.slotCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlotSlot || canOverrideSlot) {
            overridesApplied.slotCapacity = true;
            warnings.push("Melewati kuota per slot");
          } else {
            isAvailable = false;
            reason = "Slot Penuh";
          }
        }
      }
    }

    var warningText = "";
    if (warnings.length > 0) {
      var uniq = [];
      for (var wi = 0; wi < warnings.length; wi++) {
        if (uniq.indexOf(warnings[wi]) === -1) uniq.push(warnings[wi]);
      }
      warningText = uniq.join(" • ");
    }

    var slotObj = {
      start: startStr,
      end: endStr,
      formatted: startStr + " - " + endStr + " " + normalizeTimezone_(config.timezone),
      currentBookedVisitors: bookedVisitors,
      remainingCapacity: remaining,
      isAvailable: isAvailable,
      reason: reason
    };
    if (warningText) slotObj.warning = warningText;
    if (overridesApplied.blockedSlot || overridesApplied.leadTime || overridesApplied.slotCapacity || overridesApplied.dailyCapacity) {
      slotObj.overridesApplied = overridesApplied;
    }

    slots.push(slotObj);
    current += interval;
  }

  return slots;
}

function getGlobalAvailability_(dateStr, config, purpose) {
  var today = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  var parts = String(dateStr || "").split("-");
  var dow = -1;
  if (parts.length === 3) {
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!isNaN(date.getTime())) dow = date.getDay();
  }

  var operatingDays = normalizeOperatingDays_(config.operatingDays);
  var blockedDatesEnabled = config.blockedDatesEnabled !== false && config.blockedDatesEnabled !== 'false';
  var recurringBlockedDatesEnabled = config.recurringBlockedDatesEnabled !== false && config.recurringBlockedDatesEnabled !== 'false';
  var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
  var blockedDates = blockedDatesEnabled && Array.isArray(config.blockedDates) ? config.blockedDates : [];
  var isPast = dateStr < today;
  var isClosedDay = dow < 0 || operatingDays.indexOf(dow) === -1;
  var blocked = null;
  for (var i = 0; i < blockedDates.length; i++) {
    if (blockedDates[i] && blockedDates[i].date === dateStr) {
      blocked = blockedDates[i];
      break;
    }
  }
  var recurringBlocked = null;
  if (!isClosedDay && recurringBlockedDatesEnabled) {
    recurringBlocked = findRecurringBlockedDate_(dateStr, config.recurringBlockedDates);
  }
  var eventDay = specialEventDaysEnabled ? findSpecialEventDay_(dateStr, config.specialEventDays) : null;
  var publishedEvent = eventDay && eventDay.isPublished !== false ? eventDay : null;
  var coverage = publishedEvent && publishedEvent.coverage === "time_window" ? "time_window" : "full_day";

  if (isPast) {
    var past = { available: false, reason: "Tanggal sudah lewat" };
    if (publishedEvent) { past.isEventDay = true; past.eventDay = publishedEvent; past.eventCoverage = coverage; }
    return past;
  }
  if (isClosedDay) {
    var closed = { available: false, reason: "Hari ini panti tutup untuk kunjungan publik" };
    if (publishedEvent) { closed.isEventDay = true; closed.eventDay = publishedEvent; closed.eventCoverage = coverage; }
    return closed;
  }
  if (blocked) {
    return { available: false, reason: blocked.reason ? "Tanggal ditutup: " + blocked.reason : "Tanggal ditutup untuk agenda internal" };
  }
  if (recurringBlocked) {
    return { available: false, reason: recurringBlocked.reason ? "Tanggal ditutup: " + recurringBlocked.reason : "Tanggal ditutup untuk agenda internal" };
  }
  if (publishedEvent) {
    var purposeValue = String(purpose == null ? "" : purpose).trim();
    var purposeMatchesEvent = purposeValue !== "" && purposeValue === String(publishedEvent.purposeId || "");
    var purposeIsNormal = purposeValue !== "" && !purposeMatchesEvent;

    if (coverage === "time_window") {
      return { available: true, reason: "", isEventDay: true, eventDay: publishedEvent, eventCoverage: coverage };
    }

    if (purposeIsNormal) {
      return { available: false, reason: "Khusus acara: " + publishedEvent.title, isEventDay: true, eventDay: publishedEvent, eventCoverage: coverage };
    }
    return { available: true, reason: "", isEventDay: true, eventDay: publishedEvent, eventCoverage: coverage };
  }
  return { available: true, reason: "" };
}

