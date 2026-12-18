import test from 'node:test';
import assert from 'node:assert/strict';
import { readStoredSession, persistSession } from '@/src/utils/appPersistence';
import { STORAGE_KEYS } from '@/src/utils/appConstants';
import type { AdminSession } from '@/src/types/booking';

/**
 * Apps Script webhook sessions have no cookie channel, so the token is
 * persisted in localStorage with an absolute expiry. A refresh must restore
 * the session and must never extend its expiry.
 */

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  clear(): void {
    this.map.clear();
  }
}

function installStorage() {
  const local = new MemoryStorage();
  const session = new MemoryStorage();
  (globalThis as any).localStorage = local;
  (globalThis as any).sessionStorage = session;
  return { local, session };
}

function webhookSession(expiresInSeconds?: number): AdminSession {
  return {
    token: 'tok-abc',
    mode: 'webhook',
    role: 'owner',
    user: { id: 'u1', email: 'a@b.c', displayName: 'A', roleId: 'role_super_admin', roleName: 'Super Admin', permissions: [] },
    expiresInSeconds
  };
}

test('webhook session survives a reload until its absolute expiry', () => {
  installStorage();
  persistSession(webhookSession(12 * 3600));

  const restored = readStoredSession();
  assert.equal(restored?.mode, 'webhook');
  assert.equal(restored?.token, 'tok-abc');
  assert.equal(restored?.user?.id, 'u1');
  assert.ok((restored?.expiresInSeconds || 0) > 11 * 3600);
});

test('re-persisting keeps the original expiry instead of extending it', () => {
  const { local } = installStorage();
  persistSession(webhookSession(12 * 3600));
  const first = JSON.parse(local.getItem(STORAGE_KEYS.session) || '{}').expiresAt;

  const restored = readStoredSession()!;
  persistSession({ ...restored, expiresInSeconds: 12 * 3600 });
  const second = JSON.parse(local.getItem(STORAGE_KEYS.session) || '{}').expiresAt;

  assert.equal(second, first);
});

test('expired webhook session is not restored and is removed', () => {
  const { local } = installStorage();
  local.setItem(
    STORAGE_KEYS.session,
    JSON.stringify({ token: 'old', mode: 'webhook', role: 'owner', expiresAt: Date.now() - 1000 })
  );

  assert.equal(readStoredSession(), null);
  assert.equal(local.getItem(STORAGE_KEYS.session), null);
});

test('logout clears the persisted webhook session', () => {
  const { local } = installStorage();
  persistSession(webhookSession(3600));
  persistSession(null);

  assert.equal(local.getItem(STORAGE_KEYS.session), null);
  assert.equal(readStoredSession(), null);
});

test('api sessions are never written to Web Storage', () => {
  const { local, session } = installStorage();
  persistSession({ token: '', mode: 'api', role: 'owner' });

  assert.equal(local.getItem(STORAGE_KEYS.session), null);
  assert.equal(session.getItem(STORAGE_KEYS.session), null);
});

test('local demo identity stays tab-scoped', () => {
  const { local, session } = installStorage();
  persistSession({ token: 'local', mode: 'local', role: 'owner', demo: true });

  assert.equal(local.getItem(STORAGE_KEYS.session), null);
  assert.ok(session.getItem(STORAGE_KEYS.session));
  assert.equal(readStoredSession()?.mode, 'local');
});
