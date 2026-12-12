import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

/**
 * Minifies HTML in-place (conservatively) and pre-compresses the static build in
 * `dist/` for servers that can serve precompressed assets (Express `compression`,
 * Nginx `gzip_static` / `brotli_static`, CDNs).
 *
 * Emits `<file>.gz`, `<file>.br`, and `<file>.zst` next to every text asset.
 * gzip and brotli come from Node's `zlib`; zstd uses Node's built-in encoder
 * when available (Node >= 22.15) and falls back to the `zstd` CLI.
 */

const DIST_DIR = path.resolve('dist');

/** Only text assets compress well; images and fonts already carry their own format. */
const COMPRESSIBLE_EXTENSIONS = new Set([
  '.css',
  '.html',
  '.js',
  '.json',
  '.map',
  '.mjs',
  '.svg',
  '.txt',
  '.webmanifest',
  '.xml'
]);

const GZIP_OPTIONS: zlib.ZlibOptions = { level: 9 };
const BROTLI_OPTIONS: zlib.BrotliOptions = {
  params: {
    [zlib.constants.BROTLI_PARAM_QUALITY]: 11
  }
};

/**
 * Conservative HTML minifier: removes HTML comments and collapses inter-tag
 * whitespace without touching text content inside elements. Safe for typical SPA
 * shells (no <pre>/textarea/contenteditable blocks in generated index.html).
 */
function minifyHtml(html: string): string {
  return html
    .replace(/<!--(?!\[if|\s*<!)[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+(\/?>)/g, '$1')
    .replace(/(<[^>]+)\s+(>)/g, '$1$2')
    .trim();
}

type ZstdCompress = (input: Buffer, options?: { params: Record<number, number> }) => Buffer;

type Encoder = (input: Buffer) => Buffer | null;

function createZstdEncoder(): Encoder {
  const zstdCompress = (zlib as typeof zlib & {
    zstdCompressSync?: ZstdCompress;
  }).zstdCompressSync;

  if (typeof zstdCompress === 'function') {
    // Built-in encoder (Node >= 22.15). Read the constant here so Node 20 never
    // touches a zstd symbol it does not have.
    const options = {
      params: { [zlib.constants.ZSTD_c_compressionLevel]: 19 }
    };
    return input => zstdCompress(input, options);
  }

  // Node 20/21: fall back to the CLI when it is installed (GitHub runners ship it).
  const probe = spawnSync('zstd', ['--version'], { stdio: 'ignore' });
  if (probe.status !== 0) {
    console.warn(
      '! zstd is unavailable (Node < 22.15 and no `zstd` binary); skipping .zst files.'
    );
    return () => null;
  }

  return input => {
    const result = spawnSync('zstd', ['-q', '-19', '-c'], {
      input,
      maxBuffer: 64 * 1024 * 1024
    });
    if (result.status !== 0 || !result.stdout) {
      console.warn(`! zstd CLI failed: ${result.stderr?.toString().trim() || 'unknown error'}`);
      return null;
    }
    return result.stdout;
  };
}

function* walk(directory: string): Generator<string> {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      yield* walk(absolute);
    } else if (entry.isFile()) {
      yield absolute;
    }
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} kB`;
}

function main(): void {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('! dist/ not found — run `npm run build` first.');
    process.exit(1);
  }

  const zstd = createZstdEncoder();
  const rows: Array<{ file: string; raw: number; gzip?: number; brotli?: number; zstd?: number }> = [];

  for (const file of walk(DIST_DIR)) {
    const extension = path.extname(file).toLowerCase();
    if (!COMPRESSIBLE_EXTENSIONS.has(extension)) continue;

    let raw = fs.readFileSync(file);
    if (extension === '.html') {
      // Only minify the SPA shell; VitePress/docs HTML is SSR-hydration sensitive.
      const rel = path.relative(DIST_DIR, file);
      if (rel === 'index.html') {
        const minified = minifyHtml(raw.toString('utf8'));
        if (Buffer.byteLength(minified, 'utf8') <= raw.byteLength) {
          raw = Buffer.from(minified, 'utf8');
          fs.writeFileSync(file, raw);
        }
      }
    }

    const gzip = zlib.gzipSync(raw, GZIP_OPTIONS);
    const brotli = zlib.brotliCompressSync(raw, BROTLI_OPTIONS);
    const zstdOut = zstd(raw);

    fs.writeFileSync(`${file}.gz`, gzip);
    fs.writeFileSync(`${file}.br`, brotli);
    if (zstdOut) fs.writeFileSync(`${file}.zst`, zstdOut);

    rows.push({
      file: path.relative(DIST_DIR, file),
      raw: raw.byteLength,
      gzip: gzip.byteLength,
      brotli: brotli.byteLength,
      zstd: zstdOut?.byteLength
    });
  }

  if (rows.length === 0) {
    console.log('No compressible assets found in dist/.');
    return;
  }

  const totals = rows.reduce(
    (acc, row) => ({
      raw: acc.raw + row.raw,
      gzip: acc.gzip + (row.gzip ?? 0),
      brotli: acc.brotli + (row.brotli ?? 0),
      zstd: acc.zstd + (row.zstd ?? 0)
    }),
    { raw: 0, gzip: 0, brotli: 0, zstd: 0 }
  );

  console.log('\nPrecompressed dist/ assets:');
  for (const row of rows) {
    const parts = [`gzip ${formatBytes(row.gzip ?? 0)}`, `br ${formatBytes(row.brotli ?? 0)}`];
    if (row.zstd) parts.push(`zst ${formatBytes(row.zstd)}`);
    console.log(`  ${row.file}  ${formatBytes(row.raw)} → ${parts.join(' · ')}`);
  }

  const reduction = totals.raw > 0 ? Math.round((1 - totals.brotli / totals.raw) * 100) : 0;
  console.log(
    `\n✓ ${rows.length} files · raw ${formatBytes(totals.raw)} · gzip ${formatBytes(
      totals.gzip
    )} · br ${formatBytes(totals.brotli)} (${reduction}% smaller)${
      totals.zstd ? ` · zst ${formatBytes(totals.zstd)}` : ''
    }\n`
  );
}

main();
