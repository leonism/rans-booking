import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function setup() {
  const code = fs.readFileSync(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8');
  const context: any = {
    Utilities: {
      getUuid: () => 'request-id',
      base64Decode: (value: string) => Buffer.from(value, 'base64'),
      newBlob: (bytes: unknown, mimeType: string, name: string) => ({ bytes, mimeType, name }),
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    Logger: { log: () => {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => k === 'RANS_BOOKING_WEBHOOK_SECRET' ? 'test-secret' : '' }) },
  };
  vm.createContext(context);
  vm.runInContext(code, context);
  const user = { id: 'user-1', email: 'admin@example.com', status: 'active', roleId: 'role-1' };
  let saved: any;
  const errors: string[] = [];
  context.checkPublicRateLimit_ = () => ({ ok: true });
  context.bumpPublicRateLimit_ = () => ({ ok: true });
  context.getOrCreateAvatarFolder_ = () => ({ createFile: () => ({ getId: () => 'avatar-file', setDescription: () => {} }) });
  context.resolveAvatarUrlForResponse_ = () => 'data:image/jpeg;base64,/9j/2Q==';
  context.deleteDriveAvatarFile_ = () => {};
  context.setAuditRequestContext_ = () => {};
  context.getSessionActor_ = () => null;
  context.getSession_ = (token: string) => token === 'valid' ? { type: 'user', userId: user.id } : null;
  context.findAdminUserById_ = () => user;
  context.writeAdminUserRow_ = (value: any) => { saved = { ...value }; };
  context.getRoleById_ = () => ({ name: 'Admin', permissions: [] });
  context.appendLog_ = () => {};
  context.appendErrorLog_ = (_severity: string, _action: string, _booking: string, message: string) => errors.push(message);
  context.jsonResponse_ = (value: any) => value;
  const post = (payload: object) => context.doPost({ postData: { contents: JSON.stringify({ webhookSecret: 'test-secret', ...payload }) } });
  return { context, post, errors, saved: () => saved };
}

test('GAS avatar request saves the authenticated user and returns the stored data URL', () => {
  const { post, saved } = setup();
  const result = post({ action: 'upload_profile_avatar', token: 'valid', mimeType: 'image/jpeg', dataBase64: '/9j/2Q==' });
  assert.equal(result.success, true);
  assert.equal(result.url, 'data:image/jpeg;base64,/9j/2Q==');
  assert.equal(result.user.avatarUrl, result.url);
  assert.equal(saved().avatarUrl, 'gdrive:avatar-file');
});

test('GAS avatar upload rejects bytes that do not match the declared MIME type', () => {
  const { post } = setup();
  const result = post({ action: 'upload_profile_avatar', token: 'valid', mimeType: 'image/png', dataBase64: '/9j/2Q==' });
  assert.equal(result.success, false);
  assert.match(result.error, /tidak cocok/);
});

test('GAS avatar persistence exceptions are logged and returned as generic server errors', () => {
  const { context, post, errors } = setup();
  context.writeAdminUserRow_ = () => { throw new Error('sheet write failed'); };
  const result = post({ action: 'upload_profile_avatar', token: 'valid', mimeType: 'image/jpeg', dataBase64: '/9j/2Q==' });
  assert.equal(result.success, false);
  assert.equal(result.error, 'Terjadi kesalahan server.');
  assert.match(errors[0], /sheet write failed/);
});
