import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { registerAdminAuthRoutes } from '@/server/routes/adminAuthRoutes.ts';
import { registerAdminUserRoutes } from '@/server/routes/adminUserRoutes.ts';
import { activityLogs, sessions, setSystemConfig } from '@/server/state.ts';
import { DEFAULT_CONFIG } from '@/src/data/mockDatabase.ts';
import { buildDefaultRoles, SUPER_ADMIN_ROLE_ID } from '@/src/data/rbac.ts';
import { adminUsers, roles } from '@/server/rbac.ts';

function makeApp() {
  const app = express();
  app.use(express.json());
  registerAdminAuthRoutes(app);
  registerAdminUserRoutes(app);
  return app;
}

function reset() {
  activityLogs.length = 0;
  sessions.clear();
  setSystemConfig({ ...DEFAULT_CONFIG } as any);
  roles.clear();
  for (const r of buildDefaultRoles()) roles.set(r.id, r);
  adminUsers.clear();
  process.env.GOOGLE_OAUTH_CLIENT_ID = 'test-client-id';
  process.env.RANS_DEV_AUTH = 'true';
}

function seedSuperAdmin() {
  const now = new Date().toISOString();
  adminUsers.set('usr-sa1', {
    id: 'usr-sa1', googleSubjectId: '', email: 'admin@example.com', displayName: 'Admin', username: 'superadmin',
    roleId: SUPER_ADMIN_ROLE_ID, status: 'active', createdAt: now, createdBy: 'test', updatedAt: now, updatedBy: 'test', lastLoginAt: '', notes: ''
  } as any);
}

function mockTokenInfo(payload: any, ok = true) {
  const orig = globalThis.fetch;
  globalThis.fetch = async (url: any) => {
    const u = String(url);
    if (u.includes('oauth2.googleapis.com/tokeninfo')) {
      return new Response(JSON.stringify(payload), { status: ok ? 200 : 400, headers: { 'content-type': 'application/json' } });
    }
    return orig(url);
  };
  return () => { globalThis.fetch = orig; };
}

test('google login rejects missing credential', async () => {
  reset();
  const app = makeApp();
  const res = await request(app).post('/api/admin/google-login').send({});
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'AUTH_FAILED');
});

test('google login rejects invalid token payload', async () => {
  reset();
  seedSuperAdmin();
  const app = makeApp();
  const restore = mockTokenInfo({ error: 'invalid_token' }, false);
  try {
    const res = await request(app).post('/api/admin/google-login').send({ credential: 'bad' });
    assert.equal(res.status, 401);
  } finally { restore(); }
});

test('google login rejects wrong audience / unverified / expired', async () => {
  reset();
  seedSuperAdmin();
  const app = makeApp();
  const base = {
    aud: 'wrong', iss: 'https://accounts.google.com', exp: Math.floor(Date.now()/1000)+3600,
    email: 'admin@example.com', email_verified: 'true', sub: 'sub1', name: 'Admin'
  };
  for (const payload of [
    { ...base, aud: 'wrong' },
    { ...base, aud: 'test-client-id', email_verified: 'false' },
    { ...base, aud: 'test-client-id', exp: Math.floor(Date.now()/1000)-10 },
    { ...base, aud: 'test-client-id', iss: 'https://evil.example' },
  ]) {
    const restore = mockTokenInfo(payload, true);
    try {
      const res = await request(app).post('/api/admin/google-login').send({ credential: 'tok' });
      assert.equal(res.status, 401, JSON.stringify(payload));
    } finally { restore(); }
  }
});

test('google login succeeds for provisioned active admin and creates session', async () => {
  reset();
  seedSuperAdmin();
  const app = makeApp();
  const restore = mockTokenInfo({
    aud: 'test-client-id', iss: 'https://accounts.google.com', exp: Math.floor(Date.now()/1000)+3600,
    email: 'admin@example.com', email_verified: 'true', sub: 'google-sub-1', name: 'Admin Name'
  }, true);
  try {
    const res = await request(app).post('/api/admin/google-login').send({ credential: 'good' });
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.token, undefined);
    assert.equal(res.body.user.email, 'admin@example.com');
    assert.equal(res.body.user.roleId, SUPER_ADMIN_ROLE_ID);
    const setCookie = (res.headers['set-cookie'] as unknown as string[] | undefined)?.[0] || '';
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    assert.match(setCookie, /rans_admin_session=/i);
    const cookie = setCookie.split(';')[0];

    const me = await request(app).get('/api/admin/me').set('Cookie', cookie);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'admin@example.com');

    const csrf = await request(app).post('/api/admin/users').set('Cookie', cookie).send({
      email: 'blocked@example.com', displayName: 'Blocked', username: 'blocked-user', roleId: 'role_viewer'
    });
    assert.equal(csrf.status, 403);
    assert.equal(csrf.body.code, 'CSRF_REJECTED');
  } finally { restore(); }
});

test('google login rejects unknown or suspended user', async () => {
  reset();
  seedSuperAdmin();
  adminUsers.get('usr-sa1')!.status = 'suspended' as any;
  const app = makeApp();
  const restore = mockTokenInfo({
    aud: 'test-client-id', iss: 'https://accounts.google.com', exp: Math.floor(Date.now()/1000)+3600,
    email: 'admin@example.com', email_verified: 'true', sub: 'google-sub-1', name: 'Admin Name'
  }, true);
  try {
    const res = await request(app).post('/api/admin/google-login').send({ credential: 'good' });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, 'ACCOUNT_SUSPENDED');
  } finally { restore(); }
});

test('admin user CRUD edge cases', async () => {
  reset();
  seedSuperAdmin();
  const app = makeApp();
  // login as legacy owner for simplicity
  sessions.set('owner', { role:'owner', type:'legacy', expiresAt: Date.now()+60000 } as any);
  const auth = { Authorization: 'Bearer owner' };

  const badEmail = await request(app).post('/api/admin/users').set(auth).send({ email:'bad', displayName:'X', username:'validname', roleId:'role_viewer' });
  assert.equal(badEmail.status, 400);

  const badUsername = await request(app).post('/api/admin/users').set(auth).send({ email:'u2@example.com', displayName:'X', username:'a b', roleId:'role_viewer' });
  assert.equal(badUsername.status, 400);

  const ok = await request(app).post('/api/admin/users').set(auth).send({ email:'u2@example.com', displayName:'User 2', username:'user2', roleId:'role_viewer' });
  assert.equal(ok.status, 201);
  const id = ok.body.user.id;

  const dupEmail = await request(app).post('/api/admin/users').set(auth).send({ email:'u2@example.com', displayName:'X', username:'user3', roleId:'role_viewer' });
  assert.equal(dupEmail.status, 409);

  const dupUser = await request(app).post('/api/admin/users').set(auth).send({ email:'u3@example.com', displayName:'X', username:'user2', roleId:'role_viewer' });
  assert.equal(dupUser.status, 409);

  // self delete blocked (session bound to real super-admin user)
  sessions.set('self', { role:'owner', type:'user', userId:'usr-sa1', roleId:SUPER_ADMIN_ROLE_ID, expiresAt: Date.now()+60000, permissions:['*'], email:'admin@example.com', displayName:'Admin' } as any);
  const selfDel = await request(app).delete('/api/admin/users/usr-sa1').set({ Authorization: 'Bearer self' });
  assert.equal(selfDel.status, 409);
});



test('Google login is rate limited by the verified account identity', async () => {
  reset();
  const email = `rate-limit-${Date.now()}@example.com`;
  const now = new Date().toISOString();
  adminUsers.set('usr-rate-limit', {
    id: 'usr-rate-limit', googleSubjectId: '', email, displayName: 'Rate Limit Test',
    username: 'rate-limit-test', roleId: SUPER_ADMIN_ROLE_ID, status: 'active',
    createdAt: now, createdBy: 'test', updatedAt: now, updatedBy: 'test', lastLoginAt: '', notes: ''
  } as any);
  const app = makeApp();
  const restore = mockTokenInfo({
    aud: 'test-client-id', iss: 'https://accounts.google.com',
    exp: Math.floor(Date.now() / 1000) + 3600, email, email_verified: 'true',
    sub: 'google-rate-limit-sub', name: 'Rate Limit Test'
  }, true);
  try {
    for (let i = 0; i < 8; i++) {
      const res = await request(app).post('/api/admin/google-login').send({ credential: 'valid-token' });
      assert.equal(res.status, 200, `attempt ${i + 1}`);
    }
    const blocked = await request(app).post('/api/admin/google-login').send({ credential: 'valid-token' });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.code, 'RATE_LIMITED');
    assert.ok(Number(blocked.headers['retry-after']) > 0);
  } finally { restore(); }
});

test('legacy shared-key login remains disabled in production even with the dev flag', async () => {
  reset();
  const previousNodeEnv = process.env.NODE_ENV;
  const previousAdminKey = process.env.ADMIN_KEY;
  process.env.NODE_ENV = 'production';
  process.env.ADMIN_KEY = 'test-explicit-legacy-key';
  process.env.RANS_DEV_AUTH = 'true';
  try {
    const app = makeApp();
    const res = await request(app).post('/api/admin/login').send({ key: 'test-explicit-legacy-key' });
    assert.equal(res.status, 403);
    assert.equal(res.body.code, 'LEGACY_AUTH_DISABLED');
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
    if (previousAdminKey === undefined) delete process.env.ADMIN_KEY;
    else process.env.ADMIN_KEY = previousAdminKey;
  }
});

test('self profile update persists preferences and /api/admin/me returns them', async () => {
  reset();
  seedSuperAdmin();
  const app = makeApp();
  sessions.set('self-prefs', { role:'owner', type:'user', userId:'usr-sa1', roleId:SUPER_ADMIN_ROLE_ID, expiresAt: Date.now()+60000, permissions:['*'], email:'admin@example.com', displayName:'Admin' } as any);
  const auth = { Authorization: 'Bearer self-prefs' };

  const patched = await request(app).patch('/api/admin/users/usr-sa1').set(auth)
    .send({ preferences: { language: 'en', theme: 'dark', notifications: { emailNewBooking: false }, injected: 'nope' } });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.user.preferences.language, 'en');
  assert.equal(patched.body.user.preferences.theme, 'dark');
  assert.equal(patched.body.user.preferences.notifications.emailNewBooking, false);
  assert.equal(patched.body.user.preferences.injected, undefined);

  const me = await request(app).get('/api/admin/me').set(auth);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.preferences.language, 'en');
  assert.equal(me.body.user.preferences.theme, 'dark');
});

test('avatar upload validates image content and returns the stored data URL', async () => {
  reset();
  seedSuperAdmin();
  const app = makeApp();
  sessions.set('self-avatar', { role:'owner', type:'user', userId:'usr-sa1', roleId:SUPER_ADMIN_ROLE_ID, expiresAt: Date.now()+60000, permissions:['*'], email:'admin@example.com', displayName:'Admin' } as any);
  const auth = { Authorization: 'Bearer self-avatar' };

  const png = Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0,0,0]).toString('base64');
  const ok = await request(app).post('/api/admin/profile/avatar').set(auth)
    .send({ fileName: 'a.png', mimeType: 'image/png', dataBase64: png });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.success, true);
  assert.match(String(ok.body.url), /^data:image\/png;base64,/);
  assert.equal(adminUsers.get('usr-sa1')?.avatarUrl, ok.body.url);

  const mismatch = await request(app).post('/api/admin/profile/avatar').set(auth)
    .send({ fileName: 'a.png', mimeType: 'image/png', dataBase64: Buffer.from('not-an-image-at-all').toString('base64') });
  assert.equal(mismatch.status, 400);

  const me = await request(app).get('/api/admin/me').set(auth);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.avatarUrl, ok.body.url);
});
