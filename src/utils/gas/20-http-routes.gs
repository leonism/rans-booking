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
      key === "automationSettings"
    ) continue;
    if (key === "approvalWorkflow" && config.approvalWorkflow && typeof config.approvalWorkflow === "object") {
      safe.approvalWorkflow = {
        publicSelfServiceEnabled: config.approvalWorkflow.publicSelfServiceEnabled === true,
        publicCancelEnabled: config.approvalWorkflow.publicCancelEnabled !== false,
        publicRescheduleEnabled: config.approvalWorkflow.publicRescheduleEnabled !== false
      };
      continue;
    }
    if (key === "securitySettings") {
      safe.securitySettings = {
        consentVersion: String((config.securitySettings && config.securitySettings.consentVersion) || "v1")
      };
      continue;
    }
    if (key === "calendarSettings" && config.calendarSettings && typeof config.calendarSettings === "object") {
      safe.calendarSettings = {};
      for (var ck in config.calendarSettings) {
        if (!Object.prototype.hasOwnProperty.call(config.calendarSettings, ck)) continue;
        if (ck === "calendarId") continue;
        safe.calendarSettings[ck] = config.calendarSettings[ck];
      }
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
    Logger.log("[DIAG] doPost action=" + action + " bookingId=" + String(payload.bookingId || "") + " status=" + String(payload.status || "") + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification);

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
    if (action === "test_calendar_connection") return handleTestCalendarConnection_(payload);
    if (action === "sync_booking_calendar") return handleSyncBookingCalendar_(payload);
    if (action === "lookup_public_booking") return handleLookupPublicBooking_(payload);
    if (action === "public_cancel_booking") return handlePublicCancelBooking_(payload);
    if (action === "public_reschedule_booking") return handlePublicRescheduleBooking_(payload);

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
      sendTemplateEmail_("approvalNotification", booking, config, null, { actor: "Public" });
    } else {
      sendTemplateEmail_("pendingRegistration", booking, config, null, { actor: "Public" });
    }
    sendAdminBookingNotification_(booking, config);
    booking = syncBookingCalendarLifecycle_(booking, config, "");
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
      sendTemplateEmail_("approvalNotification", booking, config, null, { actor: "Admin" });
    } else {
      sendTemplateEmail_("pendingRegistration", booking, config, null, { actor: "Admin" });
    }
    sendAdminBookingNotification_(booking, config);
    booking = syncBookingCalendarLifecycle_(booking, config, "");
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
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handleUpdateStatus_ bookingId=" + targetId + " status=" + newStatus + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);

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
      Logger.log("[DIAG] handleUpdateStatus_ notify branch bookingId=" + targetId + " newStatus=" + newStatus + " skipNotification=" + skipNotification);
      if (!skipNotification) {
        if (newStatus === "approved") {
          Logger.log("[DIAG] handleUpdateStatus_ SENDING approvalNotification bookingId=" + targetId);
          var approvalSent = sendTemplateEmail_("approvalNotification", updated, config, null, { actor: "Admin" });
          if (approvalSent) { /* template send already gated; no flag needed */ }
        } else if (newStatus === "completed") {
          var canThank = !updated.thankYouSent;
          if (canThank && typeof shouldSendThankYou_ === "function") canThank = shouldSendThankYou_(config, updated.status);
          if (canThank) {
            var thankSent = sendTemplateEmail_("thankYouNote", updated, config, null, { actor: "Admin" });
            if (thankSent) {
              sheet.getRange(i + 1, 17).setValue(true);
              updated.thankYouSent = true;
            }
          }
        } else if (newStatus === "declined") {
          if (!updated.adminNotes && adminNotes) updated.adminNotes = adminNotes;
          sendTemplateEmail_("rejectionNotification", updated, config, null, { actor: "Admin" });
        }
      } else {
        var skippedReason = "Dilewati oleh admin (skip notification)";
        if (newStatus === "approved") logLifecycleEmail_("approvalNotification", updated, "skipped", "Admin", skippedReason);
        if (newStatus === "completed") logLifecycleEmail_("thankYouNote", updated, "skipped", "Admin", skippedReason);
        if (newStatus === "declined") logLifecycleEmail_("rejectionNotification", updated, "skipped", "Admin", skippedReason);
      }
      updated = syncBookingCalendarLifecycle_(updated, config, currentBooking.status);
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

  var targetId = String(payload.bookingId || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handleUpdateBookingSchedule_ bookingId=" + targetId + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);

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
    var canEditPending = booking.status === "pending" && config.allowPendingScheduleEdit === true;
    var canEditApproved = booking.status === "approved" && config.allowApprovedScheduleEdit === true;
    if (!canEditPending && !canEditApproved) {
      if (booking.status === "pending") {
        return jsonResponse_({ success: false, error: "Pengubahan jadwal reservasi menunggu tidak diaktifkan." });
      }
      if (booking.status === "approved") {
        return jsonResponse_({ success: false, error: "Pengubahan jadwal reservasi yang sudah disetujui tidak diaktifkan." });
      }
      return jsonResponse_({ success: false, error: "Hanya reservasi berstatus Menunggu atau Disetujui yang dapat diubah jadwalnya." });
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

    if (visitDate === String(booking.visitDate || "") && selectedSlot.start === String(booking.timeSlotStart || "") && selectedSlot.end === String(booking.timeSlotEnd || "")) {
      return jsonResponse_({ success: true, booking: rowToBooking_(data[i]), unchanged: true });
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
      if (!skipNotification) {
        sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config, "Admin");
      } else {
        logLifecycleEmail_("scheduleChange", updated, "skipped", "Admin", "Dilewati oleh admin (skip notification)");
      }
      updated = syncBookingCalendarLifecycle_(updated, config, booking.status);
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateBookingSchedule_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Schedule change notification warning: " + notifyErr.toString());
    }

    appendLog_("SCHEDULE_CHANGE", "Admin", "Booking " + targetId + " schedule changed from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId);
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}


/* ========================= PUBLIC SELF-SERVICE ========================== */

function getPublicManageableBooking_(payload, config) {
  var cfg = config || getSystemConfig_();
  var workflow = typeof normalizeApprovalWorkflow_ === "function"
    ? normalizeApprovalWorkflow_(cfg.approvalWorkflow)
    : (cfg.approvalWorkflow || {});
  if (workflow.publicSelfServiceEnabled !== true) {
    return { ok: false, error: "Layanan mandiri publik tidak tersedia." };
  }

  var bookingId = String(payload.bookingId || "").trim();
  var confirmationCode = String(payload.confirmationCode || "").trim();
  if (!bookingId || !confirmationCode) {
    return { ok: false, error: "ID reservasi dan kode konfirmasi wajib diisi." };
  }

  var booking = findBookingById_(bookingId);
  if (!booking || String(booking.confirmationCode || "").trim() !== confirmationCode) {
    return { ok: false, error: "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai." };
  }

  return { ok: true, booking: booking, config: cfg, workflow: workflow };
}

function sanitizePublicManagedBooking_(booking) {
  if (!booking) return null;
  return {
    id: booking.id,
    createdAt: booking.createdAt,
    visitorName: booking.visitorName,
    organization: booking.organization || "",
    visitDate: booking.visitDate,
    timeSlotStart: booking.timeSlotStart,
    timeSlotEnd: booking.timeSlotEnd,
    visitorCount: booking.visitorCount,
    purpose: booking.purpose,
    donationNotes: booking.donationNotes || "",
    status: booking.status
  };
}

function handleLookupPublicBooking_(payload) {
  var result = getPublicManageableBooking_(payload);
  if (!result.ok) return jsonResponse_({ success: false, error: result.error });
  var booking = result.booking;
  var workflow = result.workflow;
  var canCancel = workflow.publicCancelEnabled === true &&
    (booking.status === "pending" || (booking.status === "approved" && workflow.allowCancelApproved !== false));
  var canReschedule = workflow.publicRescheduleEnabled === true &&
    (booking.status === "pending" || booking.status === "approved");
  return jsonResponse_({
    success: true,
    booking: sanitizePublicManagedBooking_(booking),
    permissions: {
      canCancel: canCancel,
      canReschedule: canReschedule
    }
  });
}

function handlePublicCancelBooking_(payload) {
  var lookup = getPublicManageableBooking_(payload);
  if (!lookup.ok) return jsonResponse_({ success: false, error: lookup.error });

  var workflow = lookup.workflow;
  var config = lookup.config;
  if (workflow.publicCancelEnabled !== true) {
    return jsonResponse_({ success: false, error: "Pembatalan publik tidak diaktifkan." });
  }

  var targetId = String(lookup.booking.id || "").trim();
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;
    var current = rowToBooking_(data[i]);
    // Re-verify confirmation code against current row.
    if (String(current.confirmationCode || "").trim() !== String(payload.confirmationCode || "").trim()) {
      return jsonResponse_({ success: false, error: "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai." });
    }
    if (current.status === "cancelled") {
      return jsonResponse_({ success: true, booking: sanitizePublicManagedBooking_(current), message: "Reservasi sudah dibatalkan." });
    }
    if (current.status !== "pending" && !(current.status === "approved" && workflow.allowCancelApproved !== false)) {
      return jsonResponse_({ success: false, error: "Reservasi ini tidak dapat dibatalkan melalui layanan mandiri." });
    }

    var reason = String(payload.reason || "").trim();
    if (workflow.requireCancelReason === true && !reason) {
      return jsonResponse_({ success: false, error: "Alasan pembatalan wajib diisi." });
    }
    var nextNotes = reason ? reason : (current.adminNotes || "");

    sheet.getRange(i + 1, 13).setValue("cancelled");
    if (nextNotes !== (current.adminNotes || "")) {
      sheet.getRange(i + 1, 14).setValue(nextNotes);
    }
    data[i][12] = "cancelled";
    if (nextNotes !== (current.adminNotes || "")) data[i][13] = nextNotes;

    var updated = rowToBooking_(data[i]);
    try {
      updated = syncBookingCalendarLifecycle_(updated, config, current.status);
    } catch (syncErr) {
      appendErrorLog_("WARN", "handlePublicCancelBooking_:sync", targetId, String(syncErr), syncErr && syncErr.stack ? syncErr.stack : "");
    }
    appendLog_("STATUS_CHANGE", "Public", "Booking " + targetId + " cancelled by visitor self-service", targetId);
    return jsonResponse_({ success: true, booking: sanitizePublicManagedBooking_(updated), message: "Reservasi berhasil dibatalkan." });
  }

  return jsonResponse_({ success: false, error: "Reservasi tidak ditemukan." });
}

function handlePublicRescheduleBooking_(payload) {
  var lookup = getPublicManageableBooking_(payload);
  if (!lookup.ok) return jsonResponse_({ success: false, error: lookup.error });

  var workflow = lookup.workflow;
  var config = lookup.config;
  if (workflow.publicRescheduleEnabled !== true) {
    return jsonResponse_({ success: false, error: "Perubahan jadwal publik tidak diaktifkan." });
  }

  var targetId = String(lookup.booking.id || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handlePublicUpdateBooking_ bookingId=" + targetId + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);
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
    if (String(booking.confirmationCode || "").trim() !== String(payload.confirmationCode || "").trim()) {
      return jsonResponse_({ success: false, error: "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai." });
    }
    if (booking.status !== "pending" && booking.status !== "approved") {
      return jsonResponse_({ success: false, error: "Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri." });
    }

    var allBookings = getAllBookings_();
    var bookingsExcludingTarget = [];
    for (var j = 0; j < allBookings.length; j++) {
      if (allBookings[j].id !== targetId) bookingsExcludingTarget.push(allBookings[j]);
    }

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "public" });
    var selectedSlot = null;
    for (var k = 0; k < slots.length; k++) {
      if (slots[k].start === timeSlotStart) { selectedSlot = slots[k]; break; }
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
      (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false);
    if (!slotCapAllowed) {
      var remainingSlot = Math.max(0, maxPerSlot - slotUsed);
      return jsonResponse_({ success: false, error: "Sisa kapasitas slot ini hanya " + remainingSlot + " orang." });
    }
    var dayCapAllowed =
      dayUsed + visitorCount <= maxPerDay ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false);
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
      Logger.log("[DIAG] handlePublicUpdateBooking_ notify branch bookingId=" + targetId + " skipNotification=" + skipNotification);
      if (!skipNotification) {
        Logger.log("[DIAG] handlePublicUpdateBooking_ SENDING scheduleChange bookingId=" + targetId);
        sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config, "Public");
      } else {
        logLifecycleEmail_("scheduleChange", updated, "skipped", "Public", "Dilewati oleh pengunjung (skip notification)");
      }
      updated = syncBookingCalendarLifecycle_(updated, config, booking.status);
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handlePublicRescheduleBooking_:notify", targetId, String(notifyErr), notifyErr && notifyErr.stack ? notifyErr.stack : "");
    }
    appendLog_("SCHEDULE_CHANGE", "Public", "Booking " + targetId + " rescheduled by visitor self-service from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId);
    return jsonResponse_({ success: true, booking: sanitizePublicManagedBooking_(updated), message: "Jadwal reservasi berhasil diperbarui." });
  }

  return jsonResponse_({ success: false, error: "Reservasi tidak ditemukan." });
}
