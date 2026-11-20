import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { DEFAULT_CONFIG } from '../src/data/mockDatabase';
import { renderAppsScriptSource } from '../src/utils/appsScriptRenderer';

/**
 * Regression tests for the "Gagal menulis konfigurasi ke sheet Settings:
 * Konfigurasi terlalu besar (… batas sel Google Sheets 50.000)" failure.
 *
 * A Google Sheets cell holds at most 50,000 characters. The Settings writer
 * must therefore split long values into `<KEY>__PART2…n` rows instead of
 * throwing, and join them back on read.
 */

const GAS_DIR = fileURLToPath(new URL('../src/utils/gas', import.meta.url));

function loadGasTemplateSource(): string {
  const files = readdirSync(GAS_DIR)
    .filter((name) => name.endsWith('.gs'))
    .sort();
  return files.map((name) => readFileSync(`${GAS_DIR}/${name}`, 'utf8')).join('');
}

class FakeSheet {
  rows: unknown[][] = [['Key', 'Value', 'Description', 'Last Updated']];

  getDataRange() {
    return { getValues: () => this.rows.map(row => row.slice()) };
  }

  appendRow(row: unknown[]) {
    this.rows.push(row.slice());
  }

  getRange(row: number, column: number) {
    const rows = this.rows;
    return {
      setValue(value: unknown) {
        rows[row - 1][column - 1] = value;
      }
    };
  }

  deleteRow(row: number) {
    this.rows.splice(row - 1, 1);
  }

  keyValues(): Record<string, string> {
    const map: Record<string, string> = {};
    for (const row of this.rows.slice(1)) map[String(row[0])] = String(row[1]);
    return map;
  }
}

function loadScript() {
  const source = loadGasTemplateSource();
  const rendered = renderAppsScriptSource(source, {
    sheetId: '',
    adminEmail: DEFAULT_CONFIG.contactEmail,
    defaults: DEFAULT_CONFIG
  });
  const context = vm.createContext({ console, JSON, Date, Math, String, Number, Object, Array, isFinite, isNaN, RegExp });
  vm.runInContext(rendered, context);
  return context as unknown as Record<string, (...args: never[]) => unknown>;
}

function createHarness() {
  const script = loadScript();
  const sheet = new FakeSheet();
  script.getSettingsSheet_ = (() => sheet) as never;
  const write = script.writeSettingValue_ as unknown as (
    sheet: FakeSheet,
    key: string,
    value: string,
    description: string
  ) => void;
  const read = script.readSettingValue_ as unknown as (
    map: Record<string, { value: string }>,
    key: string
  ) => string | null;
  return { script, sheet, write, read };
}

function readMap(sheet: FakeSheet) {
  const map: Record<string, { value: string }> = {};
  for (const [key, value] of Object.entries(sheet.keyValues())) map[key] = { value };
  return map;
}

test('a value longer than one Sheets cell is split instead of rejected', () => {
  const { sheet, write, read } = createHarness();
  const big = 'x'.repeat(120_000);

  write(sheet, 'SYSTEM_CONFIG', big, 'config');

  for (const row of sheet.rows.slice(1)) {
    assert.ok(String(row[1]).length <= 40_000, 'every cell stays below the 50k limit');
  }
  assert.equal(sheet.rows.length, 4, 'base row plus three parts');
  assert.equal(read(readMap(sheet), 'SYSTEM_CONFIG'), big);
});

test('leftover parts are removed when a value shrinks', () => {
  const { sheet, write, read } = createHarness();
  write(sheet, 'SYSTEM_CONFIG', 'y'.repeat(100_000), 'config');
  write(sheet, 'SYSTEM_CONFIG', 'small', 'config');

  assert.deepEqual(Object.keys(sheet.keyValues()), ['SYSTEM_CONFIG']);
  assert.equal(read(readMap(sheet), 'SYSTEM_CONFIG'), 'small');
});

test('saveSystemConfig_ stores templates in their own rows and never throws on size', () => {
  const { script, sheet } = createHarness();
  const save = script.saveSystemConfig_ as unknown as (config: unknown) => { updatedAt?: string };

  const templates = JSON.parse(JSON.stringify(DEFAULT_CONFIG.emailTemplates));
  templates.pendingRegistration.body = `<div>${'z'.repeat(80_000)}</div>`;

  const saved = save({ ...DEFAULT_CONFIG, emailTemplates: templates });

  assert.ok(saved.updatedAt, 'returns the merged config with a timestamp');

  const keys = Object.keys(sheet.keyValues());
  const main = sheet.keyValues().SYSTEM_CONFIG;
  assert.ok(!main.includes('emailTemplates'), 'main row no longer carries template bodies');
  assert.ok(main.length < 40_000);
  assert.ok(keys.includes('EMAIL_TEMPLATE_pendingRegistration'));
  assert.ok(keys.includes('EMAIL_TEMPLATE_pendingRegistration__PART2'), 'oversized template is chunked');
});
