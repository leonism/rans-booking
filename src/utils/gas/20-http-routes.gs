/* ============================== HTTP ROUTES ============================= */

function doGet(e) {
  try {
    var config = getPublicConfig_();
    var availability = getPublicAvailability_(config);
    var bookings = getPublicBookings_();
    return jsonResponse_({
      success: true,
      version: APP_VERSION,
      buildId: SCRIPT_BUILD_ID,
      config: config,
      bookings: bookings,
      availability: availability
    });
  } catch (err) {
    var stack = err && err.stack ? err.stack : String(err);
    appendErrorLog_("ERROR", "doGet", "", String(err), stack);
    Logger.log("doGet error: " + stack);
    return jsonResponse_({ success: false, error: "Terjadi kesalahan server." });
  }
}

/**
 * Returns slot-level availability per date for the next 60 days.
 * No booking IDs, emails, names, or other PII are exposed publicly.
 */
function getPublicAvailability_(config) {
  var allBookings = getAllBookings_();
  var result = {};
  var now = new Date();
  var maxDays = normalizeMaxBookingAdvanceDays_(config.maxBookingAdvanceDays);
  for (var d = 0; d < maxDays; d++) {
    var target = new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
    var dateStr = Utilities.formatDate(target, "Asia/Jakarta", "yyyy-MM-dd");
    var slots = generateSlotsForDate_(dateStr, config, allBookings);
    if (slots.length > 0) {
      result[dateStr] = slots.map(function (s) {
        var item = {
          start: s.start,
          end: s.end,
          remainingCapacity: s.remainingCapacity,
          isAvailable: s.isAvailable,
          reason: s.reason
        };
        if (s.warning) item.warning = s.warning;
        return item;
      });
    }
  }
  return result;
}

/**
 * Public config excludes deployment internals, email templates, and internal
 * admin-only operational settings. Public UI still receives public content,
 * calendar display settings, and consent version needed by the booking flow.
 */
function getPublicConfig_() {
  var config = getSystemConfig_();
  var safe = {};
  for (var key in config) {
    if (!Object.prototype.hasOwnProperty.call(config, key)) continue;
    if (
      key === "googleSheetId" ||
      key === "googleSheetWebhookUrl" ||
      key === "emailTemplates" ||
      key === "notificationSettings" ||
      key === "automationSettings" ||
      key === "approvalWorkflow"
    ) continue;
    if (key === "securitySettings") {
      safe.securitySettings = {
        consentVersion: String((config.securitySettings && config.securitySettings.consentVersion) || "v1")
      };
      continue;
    }
    safe[key] = config[key];
  }
  return safe;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    locked = lock.tryLock(15000);
  } catch (lockErr) {
    locked = false;
  }
  if (!locked) {
    return jsonResponse_({ success: false, error: "Server sedang sibuk. Silakan coba lagi." });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ success: false, error: "Tidak ada payload data yang diterima" });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ success: false, error: "Format JSON payload tidak valid" });
    }

    var action = String(payload.action || "");

    if (action === "ping_test") return handlePing_();
    if (action === "admin_login") return handleAdminLogin_(payload);
    if (action === "admin_logout") return handleAdminLogout_(payload);
    if (action === "get_admin_data") return handleGetAdminData_(payload);
    if (action === "get_logs") return handleGetLogs_(payload);
    if (action === "save_config") return handleSaveConfig_(payload);
    if (action === "create_booking") return handleCreateBooking_(payload);
    if (action === "admin_create_booking") return handleAdminCreateBooking_(payload);
    if (action === "update_status") return handleUpdateStatus_(payload);
    if (action === "update_booking_schedule") return handleUpdateBookingSchedule_(payload);
    if (action === "send_test_email") return handleSendTestEmail_(payload);

    return jsonResponse_({ success: false, error: "Action tidak dikenal: " + action });
  } catch (err) {
    var stack = err && err.stack ? err.stack : String(err);
    appendErrorLog_("ERROR", "doPost", "", String(err), stack);
    Logger.log("doPost error: " + stack);
    return jsonResponse_({ success: false, error: "Terjadi kesalahan server." });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function handlePing_() {
  var ss = getSpreadsheet();
  return jsonResponse_({
    success: true,
    message: "Pong! Google Apps Script webhook aktif dan merespons normal.",
    spreadsheetName: ss.getName(),
    version: APP_VERSION,
    buildId: SCRIPT_BUILD_ID,
    capabilities: getScriptCapabilities_(),
    timestamp: new Date().toISOString()
  });
}

function handleAdminLogin_(payload) {
  var key = String(payload.key || "").trim();
  var cache = CacheService.getScriptCache();

  // --- Brute-force protection ---
  // Use a fixed lockout key; GAS has no per-IP concept so we lock the endpoint.
  var lockoutKey = LOGIN_LOCKOUT_CACHE_PREFIX + "global";
  if (cache.get(lockoutKey)) {
    return jsonResponse_({
      success: false,
      code: "LOCKED_OUT",
      error: "Terlalu banyak percobaan login gagal. Coba lagi dalam 15 menit."
    });
  }

  var attemptsKey = LOGIN_ATTEMPT_CACHE_PREFIX + "global";
  var attempts = Number(cache.get(attemptsKey) || "0");

  var expected = getAdminKey_();
  var viewerKey = typeof getViewerKey_ === "function" ? getViewerKey_() : "";
  var role = "";
  if (key && key === expected) role = "owner";
  else if (viewerKey && key === viewerKey) role = "viewer";
  if (!role) {
    attempts += 1;
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      cache.put(lockoutKey, "1", LOGIN_LOCKOUT_SECONDS);
      cache.remove(attemptsKey);
      appendLog_("AUTH_LOCKOUT", "System", "Admin login locked out after " + attempts + " failed attempts", "");
      appendErrorLog_("WARN", "handleAdminLogin_", "", "Login lockout triggered after " + attempts + " failed attempts", "");
      return jsonResponse_({
        success: false,
        code: "LOCKED_OUT",
        error: "Terlalu banyak percobaan login gagal. Endpoint dikunci selama 15 menit."
      });
    }
    cache.put(attemptsKey, String(attempts), LOGIN_LOCKOUT_SECONDS);
    appendLog_("AUTH_FAILED", "System", "Failed admin login attempt " + attempts + "/" + MAX_LOGIN_ATTEMPTS, "");
    return jsonResponse_({ success: false, code: "AUTH_FAILED", error: "Kunci akses admin salah." });
  }

  // Successful login: reset counter
  cache.remove(attemptsKey);
  cache.remove(lockoutKey);
  var config = getSystemConfig_();
  var token = createSession_(config, role);
  var expiresInSeconds = typeof getSessionTtlSeconds_ === "function" ? getSessionTtlSeconds_(config) : SESSION_TTL_SECONDS;
  appendLog_("ADMIN_LOGIN", role === "owner" ? "Admin" : "Admin (viewer)", "Admin login successful", "");
  return jsonResponse_({ success: true, token: token, role: role, expiresInSeconds: expiresInSeconds });
}

function handleAdminLogout_(payload) {
  var token = getSessionToken_(payload);
  if (token) {
    CacheService.getScriptCache().remove(SESSION_CACHE_PREFIX + token);
  }
  return jsonResponse_({ success: true });
}

function handleGetAdminData_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  try {
    autoCompleteExpiredBookings_(getSystemConfig_());
  } catch (autoErr) {
    appendErrorLog_("WARN", "handleGetAdminData_:autoComplete", "", autoErr.toString(), autoErr && autoErr.stack ? autoErr.stack : "");
  }
  return jsonResponse_({
    success: true,
    version: APP_VERSION,
    config: getSystemConfig_(),
    bookings: getAllBookings_()
  });
}

function handleGetLogs_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  try {
    var result = getActivityLogs_({
      limit: payload.limit,
      offset: payload.offset,
      action: payload.actionFilter,
      actor: payload.actor,
      search: payload.search,
      from: payload.from,
      to: payload.to
    });
    return jsonResponse_({ success: true, logs: result.logs, total: result.total });
  } catch (err) {
    appendErrorLog_("ERROR", "handleGetLogs_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal membaca log aktivitas." });
  }
}

function handleSaveConfig_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  if (!hasWriteAccess_(getSessionToken_(payload))) return writeAccessRequired_();
  var config = payload.config;
  if (!config || typeof config !== "object") {
    return jsonResponse_({ success: false, error: "Payload konfigurasi tidak valid." });
  }

  var saved;
  try {
    saved = saveSystemConfig_(config);
  } catch (saveErr) {
    appendErrorLog_("ERROR", "handleSaveConfig_", "", saveErr.toString(), saveErr && saveErr.stack ? saveErr.stack : "");
    return jsonResponse_({
      success: false,
      error: "Gagal menulis konfigurasi ke sheet Settings: " + saveErr.toString() + " [build " + SCRIPT_BUILD_ID + "]"
    });
  }

  // Return the value read back from the Settings sheet, not just the payload
  // we attempted to write. The dashboard then reflects exactly what persisted.
  var persisted = getSystemConfig_();
  var verified = !!persisted &&
    String(persisted.updatedAt || "") === String(saved.updatedAt || "") &&
    !!persisted.emailTemplates;
  if (!verified) {
    appendErrorLog_(
      "ERROR",
      "handleSaveConfig_:verify",
      "",
      "Konfigurasi tidak terbaca kembali dari sheet Settings setelah disimpan.",
      "savedUpdatedAt=" + saved.updatedAt + " persistedUpdatedAt=" + (persisted && persisted.updatedAt)
    );
    return jsonResponse_({
      success: false,
      error: "Konfigurasi tidak terbaca kembali dari sheet Settings setelah disimpan. Periksa sheet Settings (baris " + SETTINGS_CONFIG_KEY + ") dan izin akses spreadsheet.",
      config: persisted
    });
  }
  appendLog_("CONFIG_UPDATE", "Admin", "Configuration saved from dashboard", "");
  return jsonResponse_({ success: true, config: persisted, savedAt: saved.updatedAt, verified: true });
}

function handleCreateBooking_(payload) {
  var config = getSystemConfig_();
  var result = buildValidatedBooking_(payload.booking || {}, { actor: "public", config: config, bookingsList: getAllBookings_() });
  if (!result.ok) {
    return jsonResponse_({ success: false, error: result.error });
  }

  var booking = result.booking;
  var existing = findBookingById_(booking.id);
  if (existing) {
    // Idempotent retry: same visitor, same id -> return the saved state without
    // appending a duplicate. A different email must never learn another
    // visitor's confirmation code, so it gets a fresh id instead.
    if (String(existing.email || "").toLowerCase() === String(booking.email || "").toLowerCase()) {
      var retried = mergeBookingState_(booking, existing);
      return jsonResponse_({
        success: true,
        duplicate: true,
        booking: retried,
        message: "Reservasi ini sudah tersimpan sebelumnya."
      });
    }
    booking.id = generateBookingId_(config);
  }

  getBookingSheet_().appendRow(bookingToRow_(booking));

  try {
    if (booking.status === "approved") {
      sendTemplateEmail_("approvalNotification", booking, config);
    } else {
      sendTemplateEmail_("pendingRegistration", booking, config);
    }
    sendAdminBookingNotification_(booking, config);
    if (booking.status === "approved") {
      createCalendarEvent_(booking, config);
    }
    appendLog_("BOOKING_CREATE", "Public", "New booking from " + booking.visitorName + " for " + booking.visitDate, booking.id);
  } catch (notifyErr) {
    appendErrorLog_("WARN", "handleCreateBooking_:notify", booking.id, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
    Logger.log("Notification warning (booking saved): " + notifyErr.toString());
  }

  return jsonResponse_({
    success: true,
    booking: booking,
    message: booking.status === "approved"
      ? "Kunjungan Anda otomatis terkonfirmasi."
      : "Permohonan kunjungan diterima dan menunggu persetujuan admin."
  });
}

function handleAdminCreateBooking_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  if (!hasWriteAccess_(getSessionToken_(payload))) return writeAccessRequired_();

  var config = getSystemConfig_();
  var result = buildValidatedBooking_(payload.booking || {}, { actor: "admin", config: config, bookingsList: getAllBookings_() });
  if (!result.ok) {
    return jsonResponse_({ success: false, error: result.error });
  }

  var booking = result.booking;
  var existing = findBookingById_(booking.id);
  if (existing) {
    if (String(existing.email || "").toLowerCase() === String(booking.email || "").toLowerCase()) {
      var retried = mergeBookingState_(booking, existing);
      return jsonResponse_({
        success: true,
        duplicate: true,
        booking: retried,
        message: "Reservasi ini sudah tersimpan sebelumnya."
      });
    }
    booking.id = generateBookingId_(config);
  }

  getBookingSheet_().appendRow(bookingToRow_(booking));

  try {
    if (booking.status === "approved") {
      sendTemplateEmail_("approvalNotification", booking, config);
    } else {
      sendTemplateEmail_("pendingRegistration", booking, config);
    }
    sendAdminBookingNotification_(booking, config);
    if (booking.status === "approved") {
      createCalendarEvent_(booking, config);
    }
    appendLog_("BOOKING_CREATE", "Admin", "Manual booking created for " + booking.visitorName + " on " + booking.visitDate, booking.id);
  } catch (notifyErr) {
    appendErrorLog_("WARN", "handleAdminCreateBooking_:notify", booking.id, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
    Logger.log("Notification warning (admin booking saved): " + notifyErr.toString());
  }

  return jsonResponse_({
    success: true,
    booking: booking,
    message: "Reservasi berhasil ditambahkan."
  });
}

function handleUpdateStatus_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  if (!hasWriteAccess_(getSessionToken_(payload))) return writeAccessRequired_();

  var targetId = String(payload.bookingId || "").trim();
  var newStatus = String(payload.status || "").trim();
  var adminNotes = payload.adminNotes === undefined ? undefined : String(payload.adminNotes);

  if (!targetId) {
    return jsonResponse_({ success: false, error: "ID booking wajib diisi." });
  }
  if (VALID_STATUSES.indexOf(newStatus) === -1) {
    return jsonResponse_({ success: false, error: "Status booking tidak valid." });
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;

    var currentBooking = rowToBooking_(data[i]);
    var config = getSystemConfig_();
    if (typeof canTransitionBookingStatus_ === "function") {
      var transitionCheck = canTransitionBookingStatus_(config, currentBooking.status, newStatus, adminNotes);
      if (transitionCheck && transitionCheck.ok === false) {
        return jsonResponse_({ success: false, error: transitionCheck.error || "Perubahan status tidak diizinkan." });
      }
    }

    sheet.getRange(i + 1, 13).setValue(newStatus);
    if (adminNotes !== undefined) {
      sheet.getRange(i + 1, 14).setValue(adminNotes);
    }
    data[i][12] = newStatus;
    if (adminNotes !== undefined) data[i][13] = adminNotes;

    var updated = rowToBooking_(data[i]);

    try {
      if (newStatus === "approved") {
        var approvalSent = sendTemplateEmail_("approvalNotification", updated, config);
        if (approvalSent) { /* template send already gated; no flag needed */ }
        createCalendarEvent_(updated, config);
      } else if (newStatus === "completed") {
        var canThank = !updated.thankYouSent;
        if (canThank && typeof shouldSendThankYou_ === "function") canThank = shouldSendThankYou_(config, updated.status);
        if (canThank) {
          var thankSent = sendTemplateEmail_("thankYouNote", updated, config);
          if (thankSent) {
            sheet.getRange(i + 1, 17).setValue(true);
            updated.thankYouSent = true;
          }
        }
      } else if (newStatus === "declined") {
        if (!updated.adminNotes && adminNotes) updated.adminNotes = adminNotes;
        sendTemplateEmail_("rejectionNotification", updated, config);
      }
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateStatus_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Notification warning (status updated): " + notifyErr.toString());
    }

    appendLog_("STATUS_CHANGE", "Admin", "Booking " + targetId + " -> " + newStatus, targetId);
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}

function handleUpdateBookingSchedule_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  if (!hasWriteAccess_(getSessionToken_(payload))) return writeAccessRequired_();

  var config = getSystemConfig_();
  if (config.allowPendingScheduleEdit !== true) {
    return jsonResponse_({ success: false, error: "Pengubahan jadwal reservasi menunggu tidak diaktifkan." });
  }

  var targetId = String(payload.bookingId || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();

  if (!targetId) {
    return jsonResponse_({ success: false, error: "ID booking wajib diisi." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return jsonResponse_({ success: false, error: "Tanggal kunjungan tidak valid." });
  }
  if (!/^\d{2}:\d{2}$/.test(timeSlotStart)) {
    return jsonResponse_({ success: false, error: "Slot waktu kunjungan tidak valid." });
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;

    var booking = rowToBooking_(data[i]);
    if (booking.status !== "pending") {
      return jsonResponse_({ success: false, error: "Hanya reservasi berstatus Menunggu yang dapat diubah jadwalnya." });
    }

    var allBookings = getAllBookings_();
    var bookingsExcludingTarget = [];
    for (var j = 0; j < allBookings.length; j++) {
      if (allBookings[j].id !== targetId) bookingsExcludingTarget.push(allBookings[j]);
    }

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "admin" });
    var selectedSlot = null;
    for (var k = 0; k < slots.length; k++) {
      if (slots[k].start === timeSlotStart) {
        selectedSlot = slots[k];
        break;
      }
    }
    if (!selectedSlot) {
      return jsonResponse_({ success: false, error: "Slot waktu yang dipilih tidak tersedia pada tanggal tersebut." });
    }
    if (!selectedSlot.isAvailable) {
      return jsonResponse_({ success: false, error: selectedSlot.reason || "Slot waktu yang dipilih tidak tersedia." });
    }

    var visitorCount = Number(booking.visitorCount) || 1;
    var policies = normalizeOperationPolicies_(config.operationPolicies);
    var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
    var maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
    var maxPerDay = Number(config.maxVisitorsPerDay) || 25;
    var slotUsed = Number(selectedSlot.currentBookedVisitors) || 0;
    var dayUsed = 0;
    for (var du = 0; du < bookingsExcludingTarget.length; du++) {
      var db = bookingsExcludingTarget[du];
      if (db.visitDate === visitDate && (db.status === "approved" || db.status === "pending")) {
        dayUsed += Number(db.visitorCount) || 0;
      }
    }

    var slotCapAllowed =
      slotUsed + visitorCount <= maxPerSlot ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
      policies.slotCapacityOverride.allowAdmin;
    if (!slotCapAllowed) {
      var remainingSlot = Math.max(0, maxPerSlot - slotUsed);
      return jsonResponse_({ success: false, error: "Sisa kapasitas slot ini hanya " + remainingSlot + " orang." });
    }

    var dayCapAllowed =
      dayUsed + visitorCount <= maxPerDay ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
      policies.dailyCapacityOverride.allowAdmin;
    if (!dayCapAllowed) {
      return jsonResponse_({ success: false, error: "Kapasitas harian pada tanggal tersebut sudah terpenuhi." });
    }

    var previousVisitDate = booking.visitDate;
    var previousStart = booking.timeSlotStart;
    var previousEnd = booking.timeSlotEnd;

    sheet.getRange(i + 1, 7).setValue(visitDate);
    sheet.getRange(i + 1, 8).setValue(selectedSlot.start);
    sheet.getRange(i + 1, 9).setValue(selectedSlot.end);
    data[i][6] = visitDate;
    data[i][7] = selectedSlot.start;
    data[i][8] = selectedSlot.end;

    var updated = rowToBooking_(data[i]);

    try {
      sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config);
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateBookingSchedule_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Schedule change notification warning: " + notifyErr.toString());
    }

    appendLog_("SCHEDULE_CHANGE", "Admin", "Booking " + targetId + " schedule changed from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId);
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}

