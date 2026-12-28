# Environment Variables dan Secrets

Referensi ini memisahkan variable build browser, variable runtime Pages, variable/secret Worker, Apps Script Script Properties, dan kredensial GitHub Actions.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Variable build browser](#variable-build-browser)
- [Runtime Cloudflare Pages](#runtime-cloudflare-pages)
- [Variable Cloudflare Worker](#variable-cloudflare-worker)
- [Secret Cloudflare Worker](#secret-cloudflare-worker)
- [Apps Script Script Properties](#apps-script-script-properties)
- [Membuat Cloudflare deployment token](#membuat-cloudflare-deployment-token)
- [Secret dan variable GitHub Actions](#secret-dan-variable-github-actions)
- [Pengembangan lokal (Express + mode GAS/Spreadsheet opsional)](#pengembangan-lokal-express--mode-gasspreadsheet-opsional)
- [Variable lokal MCP stdio](#variable-lokal-mcp-stdio)
- [Aturan penanganan secret](#aturan-penanganan-secret)

</details>

## Variable build browser

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Variable berawalan `VITE_` dimasukkan ke bundle frontend. Semua pengunjung dapat membacanya, jadi jangan pernah mengisinya dengan secret.

| Variable | Wajib | Lokasi konfigurasi | Sumber / fungsi |
|---|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Login admin | Pages build env / GitHub Actions | Google Cloud Console -> OAuth 2.0 Client ID (Web application). Client ID publik. |
| `VITE_WEBHOOK_URL` | Disarankan sebagai seed koneksi | Pages build env / GitHub Actions | Apps Script Deploy -> Manage deployments -> URL Web App berakhiran `/exec`. Mengisi konfigurasi koneksi frontend, bukan secret autentikasi Worker. |
| `VITE_POSTHOG_KEY` | Opsional | Pages build environment | Public project key PostHog. |
| `VITE_POSTHOG_HOST` | Opsional | Pages build environment | Host PostHog. |
| `VITE_SENTRY_DSN` | Opsional | Pages build environment | Public DSN Sentry. |

## Runtime Cloudflare Pages

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

| Variable | Wajib | Lokasi konfigurasi | Sumber / fungsi |
|---|---|---|---|
| `RANS_BOOKING_GATEWAY_ORIGIN` | Ya untuk Pages proxy | Cloudflare Pages -> Settings -> Variables and Secrets | Origin Worker yang sudah deploy, misalnya `https://<worker-host>`. Jangan tambahkan `/api` atau `/mcp`. |

Pages Functions `functions/api/[[path]].ts` dan `functions/mcp.ts` mem-proxy request ke origin Worker ini. Service binding Cloudflare bernama `BOOKING_MCP` juga didukung jika sengaja dikonfigurasi, tetapi setup standar repository memakai variable origin.

## Variable Cloudflare Worker

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Nilai non-secret diatur pada bagian `vars` di `workers/booking-mcp/wrangler.jsonc`, atau melalui konfigurasi environment Wrangler.

| Variable | Wajib | Sumber / fungsi |
|---|---|---|
| `RANS_BOOKING_WEBHOOK_URL` | Ya untuk produksi Sheets | URL Web App Apps Script milik Anda yang berakhiran `/exec`. |
| `RANS_BOOKING_API_BASE` | Hanya fallback | Origin backend REST jika webhook mode tidak dikonfigurasi. Jangan gunakan origin Pages statis sebagai database booking produksi. |
| `RANS_BOOKING_ALLOWED_ORIGINS` | Opsional | Daftar origin browser dipisahkan koma untuk CORS Worker. |

## Secret Cloudflare Worker

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Atur dengan `npx wrangler secret put NAMA` dari `workers/booking-mcp`. Wrangler akan meminta nilainya. Jangan menaruh nilai di source file.

| Secret | Wajib | Sumber nilai |
|---|---|---|
| `RANS_BOOKING_WEBHOOK_SECRET` | Ya untuk produksi | Generate secret random high-entropy. Set nilai yang sama persis di Apps Script Script Properties. |
| `MCP_CONFIRMATION_SECRET` | Ya untuk konfirmasi MCP produksi | Generate secret random high-entropy yang berbeda. Pertahankan stabil antar deployment Worker. |

Contoh generate:

~~~bash
openssl rand -hex 32
~~~

Generate dua nilai terpisah. Jangan gunakan ulang secret yang sama untuk kedua fungsi.

## Apps Script Script Properties

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Atur di Apps Script -> Project Settings -> Script properties.

| Property | Wajib | Nilai |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | Google Sign-In admin | OAuth Web Client ID yang sama dengan `VITE_GOOGLE_CLIENT_ID`. |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Administrator pertama | Email akun Google yang diprovision sebagai Super Admin awal. |
| `RANS_BOOKING_WEBHOOK_SECRET` | Autentikasi Worker-ke-GAS | Nilai yang sama persis dengan Worker secret `RANS_BOOKING_WEBHOOK_SECRET`. |
| `LEGACY_KEY_AUTH_ENABLED` | Baseline keamanan | Biarkan `false` atau tidak disetel. |

## Membuat Cloudflare deployment token

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

1. Cloudflare Dashboard -> **My Profile -> API Tokens -> Create Token -> Create Custom Token**.
2. Berikan permission akun **Cloudflare Workers Scripts: Edit**, **Cloudflare Pages: Edit**, dan **Account Settings: Read**.
3. Batasi token pada akun Cloudflare yang digunakan deployment ini.
4. Salin token sekali dan simpan di password manager. GitHub Actions menyimpannya sebagai `CLOUDFLARE_API_TOKEN`; jangan letakkan di `.env`, `wrangler.jsonc`, atau variable `VITE_*`.
5. Salin Account ID dari dashboard Cloudflare dan simpan sebagai `CLOUDFLARE_ACCOUNT_ID`.

Di GitHub, buat environment `production` melalui **Settings -> Environments** dan tambahkan kredensial pada environment tersebut. Tambahkan konfigurasi build publik seperti `VITE_GOOGLE_CLIENT_ID` dan `VITE_WEBHOOK_URL` sebagai environment variable atau secret yang dipakai workflow Pages.

## Secret dan variable GitHub Actions

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Workflow produksi menggunakan GitHub `production` environment.

| Nama | Jenis | Digunakan oleh | Sumber |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | Workflow deploy Pages dan Worker | Cloudflare API token dengan izin deployment yang diperlukan pada akun target. |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | Workflow deploy Pages dan Worker | Dashboard akun Cloudflare. |
| `VITE_GOOGLE_CLIENT_ID` | Secret atau variable | Build Pages | OAuth Client ID publik. |
| `VITE_WEBHOOK_URL` | Secret atau variable | Build Pages | URL Apps Script `/exec`. |
| `VITE_POSTHOG_KEY` | Secret atau variable | Build Pages | Public project key PostHog, opsional. |
| `VITE_SENTRY_DSN` | Secret atau variable | Build Pages | Public DSN Sentry, opsional. |
| `VITE_POSTHOG_HOST` | Variable | Build Pages | Host PostHog, opsional. |

Workflow Worker deploy dari `main` ketika path Worker berubah. Workflow Pages dipicu manual. CI validation tidak melakukan deployment produksi.

## Pengembangan lokal (Express + mode GAS/Spreadsheet opsional)

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Express lokal (`npm run dev`, `server.ts`) memuat `.env` via dotenv.

| Variable | Fungsi |
|---|---|
| `RANS_BOOKING_WEBHOOK_URL` | Jika disetel, `/api/health` lokal melaporkan `mode:"webhook"` dan config/bookings publik + login/data admin diproxy ke Apps Script/Spreadsheet melalui bridge server. |
| `RANS_BOOKING_WEBHOOK_SECRET` | Secret bersama untuk panggilan server lokal -> GAS. Harus sama dengan Script Property Apps Script `RANS_BOOKING_WEBHOOK_SECRET` bila GAS mewajibkannya. |
| `RANS_BOOKING_API_BASE` | Origin API REST lokal/self-hosted untuk adapter stdio; default `http://localhost:3000`. |

Tanpa `RANS_BOOKING_WEBHOOK_URL`, Express lokal memakai mode API in-memory.

## Variable lokal MCP stdio

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

Adapter stdio lokal `scripts/mcp-booking-server.mjs` dapat menggunakan:

| Variable | Fungsi |
|---|---|
| `RANS_BOOKING_API_BASE` | Origin API REST lokal/self-hosted; default `http://localhost:3000`. |
| `RANS_BOOKING_WEBHOOK_URL` | Upstream Apps Script `/exec` opsional untuk mode stdio lokal. |
| `RANS_BOOKING_WEBHOOK_SECRET` | Webhook secret yang cocok untuk request stdio-ke-GAS lokal. |

Adapter stdio tidak menerapkan signed preview/confirmation-token flow milik Cloudflare Worker. Gunakan remote Worker MCP untuk kontrak konfirmasi MCP produksi. Muat file root `.env` secara eksplisit saat menjalankan stdio, misalnya dengan opsi Node `--env-file=.env` jika didukung.

## Aturan penanganan secret

[**↑ Kembali ke Daftar Isi**](#daftar-isi)

- Jangan pernah menaruh secret pada variable `VITE_*`, commit Git, README, issue, screenshot, atau chat.
- `VITE_GOOGLE_CLIENT_ID` bersifat publik; flow browser tidak memakai Google OAuth client secret.
- URL webhook Apps Script adalah alamat endpoint, bukan pengganti webhook secret.
- Samakan `RANS_BOOKING_WEBHOOK_SECRET` antara Apps Script dan Worker.
- Pisahkan dan pertahankan stabil `MCP_CONFIRMATION_SECRET`.
- Rotasi secret yang bocor di semua sistem penyimpan nilainya, lalu deploy/restart service terkait.



