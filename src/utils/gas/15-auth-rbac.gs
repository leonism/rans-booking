/* ========================= RBAC / GOOGLE AUTH =========================== */

var BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL = "ransbookingsystem@gmail.com";

var PERMISSION_IDS_ = [
  "dashboard.view",
  "bookings.view", "bookings.create", "bookings.edit", "bookings.approve", "bookings.decline", "bookings.cancel", "bookings.complete", "bookings.reschedule", "bookings.export",
  "calendar.view", "calendar.manage",
  "emails.view", "emails.send_test",
  "config.view", "config.edit", "config.manage_integrations",
  "audit.view", "audit.export",
  "users.view", "users.create", "users.edit", "users.suspend", "users.delete", "users.assign_roles",
  "roles.view", "roles.create", "roles.edit", "roles.delete", "roles.assign_permissions",
  "system.view", "system.manage_sessions"
];

function getDefaultRoles_() {
  var all = PERMISSION_IDS_.slice();
  return [
    {
      id: "role_super_admin",
      name: "Super Admin",
      description: "Akses penuh sistem. Tidak dapat dihapus.",
      permissions: all,
      isSystem: true,
      protected: true
    },
    {
      id: "role_administrator",
      name: "Administrator",
      description: "Administrasi operasional penuh kecuali manajemen peran/sistem sensitif tertentu.",
      permissions: all.filter(function (p) {
        return (p.indexOf("roles.") !== 0 || p === "roles.view") && p !== "system.manage_sessions" && p !== "users.delete";
      }),
      isSystem: true,
      protected: false
    },
    {
      id: "role_booking_manager",
      name: "Booking Manager",
      description: "Mengelola reservasi, kalender, dan komunikasi operasional.",
      permissions: [
        "dashboard.view",
        "bookings.view", "bookings.create", "bookings.edit", "bookings.approve", "bookings.decline", "bookings.cancel", "bookings.complete", "bookings.reschedule", "bookings.export",
        "calendar.view", "calendar.manage",
        "emails.view", "emails.send_test",
        "audit.view"
      ],
      isSystem: true,
      protected: false
    },
    {
      id: "role_viewer",
      name: "Viewer",
      description: "Akses baca-saja untuk pemantauan.",
      permissions: ["dashboard.view", "bookings.view", "calendar.view", "emails.view", "config.view", "audit.view", "users.view", "roles.view", "system.view"],
      isSystem: true,
      protected: false
    }
  ];
}

function getAdminUsersSheet_() {
  return getOrCreateSheet_(ADMIN_USERS_SHEET_NAME, [
    "User ID", "Google Subject ID", "Email", "Display Name", "Username",
    "Role ID", "Account Status", "Created At", "Created By", "Updated At", "Updated By",
    "Last Login At", "Last Login IP", "Notes", "Avatar URL"
  ]);
}

function getRolesSheet_() {
  return getOrCreateSheet_(ROLES_SHEET_NAME, [
    "Role ID", "Name", "Description", "Is System", "Protected", "Created At", "Created By", "Updated At", "Updated By"
  ]);
}

function getRolePermissionsSheet_() {
  return getOrCreateSheet_(ROLE_PERMISSIONS_SHEET_NAME, [
    "Role ID", "Permission ID"
  ]);
}

function getAdminSessionsSheet_() {
  return getOrCreateSheet_(ADMIN_SESSIONS_SHEET_NAME, [
    "Token", "User ID", "Email", "Created At", "Expires At", "Revoked At", "IP Address", "User Agent"
  ]);
}

/**
 * Records a newly issued token so it can be revoked before natural expiry.
 * The cache remains the hot-path source of truth; the sheet is the registry
 * used for administrative revocation. Retries once because a missing registry
 * row causes premature logout when CacheService evicts early.
 */
function registerSession_(token, session, ttlSeconds, meta) {
  if (!token || !session) return;
  var sessionType = session.type === "user" ? "user" : "legacy";
  meta = meta || {};
  var now = new Date();
  var expiresAt = new Date(now.getTime() + Math.max(60, Number(ttlSeconds) || 0) * 1000);
  var row = [
    token,
    sessionType === "user" ? (session.userId || "") : "__legacy__",
    sessionType === "user" ? (session.email || "") : (session.role === "viewer" ? "viewer" : "owner"),
    now.toISOString(),
    expiresAt.toISOString(),
    "",
    meta.ipAddress || "",
    meta.userAgent || ""
  ];

  var lastErr = null;
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      getAdminSessionsSheet_().appendRow(row);
      return;
    } catch (e) {
      lastErr = e;
      Utilities.sleep(200 * (attempt + 1));
    }
  }
  Logger.log("registerSession_ warning: " + String(lastErr));
  try {
    appendErrorLog_("WARN", "registerSession_", String(token).slice(0, 8) + "…", String(lastErr), lastErr && lastErr.stack ? lastErr.stack : "");
  } catch (e2) {
    Logger.log("registerSession_ error-log warning: " + String(e2));
  }
}

function markSessionRevoked_(token) {
  try {
    if (!token) return;
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var now = new Date().toISOString();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || "") !== String(token)) continue;
      if (!data[i][5]) sheet.getRange(i + 1, 6).setValue(now);
      break;
    }
  } catch (e) {
    Logger.log("markSessionRevoked_ warning: " + e.toString());
  }
}

/** Removes every cached session token for a user and marks registry rows revoked. */
function revokeUserSessions_(userId, reason) {
  var target = String(userId || "").trim();
  if (!target) return 0;
  var removed = 0;
  try {
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var now = new Date().toISOString();
    var cache = CacheService.getScriptCache();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][1] || "") !== target) continue;
      var token = String(data[i][0] || "");
      if (!token) continue;
      if (!data[i][5]) {
        cache.remove(SESSION_CACHE_PREFIX + token);
        sheet.getRange(i + 1, 6).setValue(now);
        removed++;
      }
    }
  } catch (e) {
    Logger.log("revokeUserSessions_ warning: " + e.toString());
  }
  if (removed > 0) {
    appendLog_("AUTH_SESSION_REVOKED", "System", "Revoked " + removed + " session(s) for user " + target + (reason ? ": " + reason : ""), "", "success");
  }
  return removed;
}

function refreshUserSessionProfiles_(userId, profile) {
  var target = String(userId || "").trim();
  if (!target) return 0;
  var updated = 0;
  try {
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var nowMs = Date.now();
    var cache = CacheService.getScriptCache();
    var defaultTtl = typeof getSessionTtlSeconds_ === "function" ? getSessionTtlSeconds_(getSystemConfig_()) : SESSION_TTL_SECONDS;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][1] || "") !== target) continue;
      if (String(data[i][5] || "").trim()) continue;
      var expiresMs = new Date(data[i][4]).getTime();
      if (!isFinite(expiresMs) || expiresMs <= nowMs) continue;
      var token = String(data[i][0] || "");
      if (!token) continue;
      var raw = cache.get(SESSION_CACHE_PREFIX + token);
      if (!raw) continue;
      try {
        var session = JSON.parse(raw);
        if (!session || session.type !== "user") continue;
        session.displayName = String(profile.displayName || "");
        session.username = String(profile.username || "");
        session.email = String(profile.email || session.email || "");
        var ttl = Math.max(60, Math.floor((expiresMs - nowMs) / 1000));
        if (!isFinite(ttl) || ttl <= 0) ttl = defaultTtl;
        var cacheTtl = Math.min(21600, ttl);
        cache.put(SESSION_CACHE_PREFIX + token, JSON.stringify(session), cacheTtl);
        updated++;
      } catch (e) {}
    }
  } catch (e) {
    Logger.log("refreshUserSessionProfiles_ warning: " + e.toString());
  }
  return updated;
}

function rehydrateUserSessionFromRegistry_(token) {
  var t = String(token || "").trim();
  if (!t) return null;

  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      var sheet = getAdminSessionsSheet_();
      var data = sheet.getDataRange().getValues();
      var nowMs = Date.now();
      var row = null;
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][0] || "") === t) { row = data[i]; break; }
      }
      if (!row) return null;

      var revokedAt = String(row[5] || "").trim();
      if (revokedAt) return null;

      var expiresMs = new Date(row[4]).getTime();
      if (!isFinite(expiresMs) || expiresMs <= nowMs) return null;

      var userId = String(row[1] || "").trim();
      var legacyRoleHint = String(row[2] || "").trim().toLowerCase();

      var session;
      if (userId === "__legacy__") {
        session = {
          type: "legacy",
          role: legacyRoleHint === "viewer" ? "viewer" : "owner",
          permissions: []
        };
      } else {
        var user = typeof findAdminUserById_ === "function" ? findAdminUserById_(userId) : null;
        if (!user) {
          // Transient sheet/cache miss: retry once before treating as invalid.
          if (attempt === 0) {
            Utilities.sleep(150);
            continue;
          }
          return null;
        }
        if (String(user.status || "active").toLowerCase() === "suspended") return null;

        var role = typeof getRoleById_ === "function" ? getRoleById_(user.roleId) : null;
        var permissions = role && Array.isArray(role.permissions) ? role.permissions : [];
        var isSuperAdmin = typeof isSuperAdminRoleId_ === "function" ? isSuperAdminRoleId_(user.roleId) : String(user.roleId || "") === "role_super_admin";
        var hasWrite = typeof hasAnyWritePermission_ === "function" ? hasAnyWritePermission_(permissions) : permissions.some(function (p) { return String(p || "").indexOf(".view") === -1; });

        session = {
          type: "user",
          userId: user.id || userId,
          googleSubjectId: user.googleSubjectId || "",
          email: user.email || legacyRoleHint,
          displayName: user.displayName || "",
          username: user.username || "",
          roleId: user.roleId || (role ? role.id : ""),
          roleName: role ? role.name : "",
          permissions: permissions,
          role: isSuperAdmin || hasWrite ? "owner" : "viewer"
        };
      }

      var remainingSeconds = Math.max(60, Math.floor((expiresMs - nowMs) / 1000));
      var cacheTtl = Math.min(21600, remainingSeconds);
      CacheService.getScriptCache().put(SESSION_CACHE_PREFIX + t, JSON.stringify(session), cacheTtl);
      return session;
    } catch (e) {
      Logger.log("rehydrateUserSessionFromRegistry_ warning (attempt " + (attempt + 1) + "): " + e.toString());
      if (attempt === 0) {
        Utilities.sleep(150);
        continue;
      }
      return null;
    }
  }
  return null;
}

function pruneExpiredSessionRows_() {
  try {
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var now = Date.now();
    var cutoff = now - 7 * 24 * 60 * 60 * 1000;
    for (var i = data.length - 1; i >= 1; i--) {
      var expires = new Date(data[i][4]).getTime();
      var revoked = String(data[i][5] || "").trim();
      if ((Number.isFinite(expires) && expires < cutoff) || (revoked && new Date(revoked).getTime() < cutoff)) {
        sheet.deleteRow(i + 1);
      }
    }
  } catch (e) {
    Logger.log("pruneExpiredSessionRows_ warning: " + e.toString());
  }
}

function normalizeEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeUsername_(value) {
  return String(value || "").trim();
}

function validateUsername_(username) {
  var value = normalizeUsername_(username);
  if (!value) return "Username wajib diisi.";
  if (value.length < 3 || value.length > 32) return "Username harus 3-32 karakter.";
  if (!/^[A-Za-z0-9._-]+$/.test(value)) return "Username hanya boleh berisi huruf, angka, titik (.), underscore (_), atau strip (-), tanpa spasi.";
  return "";
}

function isUsernameTaken_(username, excludeUserId) {
  var target = normalizeUsername_(username).toLowerCase();
  if (!target) return false;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (excludeUserId && String(users[i].id || "") === String(excludeUserId)) continue;
    if (normalizeUsername_(users[i].username).toLowerCase() === target) return true;
  }
  return false;
}

function getScriptProperty_(key) {
  try {
    return String(PropertiesService.getScriptProperties().getProperty(key) || "").trim();
  } catch (e) {
    return "";
  }
}

function getGoogleOAuthClientId_() {
  return getScriptProperty_(GOOGLE_OAUTH_CLIENT_ID_PROPERTY);
}

function getBootstrapSuperAdminEmail_() {
  return normalizeEmail_(getScriptProperty_(BOOTSTRAP_SUPERADMIN_EMAIL_PROPERTY) || BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL);
}

function isLegacyKeyAuthEnabled_() {
  var raw = getScriptProperty_(LEGACY_KEY_AUTH_ENABLED_PROPERTY).toLowerCase();
  if (!raw) return true; // safe default during migration; disable explicitly after Google auth is configured
  return raw === "true" || raw === "1" || raw === "yes";
}

function ensureDefaultRoles_() {
  var rolesSheet = getRolesSheet_();
  var permsSheet = getRolePermissionsSheet_();
  var roleData = rolesSheet.getDataRange().getValues();
  var existingRoleIds = {};
  for (var i = 1; i < roleData.length; i++) {
    var rid = String(roleData[i][0] || "").trim();
    if (rid) existingRoleIds[rid] = i + 1;
  }
  var permData = permsSheet.getDataRange().getValues();
  var existingPerms = {};
  for (var p = 1; p < permData.length; p++) {
    var prid = String(permData[p][0] || "").trim();
    var pid = String(permData[p][1] || "").trim();
    if (!prid || !pid) continue;
    existingPerms[prid + "::" + pid] = true;
  }

  var defaults = getDefaultRoles_();
  var now = new Date().toISOString();
  var wrote = false;
  for (var d = 0; d < defaults.length; d++) {
    var role = defaults[d];
    if (!existingRoleIds[role.id]) {
      rolesSheet.appendRow([
        role.id, role.name, role.description || "", role.isSystem ? true : false, role.protected ? true : false,
        now, "system", now, "system"
      ]);
      wrote = true;
    }
    for (var k = 0; k < role.permissions.length; k++) {
      var key = role.id + "::" + role.permissions[k];
      if (!existingPerms[key]) {
        permsSheet.appendRow([role.id, role.permissions[k]]);
        existingPerms[key] = true;
        wrote = true;
      }
    }
  }
  if (wrote) clearRbacCache_();
}

var RBAC_ROLES_CACHE_KEY_ = "rbac_roles_v1";
var RBAC_USERS_CACHE_KEY_ = "rbac_users_v1";
var RBAC_CACHE_TTL_SEC_ = 120;

function clearRbacCache_() {
  try {
    CacheService.getScriptCache().removeAll([RBAC_ROLES_CACHE_KEY_, RBAC_USERS_CACHE_KEY_]);
  } catch (e) {}
}

function readRoles_() {
  try {
    var cached = CacheService.getScriptCache().get(RBAC_ROLES_CACHE_KEY_);
    if (cached) {
      var cachedRoles = JSON.parse(cached);
      // Invalidate stale cache when code-defined default system roles gained permissions.
      var defaults = getDefaultRoles_();
      var stale = false;
      for (var d = 0; d < defaults.length && !stale; d++) {
        var def = defaults[d];
        var found = null;
        for (var c = 0; c < cachedRoles.length; c++) {
          if (cachedRoles[c].id === def.id) { found = cachedRoles[c]; break; }
        }
        if (!found) { stale = true; break; }
        var have = {};
        var perms = found.permissions || [];
        for (var p = 0; p < perms.length; p++) have[perms[p]] = true;
        for (var k = 0; k < def.permissions.length; k++) {
          if (!have[def.permissions[k]]) { stale = true; break; }
        }
      }
      if (!stale) return cachedRoles;
      clearRbacCache_();
    }
  } catch (e) {}
  ensureDefaultRoles_();
  try {
    var cached2 = CacheService.getScriptCache().get(RBAC_ROLES_CACHE_KEY_);
    if (cached2) return JSON.parse(cached2);
  } catch (e) {}

  var roleData = getRolesSheet_().getDataRange().getValues();
  var permData = getRolePermissionsSheet_().getDataRange().getValues();
  var permsByRole = {};
  for (var p = 1; p < permData.length; p++) {
    var rid = String(permData[p][0] || "").trim();
    var pid = String(permData[p][1] || "").trim();
    if (!rid || !pid) continue;
    if (!permsByRole[rid]) permsByRole[rid] = [];
    if (permsByRole[rid].indexOf(pid) === -1) permsByRole[rid].push(pid);
  }
  var roles = [];
  for (var i = 1; i < roleData.length; i++) {
    var row = roleData[i];
    var id = String(row[0] || "").trim();
    if (!id) continue;
    roles.push({
      id: id,
      name: String(row[1] || "").trim(),
      description: String(row[2] || "").trim(),
      isSystem: row[3] === true || String(row[3]).toLowerCase() === "true",
      protected: row[4] === true || String(row[4]).toLowerCase() === "true",
      createdAt: toIsoString_(row[5]),
      createdBy: String(row[6] || ""),
      updatedAt: toIsoString_(row[7]),
      updatedBy: String(row[8] || ""),
      permissions: permsByRole[id] || []
    });
  }
  try { CacheService.getScriptCache().put(RBAC_ROLES_CACHE_KEY_, JSON.stringify(roles), RBAC_CACHE_TTL_SEC_); } catch (e) {}
  return roles;
}

function getRoleById_(roleId) {
  var roles = readRoles_();
  for (var i = 0; i < roles.length; i++) {
    if (roles[i].id === roleId) return roles[i];
  }
  return null;
}

function getAdminUsers_() {
  try {
    var cached = CacheService.getScriptCache().get(RBAC_USERS_CACHE_KEY_);
    if (cached) return JSON.parse(cached);
  } catch (e) {}
  getAdminUsersSheet_();
  ensureDefaultRoles_();

  var data = getAdminUsersSheet_().getDataRange().getValues();
  var users = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var id = String(row[0] || "").trim();
    if (!id) continue;
    users.push({
      id: id,
      googleSubjectId: String(row[1] || "").trim(),
      email: normalizeEmail_(row[2]),
      displayName: String(row[3] || "").trim(),
      username: String(row[4] || "").trim(),
      roleId: String(row[5] || "").trim(),
      status: String(row[6] || "").trim().toLowerCase() === "suspended" ? "suspended" : "active",
      createdAt: toIsoString_(row[7]),
      createdBy: String(row[8] || ""),
      updatedAt: toIsoString_(row[9]),
      updatedBy: String(row[10] || ""),
      lastLoginAt: toIsoString_(row[11]),
      lastLoginIp: String(row[12] || "").trim(),
      notes: String(row[13] || "").trim(),
      avatarUrl: String(row[14] || "").trim()
    });
  }
  try { CacheService.getScriptCache().put(RBAC_USERS_CACHE_KEY_, JSON.stringify(users), RBAC_CACHE_TTL_SEC_); } catch (e) {}
  return users;
}

function findAdminUserByEmail_(email) {
  var target = normalizeEmail_(email);
  if (!target) return null;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (normalizeEmail_(users[i].email) === target) return users[i];
  }
  return null;
}

function findAdminUserBySubject_(sub) {
  var target = String(sub || "").trim();
  if (!target) return null;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (String(users[i].googleSubjectId || "").trim() === target) return users[i];
  }
  return null;
}

function findAdminUserById_(userId) {
  var target = String(userId || "").trim();
  if (!target) return null;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === target) return users[i];
  }
  return null;
}

function writeAdminUserRow_(user) {
  var sheet = getAdminUsersSheet_();
  var data = sheet.getDataRange().getValues();
  var rowValues = [
    user.id || "",
    user.googleSubjectId || "",
    normalizeEmail_(user.email),
    user.displayName || "",
    user.username || "",
    user.roleId || "",
    user.status === "suspended" ? "suspended" : "active",
    user.createdAt || new Date().toISOString(),
    user.createdBy || "",
    user.updatedAt || new Date().toISOString(),
    user.updatedBy || "",
    user.lastLoginAt || "",
    user.lastLoginIp || "",
    user.notes || "",
    user.avatarUrl || ""
  ];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0] || "").trim() === String(user.id)) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      clearRbacCache_();
      return user;
    }
  }
  sheet.appendRow(rowValues);
  clearRbacCache_();
  return user;
}

function ensureBootstrapSuperAdmin_() {
  ensureDefaultRoles_();
  var bootstrapEmail = getBootstrapSuperAdminEmail_();
  if (!bootstrapEmail) return null;

  var existing = findAdminUserByEmail_(bootstrapEmail);
  var now = new Date().toISOString();
  if (existing) {
    // Never silently downgrade an existing Super Admin; ensure active/protected owner exists.
    var changed = false;
    if (existing.roleId !== "role_super_admin") {
      existing.roleId = "role_super_admin";
      changed = true;
    }
    if (existing.status !== "active") {
      existing.status = "active";
      changed = true;
    }
    if (!existing.displayName) { existing.displayName = "Super Admin"; changed = true; }
    if (changed) {
      existing.updatedAt = now;
      existing.updatedBy = "system:bootstrap";
      writeAdminUserRow_(existing);
      appendLog_("SUPERADMIN_BOOTSTRAP_ENSURED", "System", "Bootstrap Super Admin ensured for " + bootstrapEmail, "", "success");
    }
    return existing;
  }

  var user = {
    id: "usr-" + Utilities.getUuid(),
    googleSubjectId: "",
    email: bootstrapEmail,
    displayName: "Optikal Bahari Super Admin",
    username: "optikalbahari",
    roleId: "role_super_admin",
    status: "active",
    createdAt: now,
    createdBy: "system:bootstrap",
    updatedAt: now,
    updatedBy: "system:bootstrap",
    lastLoginAt: "",
    lastLoginIp: "",
    notes: "Initial bootstrap Super Admin"
  };
  writeAdminUserRow_(user);
  appendLog_("SUPERADMIN_BOOTSTRAP_CREATED", "System", "Bootstrap Super Admin provisioned for " + bootstrapEmail, "", "success");
  return user;
}

function verifyGoogleIdToken_(credential) {
  var idToken = String(credential || "").trim();
  if (!idToken) throw new Error("Google credential is required.");

  var response = UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken), {
    muteHttpExceptions: true
  });
  var code = response.getResponseCode();
  var text = response.getContentText() || "";
  var payload;
  try { payload = JSON.parse(text); } catch (e) { payload = null; }
  if (code < 200 || code >= 300 || !payload || payload.error_description || payload.error) {
    throw new Error("Invalid Google token.");
  }

  var aud = String(payload.aud || "").trim();
  var iss = String(payload.iss || "").trim();
  var exp = Number(payload.exp || 0);
  var email = normalizeEmail_(payload.email);
  var emailVerified = String(payload.email_verified || "").toLowerCase() === "true";
  var sub = String(payload.sub || "").trim();

  var allowedAud = getGoogleOAuthClientId_();
  if (!allowedAud) throw new Error("GOOGLE_OAUTH_CLIENT_ID is not configured.");
  if (aud !== allowedAud) throw new Error("Invalid Google token audience.");
  if (iss !== "accounts.google.com" && iss !== "https://accounts.google.com") throw new Error("Invalid Google token issuer.");
  if (!exp || exp * 1000 <= Date.now()) throw new Error("Google token expired.");
  if (!emailVerified) throw new Error("Google email is not verified.");
  if (!email) throw new Error("Google email missing.");
  if (!sub) throw new Error("Google subject missing.");

  return {
    sub: sub,
    email: email,
    emailVerified: emailVerified,
    name: String(payload.name || "").trim(),
    picture: String(payload.picture || "").trim(),
    hd: String(payload.hd || "").trim()
  };
}

function getOrCreateAvatarFolder_() {
  var rootName = "RAnS Booking";
  var childName = "avatars";
  var roots = DriveApp.getFoldersByName(rootName);
  var root = roots.hasNext() ? roots.next() : DriveApp.createFolder(rootName);
  var children = root.getFoldersByName(childName);
  return children.hasNext() ? children.next() : root.createFolder(childName);
}

function parseDriveAvatarFileId_(avatarUrl) {
  var raw = String(avatarUrl || "").trim();
  if (raw.indexOf("gdrive:") !== 0) return "";
  return raw.slice("gdrive:".length).trim();
}

function resolveAvatarUrlForResponse_(avatarUrl) {
  var raw = String(avatarUrl || "").trim();
  if (!raw) return "";
  if (raw.indexOf("data:") === 0) return raw;
  var fileId = parseDriveAvatarFileId_(raw);
  if (!fileId) return raw;
  try {
    var file = DriveApp.getFileById(fileId);
    var blob = file.getBlob();
    var mimeType = String(blob.getContentType() || "image/jpeg");
    var bytes = blob.getBytes();
    return "data:" + mimeType + ";base64," + Utilities.base64Encode(bytes);
  } catch (e) {
    return "";
  }
}

function deleteDriveAvatarFile_(avatarUrl) {
  var fileId = parseDriveAvatarFileId_(avatarUrl);
  if (!fileId) return;
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (e) {
    // best effort; stale file is harmless
  }
}

function handleUploadProfileAvatar_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type !== "user") return forbidden_("Sesi ini tidak dapat mengunggah avatar.");
  var user = findAdminUserById_(session.userId);
  if (!user || user.status !== "active") return authRequired_("Sesi tidak valid atau akun dinonaktifkan.");

  var mimeType = String(payload.mimeType || "").trim().toLowerCase();
  var dataBase64 = String(payload.dataBase64 || "").trim();
  var allowed = { "image/png": ".png", "image/jpeg": ".jpg", "image/jpg": ".jpg", "image/webp": ".webp" };
  if (!allowed[mimeType]) return jsonResponse_({ success: false, error: "Format avatar tidak didukung." });
  if (!dataBase64) return jsonResponse_({ success: false, error: "Data avatar kosong." });

  var bytes;
  try {
    bytes = Utilities.base64Decode(dataBase64);
  } catch (e) {
    return jsonResponse_({ success: false, error: "Data avatar tidak valid." });
  }
  if (!bytes || !bytes.length) return jsonResponse_({ success: false, error: "Data avatar kosong." });
  if (bytes.length > 1.5 * 1024 * 1024) return jsonResponse_({ success: false, error: "Ukuran avatar maksimal 1,5 MB." });

  var ext = allowed[mimeType];
  var safeName = "avatar-" + String(user.id || "user").replace(/[^a-zA-Z0-9_-]/g, "") + "-" + Date.now() + ext;
  var previousAvatarUrl = user.avatarUrl || "";

  var folder;
  try {
    folder = getOrCreateAvatarFolder_();
  } catch (e) {
    var errMsg = e && e.message ? String(e.message) : String(e);
    return jsonResponse_({ success: false, error: "Gagal akses folder Drive avatar: " + errMsg });
  }

  var file;
  try {
    var blob = Utilities.newBlob(bytes, mimeType, safeName);
    file = folder.createFile(blob);
    file.setDescription("RAnS Booking admin avatar");
  } catch (e) {
    var saveErr = e && e.message ? String(e.message) : String(e);
    return jsonResponse_({ success: false, error: "Gagal menyimpan avatar ke Drive: " + saveErr });
  }

  user.avatarUrl = "gdrive:" + file.getId();
  user.updatedAt = new Date().toISOString();
  user.updatedBy = user.email || user.displayName || "Admin";
  try {
    writeAdminUserRow_(user);
  } catch (e) {
    deleteDriveAvatarFile_(user.avatarUrl);
    throw e;
  }
  deleteDriveAvatarFile_(previousAvatarUrl);

  var role = getRoleById_(user.roleId);
  appendLog_("USER_AVATAR_UPDATED", user.displayName || user.email || "Admin", "Updated profile avatar for " + (user.email || user.id), "", "success", {
    targetType: "user",
    targetId: user.id,
    outcome: "success"
  });
  return jsonResponse_({ success: true, url: resolveAvatarUrlForResponse_(user.avatarUrl), user: safeUserPublic_(user, role) });
}
