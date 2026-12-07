import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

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
      getRange: () => ({ setValues: (_v:any)=>{}, setValue: (_v:any)=>{} }),
      appendRow: (row:any[]) => { sheets.get(name)!.push(row); },
      clear: () => { sheets.set(name, []); },
      deleteRow: (_i:number) => {},
      insertSheet: (n:string) => makeSheet(n),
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
      base64Decode: (s:string) => Buffer.from(s,'base64'),
      newBlob: (s:string) => ({ getBytes: () => Array.from(Buffer.from(s)) }),
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      computeDigest: (_alg:string, bytes:number[]) => bytes.slice(0,32),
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
    ContentService: { createTextOutput: (s:string) => ({ setMimeType: ()=>({}), getContent: ()=>s }), MimeType: { JSON:'JSON', JAVASCRIPT:'JAVASCRIPT' } },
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
