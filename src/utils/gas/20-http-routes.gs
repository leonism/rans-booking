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
    if (key === "specialEventDays") {
      var events = Array.isArray(config.specialEventDays) ? config.specialEventDays : [];
      var pubEvents = [];
      for (var ei = 0; ei < events.length; ei++) {
        var ev = events[ei];
        if (!ev || ev.isPublished === false) continue;
        var safeEv = { id: ev.id, date: ev.date, title: ev.title, purposeId: ev.purposeId };
        if (ev.coverage === "time_window") safeEv.coverage = "time_window";
        if (ev.description) safeEv.description = ev.description;
        if (ev.startTime) safeEv.startTime = ev.startTime;
        if (ev.endTime) safeEv.endTime = ev.endTime;
        if (ev.slotIntervalMinutes) safeEv.slotIntervalMinutes = ev.slotIntervalMinutes;
        if (ev.maxVisitorsPerSlot) safeEv.maxVisitorsPerSlot = ev.maxVisitorsPerSlot;
        if (ev.maxVisitorsTotal) safeEv.maxVisitorsTotal = ev.maxVisitorsTotal;
        pubEvents.push(safeEv);
      }
      safe.specialEventDays = pubEvents;
      continue;
    }
    safe[key] = config[key];
  }
  return safe;
}

function isReadOnlyAction_(action) {
  return {
    ping_test: true,
    get_auth_me: true,
    get_logs: true,
    get_booking_status_history: true,
    list_admin_users: true,
    list_roles: true,
    list_admin_sessions: true,
    get_booking_config: true,
    get_slots: true
  }[String(action || "")] === true;
}

function getWebhookSecret_() {
  try {
    return String(PropertiesService.getScriptProperties().getProperty(WEBHOOK_SECRET_PROPERTY) || "").trim();
  } catch (e) {
    return "";
  }
}

function constantTimeEquals_(a, b) {
  var left = String(a == null ? "" : a);
  var right = String(b == null ? "" : b);
  if (left.length !== right.length) return false;
  var diff = 0;
  for (var i = 0; i < left.length; i++) {
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return diff === 0;
}

function validateWebhookSecret_(payload) {
  var expected = getWebhookSecret_();
  if (!expected) {
    return { ok: false, error: "Layanan webhook belum dikonfigurasi.", code: "WEBHOOK_AUTH_UNAVAILABLE" };
  }
  var supplied = payload && typeof payload.webhookSecret === "string" ? payload.webhookSecret : "";
  if (!supplied || !constantTimeEquals_(supplied, expected)) {
    return { ok: false, error: "Permintaan webhook tidak diizinkan.", code: "WEBHOOK_AUTH_INVALID" };
  }
  return { ok: true };
}

function handleGetBookingConfig_() {
  return jsonResponse_({ success: true, config: getPublicConfig_() });
}

/* ------------------------- PUBLIC ABUSE CONTROLS ------------------------ */

/**
 * Fixed-window limits for unauthenticated actions. Apps Script cannot see the
 * real caller IP, so the client id/User-Agent supplied by the app is used only
 * as a coarse bucket; the email and per-booking buckets are the meaningful
 * ones. Limits are stored in CacheService, which is shared across executions.
 */
function publicRateLimitDigest_(value) {
  try {
    var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(value || ""), Utilities.Charset.UTF_8);
    var hex = "";
    for (var i = 0; i < digest.length; i++) {
      var byte = (digest[i] + 256) % 256;
      hex += (byte < 16 ? "0" : "") + byte.toString(16);
    }
    return hex.substring(0, 20);
  } catch (e) {
    return String(value || "").replace(/[^A-Za-z0-9]/g, "").substring(0, 20);
  }
}

function publicClientKey_(payload) {
  var p = payload || {};
  return String(
    p.clientId ||
    p.ipAddress ||
    p.clientIp ||
    p.clientUserAgent ||
    p.userAgent ||
    "anonymous"
  ).substring(0, 200);
}

function bumpPublicRateLimit_(scope, value, limit, windowSeconds) {
  var windowSize = Math.max(1, Number(windowSeconds) || 60);
  try {
    var cache = CacheService.getScriptCache();
    var key = "rl:" + scope + ":" + publicRateLimitDigest_(value);
    var now = Date.now();
    var raw = cache.get(key);
    var state = null;

    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && isFinite(Number(parsed.count)) && isFinite(Number(parsed.resetAt))) {
          state = { count: Math.max(0, Number(parsed.count)), resetAt: Number(parsed.resetAt) };
        }
      } catch (parseErr) {
        // Upgrade compatibility: an older version stored a plain integer.
        var previousCount = parseInt(raw, 10);
        if (isFinite(previousCount) && previousCount > 0) {
          state = { count: previousCount, resetAt: now + windowSize * 1000 };
        }
      }
    }

    if (!state || state.resetAt <= now) {
      state = { count: 0, resetAt: now + windowSize * 1000 };
    }
    state.count += 1;
    var ttl = Math.max(1, Math.ceil((state.resetAt - now) / 1000));
    cache.put(key, JSON.stringify(state), ttl);
    return { ok: state.count <= limit, retryAfter: ttl };
  } catch (e) {
    Logger.log("Public rate limiter unavailable for " + scope + ": " + String(e));
    return { ok: false, retryAfter: windowSize, unavailable: true };
  }
}

function checkPublicRateLimit_(action, payload) {
  var p = payload || {};
  var client = publicClientKey_(p);
  var email = String((p.booking && p.booking.email) || p.email || "").trim().toLowerCase().substring(0, 254);
  var bookingId = String(p.bookingId || "").trim().substring(0, 80);
  var checks = [];

  if (action === "create_booking") {
    checks.push(bumpPublicRateLimit_("create-client", client, 10, 3600));
    if (email) checks.push(bumpPublicRateLimit_("create-email", email, 5, 3600));
    checks.push(bumpPublicRateLimit_("create-global", "global", 150, 3600));
  } else if (action === "lookup_public_booking" || action === "public_cancel_booking" || action === "public_reschedule_booking") {
    checks.push(bumpPublicRateLimit_("self-client", client, 30, 600));
    if (bookingId) checks.push(bumpPublicRateLimit_("self-booking", bookingId, 15, 600));
  } else {
    return { ok: true };
  }

  for (var i = 0; i < checks.length; i++) {
    if (!checks[i].ok) {
      return {
        ok: false,
        error: action === "create_booking"
          ? "Terlalu banyak permintaan reservasi. Silakan coba lagi nanti."
          : "Terlalu banyak percobaan. Silakan tunggu beberapa menit lalu coba lagi."
      };
    }
  }
  return { ok: true };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  var shouldLock = true;
  var payload = null;
  var action = "";

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ success: false, error: "Tidak ada payload data yang diterima" });
    }
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ success: false, error: "Format JSON payload tidak valid" });
    }

    var webhookAuth = validateWebhookSecret_(payload);
    if (!webhookAuth.ok) {
      return jsonResponse_({ success: false, error: webhookAuth.error, code: webhookAuth.code });
    }

    action = String(payload.action || "");
    shouldLock = !isReadOnlyAction_(action);
    if (shouldLock) {
      try {
        locked = lock.tryLock(15000);
      } catch (lockErr) {
        locked = false;
      }
      if (!locked) {
        return jsonResponse_({ success: false, error: "Server sedang sibuk. Silakan coba lagi." });
      }
    }
    var rateLimit = checkPublicRateLimit_(action, payload);
    if (!rateLimit.ok) {
      return jsonResponse_({ success: false, error: rateLimit.error, code: "RATE_LIMITED" });
    }

    Logger.log("[DIAG] doPost action=" + action + " bookingId=" + String(payload.bookingId || "") + " status=" + String(payload.status || "") + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification);

    // Resolve the authenticated actor once per request. appendLog_ reads this
    // context so every audit row is attributed to the real admin, not a
    // frontend-supplied name. Apps Script does not expose the caller IP or
    // User-Agent reliably, so those fields stay blank in webhook mode.
    var auditToken = "";
    try { auditToken = getSessionToken_(payload); } catch (auditErr) { auditToken = ""; }
    var incomingRequestId = String(payload.requestId || payload.request_id || "").trim();
    var safeRequestId = /^[A-Za-z0-9._:-]{1,100}$/.test(incomingRequestId) ? incomingRequestId : ("req-" + Utilities.getUuid());
    setAuditRequestContext_({
      requestId: safeRequestId,
      token: auditToken,
      actor: auditToken ? getSessionActor_(auditToken) : null,
      ipAddress: String(payload.ipAddress || payload.clientIp || ""),
      userAgent: String(payload.userAgent || payload.clientUserAgent || "").substring(0, 500)
    });

    if (action === "ping_test") return handlePing_();
    if (action === "get_booking_config") return handleGetBookingConfig_();
    if (action === "get_slots") return handleGetSlots_(payload);
    if (action === "admin_login") return handleAdminLogin_(payload);
    if (action === "admin_google_login") return handleAdminGoogleLogin_(payload);
    if (action === "get_auth_me") return handleGetAuthMe_(payload);
    if (action === "admin_logout") return handleAdminLogout_(payload);
    if (action === "get_admin_data") return handleGetAdminData_(payload);
    if (action === "get_logs") return handleGetLogs_(payload);
    if (action === "get_booking_status_history") return handleGetBookingStatusHistory_(payload);
    if (action === "list_admin_users") return handleListAdminUsers_(payload);
    if (action === "upload_profile_avatar") return handleUploadProfileAvatar_(payload);
    if (action === "create_admin_user") return handleCreateAdminUser_(payload);
    if (action === "update_admin_user") return handleUpdateAdminUser_(payload);
    if (action === "delete_admin_user") return handleDeleteAdminUser_(payload);
    if (action === "list_roles") return handleListRoles_(payload);
    if (action === "upsert_role") return handleUpsertRole_(payload);
    if (action === "delete_role") return handleDeleteRole_(payload);
    if (action === "revoke_admin_sessions") return handleRevokeAdminSessions_(payload);
    if (action === "list_admin_sessions") return handleListAdminSessions_(payload);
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

function handleGetSlots_(payload) {
  var date = String((payload && payload.date) || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return jsonResponse_({ success: false, code: 'VALIDATION_ERROR', error: 'Parameter date (YYYY-MM-DD) wajib diisi.' });
  try {
    var config = getSystemConfig_();
    var bookings = getAllBookings_();
    var slots = generateSlotsForDate_(date, config, bookings, { actor: 'public' });
    return jsonResponse_({ success: true, date: date, slots: slots });
  } catch (err) {
    appendErrorLog_('ERROR', 'handleGetSlots_', date, String(err), err && err.stack ? err.stack : '');
    return jsonResponse_({ success: false, error: 'Gagal membaca slot.' });
  }
}

function handlePing_() {
  var ss = getSpreadsheet();
  var buildTimestamp = (typeof SCRIPT_BUILD_TIMESTAMP !== "undefined" && SCRIPT_BUILD_TIMESTAMP) ? String(SCRIPT_BUILD_TIMESTAMP) : "";
  var buildProgress = (typeof SCRIPT_BUILD_PROGRESS !== "undefined" && SCRIPT_BUILD_PROGRESS) ? String(SCRIPT_BUILD_PROGRESS) : "";
  var serverNow = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "Asia/Jakarta", "EEE, yyyy-MM-dd HH:mm:ss z");
  return jsonResponse_({
    success: true,
    message: "Pong! Google Apps Script webhook aktif dan merespons normal." +
      (buildProgress ? " Build: " + buildProgress + "." : "") +
      (serverNow ? " Server time: " + serverNow + "." : ""),
    spreadsheetName: ss.getName(),
    version: APP_VERSION,
    buildId: SCRIPT_BUILD_ID,
    buildTimestamp: buildTimestamp,
    buildProgress: buildProgress,
    serverTime: serverNow,
    capabilities: getScriptCapabilities_(),
    timestamp: new Date().toISOString()
  });
}

function handleAdminLogin_(payload) {
  if (typeof isLegacyKeyAuthEnabled_ === "function" && !isLegacyKeyAuthEnabled_()) {
    return jsonResponse_({
      success: false,
      code: "LEGACY_AUTH_DISABLED",
      error: "Login kunci legacy dinonaktifkan. Gunakan Masuk dengan Google."
    });
  }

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
  appendLog_("AUTH_LOGIN_SUCCESS", role === "owner" ? "Admin" : "Admin (viewer)", "Legacy key login successful (" + role + ")", "", "success", {
    targetType: "session",
    outcome: "success"
  });
  return jsonResponse_({ success: true, token: token, role: role, expiresInSeconds: expiresInSeconds });
}

function handleAdminGoogleLogin_(payload) {
  var credential = String(payload.credential || payload.idToken || "").trim();
  if (!credential) {
    return jsonResponse_({ success: false, code: "AUTH_FAILED", error: "Google credential is required." });
  }
  var clientLimit = bumpPublicRateLimit_("google-login-client", publicClientKey_(payload), 20, 900);
  if (!clientLimit.ok) return jsonResponse_({ success: false, code: "RATE_LIMITED", error: "Terlalu banyak percobaan masuk. Silakan coba lagi nanti." });

  try {
    if (typeof ensureBootstrapSuperAdmin_ === "function") ensureBootstrapSuperAdmin_();
    var google = verifyGoogleIdToken_(credential);
    var emailLimit = bumpPublicRateLimit_("google-login-email", google.email, 8, 900);
    if (!emailLimit.ok) return jsonResponse_({ success: false, code: "RATE_LIMITED", error: "Terlalu banyak percobaan masuk untuk akun ini. Silakan coba lagi nanti." });
    var user = findAdminUserBySubject_(google.sub) || findAdminUserByEmail_(google.email);
    if (!user) {
      appendLog_("AUTH_LOGIN_FAILED", "System", "Unauthorized Google login attempt: " + google.email, "", "failed");
      return jsonResponse_({ success: false, code: "FORBIDDEN", error: "Akun ini tidak memiliki akses" });
    }

    if (user.status !== "active") {
      appendLog_("AUTH_LOGIN_FAILED", user.displayName || user.email, "Suspended account login attempt: " + user.email, "", "failed");
      return jsonResponse_({ success: false, code: "ACCOUNT_SUSPENDED", error: "Akun admin dinonaktifkan." });
    }

    var now = new Date().toISOString();
    var changed = false;
    if (!user.googleSubjectId) { user.googleSubjectId = google.sub; changed = true; }
    if (user.googleSubjectId !== google.sub && normalizeEmail_(user.email) === google.email) {
      user.googleSubjectId = google.sub; changed = true;
    }
    if (google.name && !user.displayName) { user.displayName = google.name; changed = true; }
    user.lastLoginAt = now;
    user.updatedAt = now;
    user.updatedBy = "system:google-login";
    writeAdminUserRow_(user);

    var role = getRoleById_(user.roleId);
    if (!role) {
      appendLog_("AUTH_LOGIN_FAILED", user.displayName || user.email, "Role not found for " + user.email, "", "failed");
      return jsonResponse_({ success: false, code: "FORBIDDEN", error: "Role akun admin tidak valid." });
    }

    var config = getSystemConfig_();
    var token = createUserSession_(config, user, role, {
      ipAddress: String(payload.ipAddress || ""),
      userAgent: String(payload.userAgent || "")
    });
    var expiresInSeconds = typeof getSessionTtlSeconds_ === "function" ? getSessionTtlSeconds_(config) : SESSION_TTL_SECONDS;
    appendLog_("AUTH_LOGIN_SUCCESS", user.displayName || user.email, "Google login successful for " + user.email, "", "success", {
      targetType: "user",
      targetId: user.id,
      outcome: "success",
      newValue: { roleId: role.id, email: user.email }
    });

    return jsonResponse_({
      success: true,
      token: token,
      expiresInSeconds: expiresInSeconds,
      user: safeUserPublic_(user, role)
    });
  } catch (err) {
    appendLog_("AUTH_LOGIN_FAILED", "System", "Google login failed: " + String(err && err.message ? err.message : err), "", "failed");
    return jsonResponse_({ success: false, code: "AUTH_FAILED", error: "Login Google gagal: " + String(err && err.message ? err.message : err) });
  }
}

function handleGetAuthMe_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();

  if (session.type === "user") {
    var user = findAdminUserById_(session.userId);
    var role = user ? getRoleById_(user.roleId) : null;
    if ((!user || (user.roleId && !role)) && typeof clearRbacCache_ === "function") {
      try { clearRbacCache_(); } catch (e) {}
      user = findAdminUserById_(session.userId);
      role = user ? getRoleById_(user.roleId) : null;
    }
    if (!user || user.status !== "active") return authRequired_("Sesi tidak valid atau akun dinonaktifkan.");
    if (!role) return authRequired_("Role akun tidak valid.");
    return jsonResponse_({
      success: true,
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName || "",
        username: user.username || "",
        roleId: role.id,
        roleName: role.name,
        status: user.status,
        permissions: role.permissions || []
      }
    });
  }

  // Legacy session
  return jsonResponse_({
    success: true,
    authenticated: true,
    legacy: true,
    user: {
      id: "legacy",
      email: "",
      displayName: session.role === "viewer" ? "Admin (legacy viewer)" : "Admin (legacy)",
      username: "",
      roleId: session.role === "viewer" ? "legacy_viewer" : "legacy_owner",
      roleName: session.role === "viewer" ? "Legacy Viewer" : "Legacy Owner",
      status: "active",
      permissions: session.role === "owner" ? ["*"] : []
    }
  });
}

function safeUserPublic_(user, role) {
  var rawAvatar = user.avatarUrl || "";
  var avatarUrl = rawAvatar;
  if (typeof resolveAvatarUrlForResponse_ === "function") {
    avatarUrl = resolveAvatarUrlForResponse_(rawAvatar);
  }
  return {
    id: user.id,
    googleSubjectId: user.googleSubjectId || "",
    email: user.email,
    displayName: user.displayName || "",
    username: user.username || "",
    roleId: user.roleId,
    roleName: role ? role.name : "",
    status: user.status,
    createdAt: user.createdAt || "",
    createdBy: user.createdBy || "",
    updatedAt: user.updatedAt || "",
    updatedBy: user.updatedBy || "",
    lastLoginAt: user.lastLoginAt || "",
    lastLoginIp: user.lastLoginIp || "",
    notes: user.notes || "",
    avatarUrl: avatarUrl || "",
    preferences: user.preferences && typeof user.preferences === "object" ? user.preferences : {},
    permissions: role && Array.isArray(role.permissions) ? role.permissions : []
  };
}

function handleListAdminUsers_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "users.view");
  if (!auth.ok) return auth.response;
  var roles = readRoles_();
  var roleMap = {};
  for (var i = 0; i < roles.length; i++) roleMap[roles[i].id] = roles[i];
  var users = getAdminUsers_().map(function (u) { return safeUserPublic_(u, roleMap[u.roleId]); });
  return jsonResponse_({ success: true, users: users });
}

function handleCreateAdminUser_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "users.create");
  if (!auth.ok) return auth.response;

  var email = normalizeEmail_(payload.email);
  var displayName = String(payload.displayName || "").trim();
  var username = normalizeUsername_(payload.username);
  var roleId = String(payload.roleId || "").trim();
  var status = String(payload.status || "active").trim().toLowerCase() === "suspended" ? "suspended" : "active";

  if (!email || email.indexOf("@") === -1) return jsonResponse_({ success: false, error: "Email Google wajib diisi." });
  if (!displayName) return jsonResponse_({ success: false, error: "Nama tampilan wajib diisi." });
  var usernameError = validateUsername_(username);
  if (usernameError) return jsonResponse_({ success: false, error: usernameError });
  var role = getRoleById_(roleId);
  if (!role) return jsonResponse_({ success: false, error: "Role tidak valid." });
  if (roleId === "role_super_admin") {
    var saAuth = requirePermission_(token, "users.assign_roles");
    if (!saAuth.ok) return saAuth.response;
  }

  var existing = findAdminUserByEmail_(email);
  if (existing) return jsonResponse_({ success: false, error: "Email sudah terdaftar sebagai akun admin." });
  if (isUsernameTaken_(username)) return jsonResponse_({ success: false, error: "Username sudah digunakan. Pilih username lain." });

  var actor = getSessionActor_(token);
  var now = new Date().toISOString();
  var user = {
    id: "usr-" + Utilities.getUuid(),
    googleSubjectId: "",
    email: email,
    displayName: displayName,
    username: username,
    roleId: roleId,
    status: status,
    createdAt: now,
    createdBy: actor && actor.email ? actor.email : (actor && actor.displayName ? actor.displayName : "Admin"),
    updatedAt: now,
    updatedBy: actor && actor.email ? actor.email : (actor && actor.displayName ? actor.displayName : "Admin"),
    lastLoginAt: "",
    lastLoginIp: "",
    notes: String(payload.notes || "").trim()
  };
  writeAdminUserRow_(user);
  appendLog_(
    roleId === "role_super_admin" ? "SUPERADMIN_CREATED" : "USER_CREATED",
    actor ? (actor.displayName || actor.email || "Admin") : "Admin",
    "Created admin user " + email + " role=" + roleId,
    "",
    "success",
    {
      targetType: "user",
      targetId: user.id,
      outcome: "success",
      newValue: { email: email, roleId: roleId, status: status }
    }
  );
  var notifyByEmail = payload.notifyByEmail !== false;
  if (notifyByEmail && typeof sendAdminInviteEmail_ === "function") {
    var inviteConfig = typeof getSystemConfig_ === "function" ? getSystemConfig_() : null;
    sendAdminInviteEmail_(user, role, actor, inviteConfig);
  }
  return jsonResponse_({ success: true, user: safeUserPublic_(user, role) });
}

function handleUpdateAdminUser_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var sessionUser = findAdminUserById_(session.userId);
    if (!sessionUser || sessionUser.status !== "active") return authRequired_("Akun admin dinonaktifkan.");
  }

  var userId = String(payload.userId || payload.id || "").trim();
  var user = findAdminUserById_(userId);
  if (!user) return jsonResponse_({ success: false, error: "User admin tidak ditemukan." });

  var actor = getSessionActor_(token);
  var isSelf = !!(actor && actor.userId && String(actor.userId) === String(user.id));
  var wantsRole = payload.roleId !== undefined;
  var wantsStatus = payload.status !== undefined;
  var wantsNotes = payload.notes !== undefined;
  var wantsDisplayName = payload.displayName !== undefined;
  var wantsUsername = payload.username !== undefined;
  var wantsPreferences = payload.preferences !== undefined;

  if (!isSelf && !sessionHasPermission_(token, "users.edit")) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  if (isSelf && !sessionHasPermission_(token, "users.edit") && (wantsRole || wantsStatus || wantsNotes)) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  if (wantsPreferences && !isSelf) {
    return forbidden_("Preferensi hanya dapat diubah oleh pemilik akun.");
  }

  var before = JSON.parse(JSON.stringify(user));

  if (wantsDisplayName) {
    user.displayName = String(payload.displayName || "").trim();
    if (!user.displayName) return jsonResponse_({ success: false, error: "Nama tampilan wajib diisi." });
  }
  if (wantsUsername) {
    user.username = normalizeUsername_(payload.username);
  } else {
    user.username = normalizeUsername_(user.username);
  }
  var usernameError = validateUsername_(user.username);
  if (usernameError) return jsonResponse_({ success: false, error: usernameError });
  if (isUsernameTaken_(user.username, user.id)) {
    return jsonResponse_({ success: false, error: "Username sudah digunakan. Pilih username lain." });
  }

  if (wantsNotes) user.notes = String(payload.notes || "").trim();
  if (wantsPreferences) user.preferences = sanitizeUserPreferences_(payload.preferences);

  if (wantsRole) {
    var roleAuth = requirePermission_(token, "users.assign_roles");
    if (!roleAuth.ok) return roleAuth.response;
    var nextRoleId = String(payload.roleId || "").trim();
    var nextRole = getRoleById_(nextRoleId);
    if (!nextRole) return jsonResponse_({ success: false, error: "Role tidak valid." });
    user.roleId = nextRoleId;
  }

  if (wantsStatus) {
    var statusAuth = requirePermission_(token, "users.suspend");
    if (!statusAuth.ok) return statusAuth.response;
    user.status = String(payload.status).toLowerCase() === "suspended" ? "suspended" : "active";
  }

  // Prevent removing/demoting last active Super Admin
  if (before.roleId === "role_super_admin" && (user.roleId !== "role_super_admin" || user.status !== "active")) {
    var users = getAdminUsers_();
    var activeSAs = 0;
    for (var i = 0; i < users.length; i++) {
      var u = users[i];
      var isTarget = u.id === user.id;
      var roleIdToCheck = isTarget ? user.roleId : u.roleId;
      var statusToCheck = isTarget ? user.status : u.status;
      if (roleIdToCheck === "role_super_admin" && statusToCheck === "active") activeSAs++;
    }
    if (activeSAs < 1) {
      return jsonResponse_({ success: false, error: "Tidak dapat menurunkan/menonaktifkan Super Admin aktif terakhir." });
    }
  }

  user.updatedAt = new Date().toISOString();
  user.updatedBy = actor && actor.email ? actor.email : (actor && actor.displayName ? actor.displayName : "Admin");
  writeAdminUserRow_(user);

  var roleOrStatusChanged = before.roleId !== user.roleId || before.status !== user.status;
  if (roleOrStatusChanged) {
    // Revoke existing sessions so the new role/status takes effect immediately.
    revokeUserSessions_(user.id, "role or status changed");
  } else if (String(before.displayName || "") !== String(user.displayName || "") || normalizeUsername_(before.username) !== normalizeUsername_(user.username)) {
    if (typeof refreshUserSessionProfiles_ === "function") {
      refreshUserSessionProfiles_(user.id, { displayName: user.displayName, username: user.username, email: user.email });
    }
  }

  var action = "USER_UPDATED";
  if (before.status !== user.status) action = user.status === "suspended" ? "USER_SUSPENDED" : "USER_ACTIVATED";
  if (before.roleId !== user.roleId) action = "USER_ROLE_CHANGED";
  appendLog_(
    action,
    actor ? (actor.displayName || actor.email || "Admin") : "Admin",
    "Updated admin user " + user.email + " (" + user.id + ")",
    "",
    "success",
    {
      targetType: "user",
      targetId: user.id,
      outcome: "success",
      previousValue: { roleId: before.roleId, status: before.status, displayName: before.displayName, username: normalizeUsername_(before.username) },
      newValue: { roleId: user.roleId, status: user.status, displayName: user.displayName, username: normalizeUsername_(user.username) }
    }
  );

  var role = getRoleById_(user.roleId);
  return jsonResponse_({ success: true, user: safeUserPublic_(user, role) });
}

function handleDeleteAdminUser_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "users.delete");
  if (!auth.ok) return auth.response;

  var userId = String(payload.userId || payload.id || "").trim();
  var user = findAdminUserById_(userId);
  if (!user) return jsonResponse_({ success: false, error: "User admin tidak ditemukan." });

  var actor = getSessionActor_(token);
  if (actor && actor.userId === user.id) {
    return jsonResponse_({ success: false, error: "Tidak dapat menghapus akun Anda sendiri." });
  }

  // Never delete the last active Super Admin (also covers the bootstrap owner).
  var users = getAdminUsers_();
  var remainingSuperAdmins = 0;
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === user.id) continue;
    if (users[i].roleId === "role_super_admin" && users[i].status === "active") remainingSuperAdmins++;
  }
  if (user.roleId === "role_super_admin" && remainingSuperAdmins < 1) {
    return jsonResponse_({ success: false, error: "Tidak dapat menghapus Super Admin aktif terakhir." });
  }

  revokeUserSessions_(user.id, "account deleted");
  var sheet = getAdminUsersSheet_();
  var data = sheet.getDataRange().getValues();
  for (var r = data.length - 1; r >= 1; r--) {
    if (String(data[r][0] || "") === user.id) sheet.deleteRow(r + 1);
  }
  if (typeof clearRbacCache_ === "function") clearRbacCache_();
  appendLog_("USER_DELETED", actor ? (actor.displayName || actor.email || "Admin") : "Admin", "Deleted admin user " + user.email + " (" + user.id + ")", "", "success", {
    targetType: "user",
    targetId: user.id,
    outcome: "success",
    previousValue: { email: user.email, roleId: user.roleId, status: user.status }
  });
  return jsonResponse_({ success: true });
}

function handleListRoles_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "roles.view");
  if (!auth.ok) return auth.response;
  return jsonResponse_({ success: true, roles: readRoles_() });
}

function handleUpsertRole_(payload) {
  var token = getSessionToken_(payload);
  var isCreate = !String(payload.id || payload.roleId || "").trim();
  var auth = requirePermission_(token, isCreate ? "roles.create" : "roles.edit");
  if (!auth.ok) return auth.response;
  var permAuth = requirePermission_(token, "roles.assign_permissions");
  if (!permAuth.ok) return permAuth.response;

  var rolesSheet = getRolesSheet_();
  var permsSheet = getRolePermissionsSheet_();
  var roles = readRoles_();
  var roleId = String(payload.id || payload.roleId || "").trim();
  if (!roleId) roleId = "role_" + Utilities.getUuid().slice(0, 8);
  var existing = null;
  for (var i = 0; i < roles.length; i++) if (roles[i].id === roleId) existing = roles[i];
  if (existing && existing.protected && roleId === "role_super_admin") {
    // Allow name/desc update but keep full permissions/protected
  }

  var name = String(payload.name || (existing ? existing.name : "")).trim();
  var description = String(payload.description || (existing ? existing.description : "")).trim();
  if (!name) return jsonResponse_({ success: false, error: "Nama role wajib diisi." });
  var permissions = Array.isArray(payload.permissions) ? payload.permissions.map(function (p) { return String(p); }).filter(function (p) { return PERMISSION_IDS_.indexOf(p) !== -1; }) : (existing ? existing.permissions : []);
  if (roleId === "role_super_admin") permissions = PERMISSION_IDS_.slice();

  var actor = getSessionActor_(token);
  var now = new Date().toISOString();
  var data = rolesSheet.getDataRange().getValues();
  var rowFound = -1;
  for (var r = 1; r < data.length; r++) if (String(data[r][0] || "") === roleId) { rowFound = r + 1; break; }
  var rowValues = [roleId, name, description, existing ? existing.isSystem : false, existing ? existing.protected : false, existing ? existing.createdAt : now, existing ? existing.createdBy : (actor ? actor.email || actor.displayName : "Admin"), now, actor ? actor.email || actor.displayName : "Admin"];
  if (rowFound > 0) rolesSheet.getRange(rowFound, 1, 1, rowValues.length).setValues([rowValues]);
  else rolesSheet.appendRow(rowValues);

  // replace permissions
  var permData = permsSheet.getDataRange().getValues();
  for (var p = permData.length - 1; p >= 1; p--) {
    if (String(permData[p][0] || "") === roleId) permsSheet.deleteRow(p + 1);
  }
  for (var k = 0; k < permissions.length; k++) permsSheet.appendRow([roleId, permissions[k]]);
  if (typeof clearRbacCache_ === "function") clearRbacCache_();

  // Permission changes take effect immediately: revoke sessions for users on this role.
  var roleUsers = getAdminUsers_();
  for (var ru = 0; ru < roleUsers.length; ru++) {
    if (roleUsers[ru].roleId === roleId) revokeUserSessions_(roleUsers[ru].id, "role permissions changed");
  }

  appendLog_(
    isCreate ? "ROLE_CREATED" : "ROLE_UPDATED",
    actor ? (actor.displayName || actor.email || "Admin") : "Admin",
    "Upserted role " + name + " (" + roleId + ")",
    "",
    "success",
    {
      targetType: "role",
      targetId: roleId,
      outcome: "success",
      previousValue: existing ? { name: existing.name, permissions: existing.permissions } : null,
      newValue: { name: name, permissions: permissions }
    }
  );
  return jsonResponse_({ success: true, role: { id: roleId, name: name, description: description, permissions: permissions, isSystem: existing ? existing.isSystem : false, protected: existing ? existing.protected : false } });
}

function handleDeleteRole_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "roles.delete");
  if (!auth.ok) return auth.response;
  var roleId = String(payload.roleId || payload.id || "").trim();
  var role = getRoleById_(roleId);
  if (!role) return jsonResponse_({ success: false, error: "Role tidak ditemukan." });
  if (role.protected || roleId === "role_super_admin") return jsonResponse_({ success: false, error: "Role terlindungi tidak dapat dihapus." });
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) if (users[i].roleId === roleId) return jsonResponse_({ success: false, error: "Role masih digunakan oleh akun admin." });

  var rolesSheet = getRolesSheet_();
  var data = rolesSheet.getDataRange().getValues();
  for (var r = data.length - 1; r >= 1; r--) if (String(data[r][0] || "") === roleId) rolesSheet.deleteRow(r + 1);
  var permsSheet = getRolePermissionsSheet_();
  var permData = permsSheet.getDataRange().getValues();
  for (var p = permData.length - 1; p >= 1; p--) if (String(permData[p][0] || "") === roleId) permsSheet.deleteRow(p + 1);
  if (typeof clearRbacCache_ === "function") clearRbacCache_();
  var actor = getSessionActor_(token);
  appendLog_("ROLE_DELETED", actor ? (actor.displayName || actor.email || "Admin") : "Admin", "Deleted role " + role.name + " (" + roleId + ")", "", "success", {
    targetType: "role",
    targetId: roleId,
    outcome: "success",
    previousValue: { name: role.name, permissions: role.permissions }
  });
  return jsonResponse_({ success: true });
}

function handleAdminLogout_(payload) {
  var token = getSessionToken_(payload);
  if (token) {
    var actor = getSessionActor_(token);
    CacheService.getScriptCache().remove(getSessionCacheKey_(token));
    if (typeof markSessionRevoked_ === "function") markSessionRevoked_(token);
    appendLog_("AUTH_LOGOUT", actor ? (actor.displayName || actor.email || "Admin") : "Admin", "Admin logged out", "", "success", {
      targetType: "session",
      outcome: "success"
    });
  }
  return jsonResponse_({ success: true });
}

function handleListAdminSessions_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "system.manage_sessions");
  if (!auth.ok) return auth.response;

  var userId = String(payload.userId || "").trim();
  var sheet = getAdminSessionsSheet_();
  var data = sheet.getDataRange().getValues();
  var now = Date.now();
  var sessions = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (userId && String(row[1] || "") !== userId) continue;
    var expiresAt = String(row[4] || "");
    var revokedAt = String(row[5] || "");
    var expired = new Date(expiresAt).getTime() <= now;
    if (revokedAt || expired) continue;
    sessions.push({
      tokenPreview: String(row[0] || "").slice(0, 8) + "…",
      userId: String(row[1] || ""),
      email: String(row[2] || ""),
      createdAt: String(row[3] || ""),
      expiresAt: expiresAt,
      ipAddress: String(row[6] || ""),
      userAgent: String(row[7] || "")
    });
  }
  return jsonResponse_({ success: true, sessions: sessions });
}

function handleRevokeAdminSessions_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "system.manage_sessions");
  if (!auth.ok) return auth.response;

  var userId = String(payload.userId || "").trim();
  if (!userId) return jsonResponse_({ success: false, error: "User ID wajib diisi." });
  if (userId === auth.user.id) {
    return jsonResponse_({ success: false, error: "Tidak dapat mencabut sesi akun Anda sendiri dari sini. Gunakan Keluar." });
  }
  var removed = revokeUserSessions_(userId, "administrative revocation");
  appendLog_("AUTH_SESSION_REVOKED", "Admin", "Revoked sessions for user " + userId, "", "success", {
    targetType: "user",
    targetId: userId,
    outcome: "success",
    newValue: { revokedSessions: removed }
  });
  return jsonResponse_({ success: true, revoked: removed });
}

function handleGetAdminData_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var auth = requirePermission_(token, "dashboard.view");
    if (!auth.ok) return auth.response;
  } else if (!sessionHasPermission_(token, "dashboard.view")) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  try {
    autoCompleteExpiredBookings_(getSystemConfig_());
  } catch (autoErr) {
    appendErrorLog_("WARN", "handleGetAdminData_:autoComplete", "", autoErr.toString(), autoErr && autoErr.stack ? autoErr.stack : "");
  }

  var authUser = null;
  if (session.type === "user") {
    var u = findAdminUserById_(session.userId);
    var r = u ? getRoleById_(u.roleId) : null;
    if (u && r) authUser = safeUserPublic_(u, r);
  }

  // Config is required to render the admin shell (date formats, branding,
  // purposes). Bookings are only included for roles allowed to see them, so a
  // dashboard-only role cannot dump every reservation.
  var canReadBookings = sessionHasPermission_(token, "bookings.view") || sessionHasPermission_(token, "calendar.view");

  return jsonResponse_({
    success: true,
    version: APP_VERSION,
    config: getSystemConfig_(),
    bookings: canReadBookings ? getAllBookings_() : [],
    auth: authUser ? { user: authUser } : undefined
  });
}

function handleGetLogs_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var auth = requirePermission_(token, "audit.view");
    if (!auth.ok) return auth.response;
  } else if (!sessionHasPermission_(token, "audit.view")) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  try {
    var result = getActivityLogs_({
      limit: payload.limit,
      offset: payload.offset,
      action: payload.actionFilter,
      actor: payload.actor,
      search: payload.search,
      from: payload.from,
      to: payload.to,
      outcome: payload.outcome,
      targetType: payload.targetType
    });
    return jsonResponse_({ success: true, logs: result.logs, total: result.total });
  } catch (err) {
    appendErrorLog_("ERROR", "handleGetLogs_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal membaca log aktivitas." });
  }
}

function parseHistoryMeta_(raw) {
  var out = { how: '', source: '', previousStatus: '', status: '' };
  var text = String(raw == null ? '' : raw).trim();
  if (!text) return out;
  try {
    var obj = JSON.parse(text);
    if (obj && typeof obj === 'object') {
      if (obj.how) out.how = String(obj.how);
      if (obj.source) out.source = String(obj.source);
      if (obj.previousStatus) out.previousStatus = String(obj.previousStatus);
      if (obj.status) out.status = String(obj.status);
      return out;
    }
  } catch (e) {}
  if (/^[a-z_]+$/.test(text)) out.status = text;
  return out;
}

function handleGetBookingStatusHistory_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "bookings.view");
  if (!auth.ok) return auth.response;
  var bookingId = String(payload.bookingId || "").trim();
  if (!bookingId) return jsonResponse_({ success: false, error: "ID booking wajib diisi." });

  try {
    var result = getActivityLogs_({ limit: 200, offset: 0, search: bookingId });
    var logs = (result && result.logs) || [];
    var history = [];
    for (var i = 0; i < logs.length; i++) {
      var log = logs[i] || {};
      if (String(log.bookingId || '') !== bookingId && String(log.targetId || '') !== bookingId) continue;
      var action = String(log.action || '');
      if (action !== 'BOOKING_CREATE' && action !== 'BOOKING_CREATED' && action !== 'STATUS_CHANGE' && action !== 'BOOKING_STATUS_CHANGED') continue;
      var meta = parseHistoryMeta_(log.newValue || log.details || '');
      var prev = parseHistoryMeta_(log.previousValue || '');
      var status = meta.status || (action === 'BOOKING_CREATE' || action === 'BOOKING_CREATED' ? 'pending' : '');
      var previousStatus = prev.status || meta.previousStatus || '';
      history.push({
        id: String(log.id || ''),
        timestamp: String(log.timestamp || ''),
        action: action,
        status: status,
        previousStatus: previousStatus,
        actor: String(log.actor || ''),
        how: meta.how || '',
        source: meta.source || '',
        details: String(log.details || '')
      });
    }
    history.sort(function(a, b) { return String(a.timestamp).localeCompare(String(b.timestamp)); });
    return jsonResponse_({ success: true, history: history });
  } catch (err) {
    appendErrorLog_("ERROR", "handleGetBookingStatusHistory_", bookingId, String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal membaca riwayat status booking." });
  }
}

function handleSaveConfig_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var auth = requirePermission_(token, "config.edit");
    if (!auth.ok) return auth.response;
  } else {
    if (!hasWriteAccess_(token)) return writeAccessRequired_();
  }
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
  appendLog_("CONFIG_UPDATE", "Admin", "Configuration saved from dashboard", "", "success", {
    targetType: "config",
    targetId: "system",
    outcome: "success",
    newValue: { updatedAt: saved.updatedAt }
  });
  return jsonResponse_({ success: true, config: persisted, savedAt: saved.updatedAt, verified: true });
}

var IDEMPOTENCY_TTL_SECONDS = 21600;
var IDEMPOTENCY_LEDGER_MAX_RESPONSE_CHARS = 45000;
var IDEMPOTENCY_LEDGER_PRUNE_LIMIT = 25;

function getIdempotencyKey_(payload, booking) {
  var key = String((payload && payload.idempotencyKey) || (booking && booking.idempotencyKey) || '').trim();
  return key ? key.slice(0, 128) : '';
}
function idemCanonicalValue_(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    var list = [];
    for (var i = 0; i < value.length; i++) list.push(idemCanonicalValue_(value[i]));
    return list;
  }
  var out = {};
  var keys = Object.keys(value).sort();
  for (var k = 0; k < keys.length; k++) {
    var key = keys[k];
    if (key === 'clientId' || key === 'idempotencyKey') continue;
    if (value[key] === undefined) continue;
    out[key] = idemCanonicalValue_(value[key]);
  }
  return out;
}
function idemFingerprint_(action, payload) {
  try {
    var canonical = JSON.stringify(idemCanonicalValue_(payload || {}));
    var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, action + ':' + canonical, Utilities.Charset.UTF_8);
    return action + ':' + Utilities.base64EncodeWebSafe(digest);
  } catch (e) {
    return action + ':' + String(JSON.stringify(payload || {}).length);
  }
}
function idemCacheKey_(scope, key) {
  var raw = scope + ':' + key;
  try { return 'idem:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw)).slice(0, 120); }
  catch (e) { return 'idem:' + raw.replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 200); }
}
function idemLedgerFind_(cacheKey) {
  try {
    var sheet = getIdempotencyLedgerSheet_();
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '') !== cacheKey) continue;
      var expiresAt = Date.parse(String(data[i][7] || ''));
      if (!isFinite(expiresAt) || expiresAt <= Date.now()) return { found: false };
      var body = null;
      try { body = JSON.parse(String(data[i][5] || '')); } catch (parseErr) { body = null; }
      if (!body) return { found: false };
      return {
        found: true,
        fingerprint: String(data[i][4] || ''),
        body: body,
        expiresAt: expiresAt
      };
    }
  } catch (e) {}
  return { found: false };
}
function idemGet_(action, scope, payload) {
  var key = getIdempotencyKey_(payload, payload && payload.booking);
  if (!key) return { key: '' };
  var cacheKey = idemCacheKey_(scope + ':' + action, key);
  var fp = idemFingerprint_(action, payload);
  var base = { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope };
  try {
    var cache = CacheService.getScriptCache();
    var raw = cache.get(cacheKey);
    if (raw) {
      var obj = JSON.parse(raw);
      if (obj && obj.expiresAt && obj.expiresAt <= Date.now()) {
        try { cache.remove(cacheKey); } catch (removeErr) {}
      } else if (obj && obj.fp && obj.fp !== fp) {
        return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, conflict: true };
      } else if (obj && obj.body) {
        return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, hit: true, body: obj.body };
      }
    }
  } catch (e) {}
  var ledger = idemLedgerFind_(cacheKey);
  if (ledger.found) {
    if (ledger.fingerprint && ledger.fingerprint !== fp) {
      return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, conflict: true };
    }
    try {
      var ttl = Math.max(1, Math.min(IDEMPOTENCY_TTL_SECONDS, Math.ceil((ledger.expiresAt - Date.now()) / 1000)));
      CacheService.getScriptCache().put(cacheKey, JSON.stringify({ fp: ledger.fingerprint, body: ledger.body, expiresAt: ledger.expiresAt }), ttl);
    } catch (cacheErr) {}
    return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, hit: true, body: ledger.body };
  }
  return base;
}
function idemPruneLedger_(sheet, keepRow) {
  try {
    var data = sheet.getDataRange().getValues();
    var now = Date.now();
    var removed = 0;
    for (var i = data.length - 1; i >= 1 && removed < IDEMPOTENCY_LEDGER_PRUNE_LIMIT; i--) {
      if (i + 1 === keepRow) continue;
      var expiresAt = Date.parse(String(data[i][7] || ''));
      if (isFinite(expiresAt) && expiresAt > now) continue;
      if (!String(data[i][0] || '')) continue;
      sheet.deleteRow(i + 1);
      removed++;
    }
  } catch (e) {}
}
function idemPut_(ctx, body) {
  if (!ctx || !ctx.key || !ctx.cacheKey || !ctx.fp || ctx.hit || ctx.conflict) return;
  var expiresAt = Date.now() + IDEMPOTENCY_TTL_SECONDS * 1000;
  try {
    CacheService.getScriptCache().put(ctx.cacheKey, JSON.stringify({ fp: ctx.fp, body: body, expiresAt: expiresAt }), IDEMPOTENCY_TTL_SECONDS);
  } catch (e) {}
  try {
    var json = JSON.stringify(body);
    // shortcut: oversized responses stay cache-only, upgrade to chunked storage if responses grow past 45k chars.
    if (json.length > IDEMPOTENCY_LEDGER_MAX_RESPONSE_CHARS) return;
    var sheet = getIdempotencyLedgerSheet_();
    var data = sheet.getDataRange().getValues();
    var existingRow = 0;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '') === ctx.cacheKey) { existingRow = i + 1; break; }
    }
    var row = [
      ctx.cacheKey,
      ctx.key,
      ctx.action || '',
      ctx.scope || '',
      ctx.fp,
      json,
      new Date().toISOString(),
      new Date(expiresAt).toISOString()
    ];
    if (existingRow) sheet.getRange(existingRow, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    idemPruneLedger_(sheet, existingRow);
  } catch (e) {
    Logger.log("idemPut_ ledger warning: " + String(e));
  }
}

function handleCreateBooking_(payload) {
  var config = getSystemConfig_();
  var dryRun = payload && (payload.dryRun === true || payload.dryRun === 'true' || (payload.booking && (payload.booking.dryRun === true || payload.booking.dryRun === 'true')));
  var idem = dryRun ? { key: '' } : idemGet_('create_booking', String((payload && payload.booking && payload.booking.email) || '').trim().toLowerCase(), payload);
  if (idem.conflict) return jsonResponse_({ success: false, code: 'IDEMPOTENCY_CONFLICT', error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
  if (idem.hit) return jsonResponse_(idem.body);
  var result = buildValidatedBooking_(payload.booking || {}, { actor: "public", config: config, bookingsList: getAllBookings_() });
  if (!result.ok) {
    return jsonResponse_({ success: false, code: 'VALIDATION_ERROR', error: result.error });
  }
  if (dryRun) {
    return jsonResponse_({ success: true, dryRun: true, valid: true, booking: result.booking, message: 'Dry run OK. Booking not created.' });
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

  var sideEffects = {
    committed: true,
    notification: { visitor: "skipped", admin: "skipped" },
    calendar: "skipped"
  };
  var visitorTemplate = booking.status === "approved" ? "approvalNotification" : "pendingRegistration";
  try {
    var visitorEmailResult = sendTemplateEmail_(visitorTemplate, booking, config, null, { actor: "Public", returnStatus: true });
    sideEffects.notification.visitor = visitorEmailResult && visitorEmailResult.status ? visitorEmailResult.status : "failed";
  } catch (visitorEmailErr) {
    sideEffects.notification.visitor = "failed";
    appendErrorLog_("WARN", "handleCreateBooking_:visitor_email", booking.id, String(visitorEmailErr), visitorEmailErr && visitorEmailErr.stack ? visitorEmailErr.stack : "");
  }
  try {
    var adminEmailResult = sendAdminBookingNotification_(booking, config, { returnStatus: true });
    sideEffects.notification.admin = adminEmailResult && adminEmailResult.status ? adminEmailResult.status : "failed";
  } catch (adminEmailErr) {
    sideEffects.notification.admin = "failed";
    appendErrorLog_("WARN", "handleCreateBooking_:admin_email", booking.id, String(adminEmailErr), adminEmailErr && adminEmailErr.stack ? adminEmailErr.stack : "");
  }
  try {
    var calendarResult = syncBookingCalendarLifecycle_(booking, config, "", { returnStatus: true });
    booking = calendarResult && calendarResult.booking ? calendarResult.booking : booking;
    sideEffects.calendar = calendarResult && calendarResult.status ? calendarResult.status : "failed";
  } catch (calendarErr) {
    sideEffects.calendar = "failed";
    appendErrorLog_("WARN", "handleCreateBooking_:calendar", booking.id, String(calendarErr), calendarErr && calendarErr.stack ? calendarErr.stack : "");
  }
  try {
    appendLog_("BOOKING_CREATE", "Public", "New booking from " + booking.visitorName + " for " + booking.visitDate, booking.id, "success", {
      targetType: "booking",
      targetId: booking.id,
      outcome: "success",
      previousValue: JSON.stringify({ status: "" }),
      newValue: JSON.stringify({ status: booking.status || "pending", how: "public_submit", source: "public_form" })
    });
  } catch (auditErr) {
    appendErrorLog_("WARN", "handleCreateBooking_:audit", booking.id, String(auditErr), auditErr && auditErr.stack ? auditErr.stack : "");
  }

  var warnings = [];
  if (sideEffects.notification.visitor === "failed" || sideEffects.notification.admin === "failed") warnings.push("NOTIFICATION_FAILED");
  if (sideEffects.calendar === "failed") warnings.push("CALENDAR_SYNC_FAILED");
  var out = {
    success: true,
    booking: booking,
    message: booking.status === "approved"
      ? "Kunjungan Anda otomatis terkonfirmasi."
      : "Permohonan kunjungan diterima dan menunggu persetujuan admin.",
    sideEffects: sideEffects
  };
  if (warnings.length) out.warnings = warnings;
  idemPut_(idem, out);
  return jsonResponse_(out);
}

function handleAdminCreateBooking_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "bookings.create");
  if (!auth.ok) return auth.response;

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
    var adminActor = (auth && auth.user) ? auth.user : "Admin";
    appendLog_("BOOKING_CREATE", adminActor, "Manual booking created for " + booking.visitorName + " on " + booking.visitDate, booking.id, "success", {
      targetType: "booking",
      targetId: booking.id,
      outcome: "success",
      previousValue: JSON.stringify({ status: "" }),
      newValue: JSON.stringify({ status: booking.status || "pending", visitDate: booking.visitDate, timeSlotStart: booking.timeSlotStart, how: "manual", source: "admin_create" })
    });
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
  var token = getSessionToken_(payload);
  var targetId = String(payload.bookingId || "").trim();
  var newStatus = String(payload.status || "").trim();
  var adminNotes = payload.adminNotes === undefined ? undefined : String(payload.adminNotes);
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handleUpdateStatus_ bookingId=" + targetId + " status=" + newStatus + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);

  var statusPermission = "bookings.edit";
  if (newStatus === "approved") statusPermission = "bookings.approve";
  else if (newStatus === "declined") statusPermission = "bookings.decline";
  else if (newStatus === "cancelled") statusPermission = "bookings.cancel";
  else if (newStatus === "completed") statusPermission = "bookings.complete";
  var auth = requirePermission_(token, statusPermission);
  if (!auth.ok) return auth.response;
  var actor = (auth && auth.user) ? auth.user : "Admin";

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
          var approvalSent = sendTemplateEmail_("approvalNotification", updated, config, null, { actor: actor });
          if (approvalSent) { /* template send already gated; no flag needed */ }
        } else if (newStatus === "completed") {
          var canThank = !updated.thankYouSent;
          if (canThank && typeof shouldSendThankYou_ === "function") canThank = shouldSendThankYou_(config, updated.status);
          if (canThank) {
            var thankSent = sendTemplateEmail_("thankYouNote", updated, config, null, { actor: actor });
            if (thankSent) {
              sheet.getRange(i + 1, 17).setValue(true);
              updated.thankYouSent = true;
            }
          }
        } else if (newStatus === "declined") {
          if (!updated.adminNotes && adminNotes) updated.adminNotes = adminNotes;
          sendTemplateEmail_("rejectionNotification", updated, config, null, { actor: actor });
        }
      } else {
        var skippedReason = "Dilewati oleh admin (skip notification)";
        if (newStatus === "approved") logLifecycleEmail_("approvalNotification", updated, "skipped", actor, skippedReason);
        if (newStatus === "completed") logLifecycleEmail_("thankYouNote", updated, "skipped", actor, skippedReason);
        if (newStatus === "declined") logLifecycleEmail_("rejectionNotification", updated, "skipped", actor, skippedReason);
      }
      updated = syncBookingCalendarLifecycle_(updated, config, currentBooking.status);
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateStatus_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Notification warning (status updated): " + notifyErr.toString());
    }

    appendLog_("STATUS_CHANGE", actor, "Booking " + targetId + " -> " + newStatus + " (manual, admin_dashboard)", targetId, "success", {
      targetType: "booking",
      targetId: targetId,
      outcome: "success",
      previousValue: JSON.stringify({ status: currentBooking.status }),
      newValue: JSON.stringify({ status: newStatus, previousStatus: currentBooking.status, how: "manual", source: "admin_dashboard", adminNotes: adminNotes || "" })
    });
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}

function handleUpdateBookingSchedule_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "bookings.reschedule");
  if (!auth.ok) return auth.response;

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

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "admin", purpose: booking.purpose });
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
    var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
    var eventDayForCap = specialEventDaysEnabled ? findSpecialEventDay_(visitDate, config.specialEventDays) : null;
    var publishedEventForCap = eventDayForCap && eventDayForCap.isPublished !== false ? eventDayForCap : null;
    var eventCoverageForCap = publishedEventForCap && publishedEventForCap.coverage === "time_window" ? "time_window" : "full_day";
    var isEventPurposeForCap = !!publishedEventForCap && String(booking.purpose || "") === String(publishedEventForCap.purposeId || "");
    var usesEventOverridesForCap = !!publishedEventForCap && (eventCoverageForCap === "full_day" ? true : isEventPurposeForCap);
    var maxPerSlot = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsPerSlot) ? publishedEventForCap.maxVisitorsPerSlot : config.maxVisitorsPerSlot) || 10;
    var maxPerDay = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsTotal) ? publishedEventForCap.maxVisitorsTotal : config.maxVisitorsPerDay) || 25;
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

    appendLog_("SCHEDULE_CHANGE", "Admin", "Booking " + targetId + " schedule changed from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId, "success", {
      targetType: "booking",
      targetId: targetId,
      outcome: "success",
      previousValue: { visitDate: previousVisitDate, timeSlotStart: previousStart, timeSlotEnd: previousEnd },
      newValue: { visitDate: visitDate, timeSlotStart: selectedSlot.start, timeSlotEnd: selectedSlot.end }
    });
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}


/* ========================= PUBLIC SELF-SERVICE ========================== */

function getPublicLang_(payload) {
  var raw = String((payload && (payload.lang || payload.locale)) || "id").toLowerCase();
  return raw.indexOf("en") === 0 ? "en" : "id";
}

function publicMsg_(lang, id, en) {
  return lang === "en" ? en : id;
}

function getPublicManageableBooking_(payload, config) {
  var cfg = config || getSystemConfig_();
  var lang = getPublicLang_(payload);
  var workflow = typeof normalizeApprovalWorkflow_ === "function"
    ? normalizeApprovalWorkflow_(cfg.approvalWorkflow)
    : (cfg.approvalWorkflow || {});
  if (workflow.publicSelfServiceEnabled !== true) {
    return { ok: false, error: publicMsg_(lang, "Layanan mandiri publik tidak tersedia.", "Public self-service is not available.") };
  }

  var bookingId = String(payload.bookingId || "").trim();
  var confirmationCode = String(payload.confirmationCode || "").trim();
  if (!bookingId || !confirmationCode) {
    return { ok: false, error: publicMsg_(lang, "ID reservasi dan kode konfirmasi wajib diisi.", "Booking ID and confirmation code are required.") };
  }

  var booking = findBookingById_(bookingId);
  if (!booking || String(booking.confirmationCode || "").trim() !== confirmationCode) {
    // Failed attempts are throttled by checkPublicRateLimit_ and logged so
    // brute-force probing leaves an audit trail.
    try {
      var safeBookingId = String(bookingId || "").substring(0, 80);
      appendLog_("PUBLIC_SELF_SERVICE_DENIED", "Public", "Self-service lookup failed for booking " + safeBookingId, "", "failed", {
        targetType: "booking",
        targetId: safeBookingId,
        outcome: "failed"
      });
    } catch (logErr) {
      // never let logging break the response
    }
    return { ok: false, error: publicMsg_(lang, "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.", "Booking not found or confirmation code does not match.") };
  }

  return { ok: true, booking: booking, config: cfg, workflow: workflow, lang: lang };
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
  var dryRun = payload && (payload.dryRun === true || payload.dryRun === 'true');
  var idem = dryRun ? { key: '' } : idemGet_('public_cancel_booking', String(payload && payload.bookingId || ''), payload);
  if (idem.conflict) return jsonResponse_({ success: false, code: 'IDEMPOTENCY_CONFLICT', error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
  if (idem.hit) return jsonResponse_(idem.body);
  var lookup = getPublicManageableBooking_(payload);
  if (!lookup.ok) return jsonResponse_({ success: false, error: lookup.error });

  var workflow = lookup.workflow;
  var config = lookup.config;
  var lang = lookup.lang || getPublicLang_(payload);
  if (workflow.publicCancelEnabled !== true) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Pembatalan publik tidak diaktifkan.", "Public cancellation is not enabled.") });
  }

  var targetId = String(lookup.booking.id || "").trim();
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;
    var current = rowToBooking_(data[i]);
    // Re-verify confirmation code against current row.
    if (String(current.confirmationCode || "").trim() !== String(payload.confirmationCode || "").trim()) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.", "Booking not found or confirmation code does not match.") });
    }
    if (current.status === "cancelled") {
      var out0 = { success: true, booking: sanitizePublicManagedBooking_(current), message: publicMsg_(lang, "Reservasi sudah dibatalkan.", "This booking has already been cancelled.") };
      idemPut_(idem, out0);
      return jsonResponse_(out0);
    }
    if (current.status !== "pending" && !(current.status === "approved" && workflow.allowCancelApproved !== false)) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi ini tidak dapat dibatalkan melalui layanan mandiri.", "This booking cannot be cancelled through self-service.") });
    }

    var reason = String(payload.reason || "").trim();
    if (workflow.requireCancelReason === true && !reason) {
      return jsonResponse_({ success: false, code: 'VALIDATION_ERROR', error: publicMsg_(lang, "Alasan pembatalan wajib diisi.", "A cancellation reason is required.") });
    }
    if (dryRun) {
      return jsonResponse_({ success: true, dryRun: true, valid: true, booking: sanitizePublicManagedBooking_(current), action: 'cancel', message: publicMsg_(lang, 'Dry run OK. Reservasi belum dibatalkan.', 'Dry run OK. Booking not cancelled.') });
    }
    var nextNotes = reason ? reason : (current.adminNotes || "");

    sheet.getRange(i + 1, 13).setValue("cancelled");
    if (nextNotes !== (current.adminNotes || "")) {
      sheet.getRange(i + 1, 14).setValue(nextNotes);
    }
    data[i][12] = "cancelled";
    if (nextNotes !== (current.adminNotes || "")) data[i][13] = nextNotes;

    var updated = rowToBooking_(data[i]);
    var sideEffects = { committed: true, notification: "skipped", calendar: "skipped" };
    try {
      var calendarResult = syncBookingCalendarLifecycle_(updated, config, current.status, { returnStatus: true });
      updated = calendarResult && calendarResult.booking ? calendarResult.booking : updated;
      sideEffects.calendar = calendarResult && calendarResult.status ? calendarResult.status : "failed";
    } catch (syncErr) {
      sideEffects.calendar = "failed";
      appendErrorLog_("WARN", "handlePublicCancelBooking_:sync", targetId, String(syncErr), syncErr && syncErr.stack ? syncErr.stack : "");
    }
    try {
      if (typeof sendTemplateEmail_ === "function") {
        var cancellationEmailResult = sendTemplateEmail_("cancellation", updated, config, null, { actor: "Public", returnStatus: true });
        sideEffects.notification = cancellationEmailResult && cancellationEmailResult.status ? cancellationEmailResult.status : "failed";
      } else {
        sideEffects.notification = "failed";
        appendErrorLog_("WARN", "handlePublicCancelBooking_:email", targetId, "sendTemplateEmail_ is unavailable in this deployment.", "");
      }
    } catch (emailErr) {
      sideEffects.notification = "failed";
      appendErrorLog_("WARN", "handlePublicCancelBooking_:email", targetId, String(emailErr), emailErr && emailErr.stack ? emailErr.stack : "");
    }
    appendLog_("STATUS_CHANGE", "Public", "Booking " + targetId + " cancelled by visitor self-service", targetId);
    var out = { success: true, booking: sanitizePublicManagedBooking_(updated), message: publicMsg_(lang, "Reservasi berhasil dibatalkan.", "Booking cancelled successfully."), sideEffects: sideEffects };
    var warnings = [];
    if (sideEffects.notification === "failed") warnings.push("NOTIFICATION_FAILED");
    if (sideEffects.calendar === "failed") warnings.push("CALENDAR_SYNC_FAILED");
    if (warnings.length) out.warnings = warnings;
    idemPut_(idem, out);
    return jsonResponse_(out);
  }

  return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan.", "Booking not found.") });
}

function handlePublicRescheduleBooking_(payload) {
  var idem = idemGet_('public_reschedule_booking', String(payload && payload.bookingId || ''), payload);
  if (idem.conflict) return jsonResponse_({ success: false, error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
  if (idem.hit) return jsonResponse_(idem.body);
  var lookup = getPublicManageableBooking_(payload);
  if (!lookup.ok) return jsonResponse_({ success: false, error: lookup.error });

  var workflow = lookup.workflow;
  var config = lookup.config;
  var lang = lookup.lang || getPublicLang_(payload);
  if (workflow.publicRescheduleEnabled !== true) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Perubahan jadwal publik tidak diaktifkan.", "Public rescheduling is not enabled.") });
  }

  var targetId = String(lookup.booking.id || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handlePublicUpdateBooking_ bookingId=" + targetId + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Tanggal kunjungan tidak valid.", "Invalid visit date.") });
  }
  if (!/^\d{2}:\d{2}$/.test(timeSlotStart)) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Slot waktu kunjungan tidak valid.", "Invalid visit time slot.") });
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;
    var booking = rowToBooking_(data[i]);
    if (String(booking.confirmationCode || "").trim() !== String(payload.confirmationCode || "").trim()) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.", "Booking not found or confirmation code does not match.") });
    }
    if (booking.status !== "pending" && booking.status !== "approved") {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.", "This booking cannot be rescheduled through self-service.") });
    }

    var allBookings = getAllBookings_();
    var bookingsExcludingTarget = [];
    for (var j = 0; j < allBookings.length; j++) {
      if (allBookings[j].id !== targetId) bookingsExcludingTarget.push(allBookings[j]);
    }

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "public", purpose: booking.purpose });
    var selectedSlot = null;
    for (var k = 0; k < slots.length; k++) {
      if (slots[k].start === timeSlotStart) { selectedSlot = slots[k]; break; }
    }
    if (!selectedSlot) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.", "The selected time slot is not available on that date.") });
    }
    if (!selectedSlot.isAvailable) {
      return jsonResponse_({ success: false, error: selectedSlot.reason || publicMsg_(lang, "Slot waktu yang dipilih tidak tersedia.", "The selected time slot is not available.") });
    }

    var visitorCount = Number(booking.visitorCount) || 1;
    var policies = normalizeOperationPolicies_(config.operationPolicies);
    var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
    var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
    var eventDayForCap = specialEventDaysEnabled ? findSpecialEventDay_(visitDate, config.specialEventDays) : null;
    var publishedEventForCap = eventDayForCap && eventDayForCap.isPublished !== false ? eventDayForCap : null;
    var eventCoverageForCap = publishedEventForCap && publishedEventForCap.coverage === "time_window" ? "time_window" : "full_day";
    var isEventPurposeForCap = !!publishedEventForCap && String(booking.purpose || "") === String(publishedEventForCap.purposeId || "");
    var usesEventOverridesForCap = !!publishedEventForCap && (eventCoverageForCap === "full_day" ? true : isEventPurposeForCap);
    var maxPerSlot = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsPerSlot) ? publishedEventForCap.maxVisitorsPerSlot : config.maxVisitorsPerSlot) || 10;
    var maxPerDay = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsTotal) ? publishedEventForCap.maxVisitorsTotal : config.maxVisitorsPerDay) || 25;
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
    var sideEffects = { committed: true, notification: "skipped", calendar: "skipped" };
    if (!skipNotification) {
      try {
        Logger.log("[DIAG] handlePublicUpdateBooking_ SENDING scheduleChange bookingId=" + targetId);
        var scheduleEmailResult = sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config, "Public", { returnStatus: true });
        sideEffects.notification = scheduleEmailResult && scheduleEmailResult.status ? scheduleEmailResult.status : "failed";
      } catch (emailErr) {
        sideEffects.notification = "failed";
        appendErrorLog_("WARN", "handlePublicRescheduleBooking_:email", targetId, String(emailErr), emailErr && emailErr.stack ? emailErr.stack : "");
      }
    } else {
      logLifecycleEmail_("scheduleChange", updated, "skipped", "Public", "Dilewati oleh pengunjung (skip notification)");
    }
    try {
      var calendarResult = syncBookingCalendarLifecycle_(updated, config, booking.status, { returnStatus: true });
      updated = calendarResult && calendarResult.booking ? calendarResult.booking : updated;
      sideEffects.calendar = calendarResult && calendarResult.status ? calendarResult.status : "failed";
    } catch (calendarErr) {
      sideEffects.calendar = "failed";
      appendErrorLog_("WARN", "handlePublicRescheduleBooking_:calendar", targetId, String(calendarErr), calendarErr && calendarErr.stack ? calendarErr.stack : "");
    }
    appendLog_("SCHEDULE_CHANGE", "Public", "Booking " + targetId + " rescheduled by visitor self-service from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId);
    var out = { success: true, booking: sanitizePublicManagedBooking_(updated), message: publicMsg_(lang, "Jadwal reservasi berhasil diperbarui.", "Booking schedule updated successfully."), sideEffects: sideEffects };
    var warnings = [];
    if (sideEffects.notification === "failed") warnings.push("NOTIFICATION_FAILED");
    if (sideEffects.calendar === "failed") warnings.push("CALENDAR_SYNC_FAILED");
    if (warnings.length) out.warnings = warnings;
    idemPut_(idem, out);
    return jsonResponse_(out);
  }

  return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan.", "Booking not found.") });
}
