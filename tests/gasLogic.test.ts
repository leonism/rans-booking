import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';

function loadGas() {
  const code = fs.readFileSync(new URL('../google-apps-script/Code.gs', import.meta.url), 'utf8');
  const sheets = new Map<string, any[][]>();
  const props: Record<string,string> = {};
  const cacheStore = new Map<string,string>();
  const makeSheet = (name: string) => {
    if (!sheets.has(name)) sheets.set(name, []);
    return {
      getName: () => name,
      getDataRange: () => ({ getValues: () => sheets.get(name)!.length ? sheets.get(name)! : [[]] }),
      getLastRow: () => sheets.get(name)!.length,
      getLastColumn: () => Math.max(0, ...sheets.get(name)!.map(values => values.length)),
      getRange: (row = 1, col = 1, numRows = 1, numCols = 1) => ({
        getValues: () => {
          const all = sheets.get(name)!;
          return all.slice(row - 1, row - 1 + numRows).map(values => values.slice(col - 1, col - 1 + numCols));
        },
        setValues: (values:any[][]) => {
          const all = sheets.get(name)!;
          for (let i = 0; i < values.length; i++) {
            const target = all[row - 1 + i] || [];
            for (let j = 0; j < values[i].length; j++) target[col - 1 + j] = values[i][j];
            all[row - 1 + i] = target;
          }
          return { setFontWeight: () => ({ setBackground: () => {} }), setBackground: () => {} };
        },
        setValue: (value:any) => {
          const all = sheets.get(name)!;
          const target = all[row - 1] || [];
          target[col - 1] = value;
          all[row - 1] = target;
          return { setFontWeight: () => ({ setBackground: () => {} }), setBackground: () => {} };
        },
        setFontWeight: () => ({ setBackground: () => {} }),
        setBackground: () => {}
      }),
      appendRow: (row:any[]) => { sheets.get(name)!.push(row); },
      clear: () => { sheets.set(name, []); },
      deleteRow: (index:number) => { sheets.get(name)!.splice(index - 1, 1); },
      insertSheet: (n:string) => makeSheet(n),
      setFrozenRows: () => {},
    };
  };
  const context: any = {
    console,
    JSON,
    Date,
    Math,
    String,
    Number,
    Boolean,
    Array,
    Object,
    RegExp,
    Error,
    Map,
    Set,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    Utilities: {
      getUuid: () => 'uuid-1',
      base64Encode: (s:string) => Buffer.from(s).toString('base64'),
      base64EncodeWebSafe: (v:any) => Buffer.from(v).toString('base64url'),
      base64Decode: (s:string) => Buffer.from(s,'base64'),
      newBlob: (s:string) => ({ getBytes: () => Array.from(Buffer.from(s)) }),
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
      computeDigest: (_alg:string, value:string) => Array.from(createHash('sha256').update(String(value), 'utf8').digest()),
      formatDate: (d:Date) => d.toISOString(),
      sleep: () => {},
    },
    Session: { getScriptTimeZone: () => 'Asia/Jakarta', getActiveUser: () => ({ getEmail: () => '' }) },
    LockService: { getScriptLock: () => ({ tryLock: ()=>true, releaseLock: ()=>{} }) },
    CacheService: { getScriptCache: () => ({
      get: (k:string)=>cacheStore.get(k) ?? null,
      put: (k:string,v:string)=>{cacheStore.set(k,v);},
      remove: (k:string)=>cacheStore.delete(k),
    }) },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k:string)=>props[k] ?? null,
      setProperty: (k:string,v:string)=>{props[k]=v;},
      deleteProperty: (k:string)=>{delete props[k];},
      getProperties: ()=>({ ...props }),
    }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name:string) => sheets.has(name) ? makeSheet(name) : null,
        insertSheet: (name:string) => makeSheet(name),
        getId: ()=>'sheet-id',
        getName: ()=>'RAnS'
      }),
      openById: () => null,
    },
    ContentService: { createTextOutput: (s:string) => { const out:any = { getContent: ()=>s, body:s }; out.setMimeType = ()=>out; return out; }, MimeType: { JSON:'JSON', JAVASCRIPT:'JAVASCRIPT' } },
    CalendarApp: { getDefaultCalendar: () => ({ createEvent: ()=>({ getId:()=> 'ev1' }) }), getCalendarById: ()=>null },
    MailApp: { sendEmail: () => {} },
    GmailApp: { sendEmail: () => {} },
    ScriptApp: { getProjectTriggers: ()=>[], newTrigger: ()=>({ timeBased: ()=>({ everyHours: ()=>({ create: ()=>{} }) }), forSpreadsheet: ()=>({ onOpen: ()=>({ create: ()=>{} }) }) }), deleteTrigger: ()=>{}, getService: ()=>({ getUrl: ()=> 'https://script.test/exec' }) },
    UrlFetchApp: { fetch: () => ({ getResponseCode: ()=>200, getContentText: ()=>JSON.stringify({ aud:'test-client-id', iss:'https://accounts.google.com', exp: Math.floor(Date.now()/1000)+3600, email:'admin@example.com', email_verified:'true', sub:'sub1', name:'Admin' }) }) },
    Logger: { log: ()=>{} },
    HtmlService: { createHtmlOutput: (s:string)=>({ getContent: ()=>s }) },
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(code, context, { filename: 'Code.gs' });
  return { context, sheets, props, cacheStore };
}

test('GAS pure helpers normalize and validate core values', () => {
  const { context } = loadGas();
  assert.equal(context.normalizeEmail_('  A@B.COM  '), 'a@b.com');
  assert.equal(context.normalizeUsername_('  user.name  '), 'user.name');
  const caps = context.getScriptCapabilities_();
  assert.equal(caps.googleAuth, true);
  assert.equal(caps.adminRoles, true);
  assert.equal(caps.activityLogs, true);
});

test('GAS default roles include super admin role id', () => {
  const { context } = loadGas();
  const roles = context.getDefaultRoles_();
  assert.ok(Array.isArray(roles));
  assert.ok(roles.some((r:any)=>r.id === 'role_super_admin'));
});

test('GAS public config is sanitized (no webhook/templates)', () => {
  const { context } = loadGas();
  const cfg = context.getPublicConfig_();
  assert.ok(cfg);
  assert.equal(cfg.googleSheetWebhookUrl, undefined);
  assert.equal(cfg.emailTemplates, undefined);
});

test('GAS normalizeVisitPurposes_ dedupes and falls back', () => {
  const { context } = loadGas();
  const out = context.normalizeVisitPurposes_([{ id:'donation', label:'Donasi' }, { id:'donation', label:'X' }, { label:'Baru' }]);
  assert.deepEqual(JSON.parse(JSON.stringify(out.map((p:any)=>p.id))), ['donation','donation-2','baru']);
  const fallback = context.normalizeVisitPurposes_([]);
  assert.ok(Array.isArray(fallback));
  assert.ok(fallback.length > 0);
});


test('GAS session cache keys and registry values use one-way SHA-256 token digests', () => {
  const { context } = loadGas();
  const first = context.digestSessionToken_('session-secret-one');
  const second = context.digestSessionToken_('session-secret-two');
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, second);
  assert.equal(context.getSessionCacheKey_('session-secret-one'), 'rans_admin_session_' + first);
});


test('GAS session registry migration replaces raw tokens with digests and revokes old sessions', () => {
  const { context, sheets, props } = loadGas();
  const rawToken = 'pre-migration-bearer-token';
  sheets.set('AdminSessions', [
    ['Token', 'User ID', 'Email', 'Created At', 'Expires At', 'Revoked At', 'IP Address', 'User Agent'],
    [rawToken, 'user-1', 'admin@example.com', new Date().toISOString(), new Date(Date.now() + 3600000).toISOString(), '', '', '']
  ]);

  context.getAdminSessionsSheet_();
  const migrated = sheets.get('AdminSessions')![1];
  assert.equal(migrated[0], context.digestSessionToken_(rawToken));
  assert.notEqual(migrated[0], rawToken);
  assert.ok(String(migrated[5]).length > 0);
  assert.equal(props.SESSION_TOKEN_DIGEST_MIGRATED_V1, 'true');

  const revokedAt = migrated[5];
  context.getAdminSessionsSheet_();
  assert.equal(sheets.get('AdminSessions')![1][5], revokedAt, 'migration runs only once');
});


test('GAS limiter enforces a fixed window without extending it on every request', () => {
  const { context, cacheStore } = loadGas();
  const first = context.bumpPublicRateLimit_('test-scope', 'same-client', 2, 60);
  assert.equal(first.ok, true);
  const key = 'rl:test-scope:' + context.publicRateLimitDigest_('same-client');
  const initial = JSON.parse(cacheStore.get(key)!);
  assert.equal(initial.count, 1);

  const second = context.bumpPublicRateLimit_('test-scope', 'same-client', 2, 60);
  const middle = JSON.parse(cacheStore.get(key)!);
  assert.equal(second.ok, true);
  assert.equal(middle.count, 2);
  assert.equal(middle.resetAt, initial.resetAt, 'repeated requests must not slide the reset time');

  const third = context.bumpPublicRateLimit_('test-scope', 'same-client', 2, 60);
  const final = JSON.parse(cacheStore.get(key)!);
  assert.equal(third.ok, false);
  assert.equal(final.count, 3);
  assert.equal(final.resetAt, initial.resetAt);
});

test('GAS limiter fails closed when CacheService is unavailable', () => {
  const { context } = loadGas();
  context.CacheService.getScriptCache = () => { throw new Error('cache unavailable'); };
  const result = context.bumpPublicRateLimit_('test-scope', 'same-client', 2, 60);
  assert.equal(result.ok, false);
  assert.equal(result.unavailable, true);
});

test('GAS idempotency ledger survives cache eviction and ignores transport clientId', () => {
  const { context, sheets, cacheStore } = loadGas();
  const payload = {
    action: 'create_booking',
    booking: { email: 'visitor@example.com', visitDate: '2099-01-02', visitorCount: 2 },
    idempotencyKey: 'ledger-replay-1',
    clientId: 'client-one'
  };
  const first = context.idemGet_('create_booking', 'visitor@example.com', payload);
  assert.equal(first.hit, undefined);
  context.idemPut_(first, { success: true, booking: { id: 'book-ledger-1' } });

  const ledger = sheets.get('IdempotencyLedger')!;
  assert.equal(ledger[0][0], 'Cache Key');
  assert.equal(ledger.length, 2);
  assert.equal(ledger[1][1], 'ledger-replay-1');
  assert.equal(ledger[1][2], 'create_booking');
  assert.equal(ledger[1][3], 'visitor@example.com');
  assert.equal(ledger[1][4], first.fp);
  assert.match(String(ledger[1][5]), /book-ledger-1/);
  assert.ok(Date.parse(String(ledger[1][7])) > Date.now() + 5 * 60 * 60 * 1000);

  cacheStore.clear();
  const replay = context.idemGet_('create_booking', 'visitor@example.com', { ...payload, clientId: 'client-two' });
  assert.equal(replay.hit, true);
  assert.equal(replay.body.booking.id, 'book-ledger-1');
  assert.equal(replay.conflict, undefined);
  assert.equal(cacheStore.size, 1, 'ledger hit repopulates the cache fast path');
});

test('GAS idempotency ledger rejects same key with a different payload', () => {
  const { context, cacheStore } = loadGas();
  const payload = {
    action: 'public_cancel_booking',
    bookingId: 'book-42',
    confirmationCode: 'CODE1',
    reason: 'changed plans',
    idempotencyKey: 'ledger-conflict-1'
  };
  const first = context.idemGet_('public_cancel_booking', 'book-42', payload);
  context.idemPut_(first, { success: true, booking: { id: 'book-42', status: 'cancelled' } });

  cacheStore.clear();
  const conflict = context.idemGet_('public_cancel_booking', 'book-42', { ...payload, reason: 'different reason' });
  assert.equal(conflict.conflict, true);
  assert.equal(conflict.hit, undefined);
});

test('GAS idempotency fingerprint canonicalizes key order and ignores transport fields', () => {
  const { context } = loadGas();
  const first = {
    action: 'public_reschedule_booking',
    bookingId: 'book-9',
    confirmationCode: 'CODE9',
    visitDate: '2099-01-03',
    timeSlotStart: '09:00',
    idempotencyKey: 'same-key',
    clientId: 'client-a'
  };
  const reordered = {
    clientId: 'client-b',
    idempotencyKey: 'same-key',
    timeSlotStart: '09:00',
    visitDate: '2099-01-03',
    confirmationCode: 'CODE9',
    bookingId: 'book-9',
    action: 'public_reschedule_booking'
  };
  const changed = { ...reordered, timeSlotStart: '10:00' };
  assert.equal(
    context.idemFingerprint_('public_reschedule_booking', first),
    context.idemFingerprint_('public_reschedule_booking', reordered)
  );
  assert.notEqual(
    context.idemFingerprint_('public_reschedule_booking', first),
    context.idemFingerprint_('public_reschedule_booking', changed)
  );
});

test('GAS idempotency ledger ignores expired rows and reuses them on later writes', () => {
  const { context, sheets, cacheStore } = loadGas();
  const payload = {
    action: 'create_booking',
    booking: { email: 'expired@example.com', visitDate: '2099-01-04' },
    idempotencyKey: 'ledger-expired-1'
  };
  const first = context.idemGet_('create_booking', 'expired@example.com', payload);
  context.idemPut_(first, { success: true, booking: { id: 'old-booking' } });

  const ledger = sheets.get('IdempotencyLedger')!;
  ledger[1][7] = new Date(Date.now() - 60_000).toISOString();
  cacheStore.clear();

  const expired = context.idemGet_('create_booking', 'expired@example.com', payload);
  assert.equal(expired.hit, undefined);
  context.idemPut_(expired, { success: true, booking: { id: 'new-booking' } });
  assert.equal(ledger.length, 2, 'expired row is overwritten instead of duplicated');
  assert.match(String(ledger[1][5]), /new-booking/);
  assert.ok(Date.parse(String(ledger[1][7])) > Date.now());
});

test('GAS idempotency oversized response is cache-only (no sheet row) so cache eviction loses dedupe', () => {
  const { context, sheets, cacheStore } = loadGas();
  const payload = { action: 'create_booking', booking: { email: 'big@example.com' }, idempotencyKey: 'ledger-big-1' };
  const first = context.idemGet_('create_booking', 'big@example.com', payload);
  const huge = { success: true, booking: { id: 'big-1', note: 'x'.repeat(50000) } };
  context.idemPut_(first, huge);
  const ledger = sheets.get('IdempotencyLedger')!;
  assert.equal(ledger.length, 1, 'oversized response is not written to sheet (current code returns before sheet append)');
  assert.equal(cacheStore.has(first.cacheKey), true, 'oversized response is still cached');

  cacheStore.clear();
  const miss = context.idemGet_('create_booking', 'big@example.com', payload);
  assert.equal(miss.hit, undefined, 'cache eviction loses oversized dedupe because no sheet fallback exists');
});

test('GAS ledger write failure after booking side effect: cache masks it until eviction, then retry can duplicate', () => {
  const { context, sheets, cacheStore } = loadGas();
  const payload = { action: 'create_booking', booking: { email: 'partial@example.com' }, idempotencyKey: 'ledger-partial-1' };
  const first = context.idemGet_('create_booking', 'partial@example.com', payload);

  // Simulate booking write already succeeded but ledger sheet persistence fails.
  const originalGetSheet = context.getIdempotencyLedgerSheet_;
  context.getIdempotencyLedgerSheet_ = () => { throw new Error('ledger unavailable'); };
  context.idemPut_(first, { success: true, booking: { id: 'booking-a' } });
  context.getIdempotencyLedgerSheet_ = originalGetSheet;

  const ledger = sheets.get('IdempotencyLedger')!;
  assert.equal(ledger.length, 1, 'ledger row was not written');
  const cachedHit = context.idemGet_('create_booking', 'partial@example.com', payload);
  assert.equal(cachedHit.hit, true, 'cache still dedupes while warm');

  cacheStore.clear();
  const retryAfterEviction = context.idemGet_('create_booking', 'partial@example.com', payload);
  assert.equal(retryAfterEviction.hit, undefined, 'after cache eviction, missing ledger row cannot dedupe');
});

test('GAS doPost rejects missing/invalid webhook secret before routing actions', () => {
  const { context, props } = loadGas();
  props['RANS_BOOKING_WEBHOOK_SECRET'] = 'top-secret';

  const missing = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: 'get_slots', date: '2099-01-05' }) } }).body);
  assert.equal(missing.success, false);
  assert.equal(missing.code, 'WEBHOOK_AUTH_INVALID');

  const wrong = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: 'get_slots', date: '2099-01-05', webhookSecret: 'nope' }) } }).body);
  assert.equal(wrong.success, false);
  assert.equal(wrong.code, 'WEBHOOK_AUTH_INVALID');

  // Secret configured but empty in request
  const empty = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: 'ping_test', webhookSecret: '' }) } }).body);
  assert.equal(empty.code, 'WEBHOOK_AUTH_INVALID');

  // Correct secret allows read-only action
  const ok = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: 'ping_test', webhookSecret: 'top-secret' }) } }).body);
  assert.equal(ok.success, true);
  assert.equal(ok.message.includes('Pong!'), true);

  // Authenticated config action
  const cfg = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: 'get_booking_config', webhookSecret: 'top-secret' }) } }).body);
  assert.equal(cfg.success, true);
  assert.ok(cfg.config);
  assert.equal(cfg.config.googleSheetWebhookUrl, undefined);
});

test('GAS doPost rejects when webhook secret property is not configured', () => {
  const { context } = loadGas();
  const res = JSON.parse(context.doPost({ postData: { contents: JSON.stringify({ action: 'ping_test', webhookSecret: 'anything' }) } }).body);
  assert.equal(res.success, false);
  assert.equal(res.code, 'WEBHOOK_AUTH_UNAVAILABLE');
});

test('GAS idempotency same key different payload returns conflict (sheet fallback)', () => {
  const { context, cacheStore } = loadGas();
  const a = context.idemGet_('create_booking', 'conflict@example.com', { action:'create_booking', booking:{ email:'conflict@example.com', visitorName:'A' }, idempotencyKey:'k1' });
  context.idemPut_(a, { success:true, booking:{ id:'b1' } });
  cacheStore.clear();
  const b = context.idemGet_('create_booking', 'conflict@example.com', { action:'create_booking', booking:{ email:'conflict@example.com', visitorName:'B' }, idempotencyKey:'k1' });
  assert.equal(b.conflict, true);
});


test('GAS post-commit notification and calendar helpers distinguish skipped, successful and failed outcomes', () => {
  const { context, sheets } = loadGas();
  const config = { emailNotificationVisitor: true, emailNotificationAdmin: true, emailTemplates: {} };
  const booking = { id: 'RANS-TEST-1', email: 'visitor@example.com', visitorName: 'Test Visitor', visitDate: '2099-01-05', timeSlotStart: '10:00', timeSlotEnd: '11:00', visitorCount: 1, purpose: 'donation', status: 'pending' };
  context.isVisitorEventEnabled_ = () => true;
  context.isAdminEventEnabled_ = () => true;
  context.getAdminRecipientEmails_ = () => ['admin-one@example.com', 'admin-two@example.com'];

  const skipped = context.sendTemplateEmail_('pendingRegistration', { ...booking, email: '' }, config, null, { returnStatus: true });
  assert.equal(skipped.status, 'skipped');

  context.GmailApp.sendEmail = () => { throw new Error('mail transport unavailable'); };
  const failedVisitor = context.sendTemplateEmail_('pendingRegistration', booking, config, null, { returnStatus: true });
  assert.equal(failedVisitor.status, 'failed');

  let sends = 0;
  context.GmailApp.sendEmail = () => { sends += 1; };
  const sentVisitor = context.sendTemplateEmail_('pendingRegistration', booking, config, null, { returnStatus: true });
  assert.equal(sentVisitor.status, 'ok');
  assert.equal(sends, 1);

  context.GmailApp.sendEmail = () => { throw new Error('admin mail unavailable'); };
  const failedAdmin = context.sendAdminBookingNotification_(booking, config, { returnStatus: true });
  assert.equal(failedAdmin.status, 'failed');
  assert.equal(failedAdmin.attempted, 2);
  assert.equal(failedAdmin.failed, 2);

  context.GmailApp.sendEmail = () => { sends += 1; };
  const acceptedAdmin = context.sendAdminBookingNotification_(booking, config, { returnStatus: true });
  assert.equal(acceptedAdmin.status, 'ok');
  assert.equal(acceptedAdmin.attempted, 2);
  assert.equal(acceptedAdmin.failed, 0);

  const logRows = sheets.get('ActivityLogs') || [];
  const notificationRows = logRows.slice(1).filter((row: unknown[]) => String(row[2] || '').indexOf('EMAIL_') === 0);
  assert.ok(notificationRows.some((row: unknown[]) => row[2] === 'EMAIL_PENDING_REGISTRATION'));
  assert.ok(notificationRows.some((row: unknown[]) => row[2] === 'EMAIL_ADMIN_BOOKING' && row[5] === 'failed'));
  assert.ok(notificationRows.some((row: unknown[]) => row[2] === 'EMAIL_ADMIN_BOOKING' && row[5] === 'sent'));
  for (const row of notificationRows) {
    const details = String(row[6] || '');
    assert.equal(details.includes('visitor@example.com'), false, 'visitor recipient must not appear in notification audit details');
    assert.equal(details.includes('Test Visitor'), false, 'visitor name must not appear in notification audit details');
    assert.equal(details.includes('admin-one@example.com'), false, 'admin recipient must not appear in notification audit details');
    assert.equal(details.includes('2099-01-05'), false, 'visit date must not appear in notification audit details');
    assert.equal(details.includes('mail transport unavailable'), false, 'raw provider errors must not appear in notification audit details');
    assert.equal(details.includes('admin mail unavailable'), false, 'raw admin provider errors must not appear in notification audit details');
    assert.equal(details.includes('Subjek:'), false, 'email subjects must not appear in notification audit details');
    assert.match(details, /channel=(visitor|admin)/);
  }

  const originalUpsertCalendar = context.upsertApprovedBookingCalendarEvent_;
  context.upsertApprovedBookingCalendarEvent_ = () => { throw new Error('calendar unavailable'); };
  const calendar = context.syncBookingCalendarLifecycle_({ ...booking, status: 'approved' }, config, '', { returnStatus: true });
  assert.equal(calendar.status, 'failed');
  assert.equal(calendar.booking.id, booking.id);

  context.upsertApprovedBookingCalendarEvent_ = originalUpsertCalendar;
  const disabledCalendar = context.syncBookingCalendarLifecycle_(
    { ...booking, status: 'approved' },
    { ...config, calendarSettings: { enabled: false } },
    '',
    { returnStatus: true }
  );
  assert.equal(disabledCalendar.status, 'skipped');

  const noCalendarWork = context.syncBookingCalendarLifecycle_({ ...booking, status: 'pending' }, config, '', { returnStatus: true });
  assert.equal(noCalendarWork.status, 'skipped');

  context.CalendarApp.getDefaultCalendar = () => { throw new Error('calendar lookup unavailable'); };
  const failedCleanup = context.syncBookingCalendarLifecycle_(
    { ...booking, status: 'cancelled', calendarEventId: 'existing-event' },
    config,
    'approved',
    { returnStatus: true }
  );
  assert.equal(failedCleanup.status, 'failed');
});
