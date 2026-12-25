# Panduan Instalasi RAnS Booking

Panduan ini memasang instance RAnS Booking baru dari clone GitHub yang bersih. Cakupannya meliputi website booking publik, portal admin, backend Google Sheets, gateway Cloudflare, dan integrasi AI/MCP remote.

> **Penting:** buat environment terpisah. Jangan menggunakan ulang deployment Apps Script, spreadsheet, OAuth client, webhook secret, Worker, atau kredensial produksi organisasi lain. Jangan commit secret. Gunakan spreadsheet dan deployment Apps Script terpisah untuk pengujian.

<details>
<summary>Daftar Isi</summary>

- [1. Gambaran umum dan pilihan cara instalasi](#_1-gambaran-umum-dan-pilihan-cara-instalasi)
- [2. Komponen dan alur request](#_2-komponen-dan-alur-request)
- [3. Akun dan persiapan](#_3-akun-dan-persiapan)
- [4. Menyiapkan repository](#_4-menyiapkan-repository)
- [5. Membuat Google Spreadsheet dan backend Apps Script](#_5-membuat-google-spreadsheet-dan-backend-apps-script)
  - [5.1 Buat spreadsheet khusus](#_51-buat-spreadsheet-khusus)
  - [5.2 Siapkan file Apps Script](#_52-siapkan-file-apps-script)
  - [5.3 Buat project Apps Script](#_53-buat-project-apps-script)
  - [5.4 Buat webhook secret](#_54-buat-webhook-secret)
  - [5.5 Atur Script Properties di Apps Script](#_55-atur-script-properties-di-apps-script)
  - [5.6 Beri izin dan jalankan inisialisasi](#_56-beri-izin-dan-jalankan-inisialisasi)
  - [5.7 Deploy Web App](#_57-deploy-web-app)
- [6. Menyiapkan Google Sign-In (Google Cloud OAuth)](#_6-menyiapkan-google-sign-in-google-cloud-oauth)
- [7. Menyiapkan dan deploy Cloudflare Worker](#_7-menyiapkan-dan-deploy-cloudflare-worker)
  - [7.1 Siapkan Worker](#_71-siapkan-worker)
  - [7.2 Login ke Wrangler](#_72-login-ke-wrangler)
  - [7.3 Tambahkan secret Worker](#_73-tambahkan-secret-worker)
  - [7.4 Deploy dan periksa hasilnya](#_74-deploy-dan-periksa-hasilnya)
- [8. Deploy frontend dan Pages Functions](#_8-deploy-frontend-dan-pages-functions)
  - [8.1 Buat project Pages](#_81-buat-project-pages)
  - [8.2 Atur alamat gateway Pages](#_82-atur-alamat-gateway-pages)
  - [8.3 Pastikan frontend berjalan](#_83-pastikan-frontend-berjalan)
- [9. Login administrator pertama dan amankan instalasi](#_9-login-administrator-pertama-dan-amankan-instalasi)
- [10. Hubungkan AI client ke Remote MCP](#_10-hubungkan-ai-client-ke-remote-mcp)
  - [Pastikan setiap aksi mendapat persetujuan](#pastikan-setiap-aksi-mendapat-persetujuan)
- [11. Deploy lewat GitHub Actions (opsional)](#_11-deploy-lewat-github-actions-opsional)
- [12. Pengelolaan konfigurasi dan secret](#_12-pengelolaan-konfigurasi-dan-secret)
- [13. Checklist akhir](#_13-checklist-akhir)
- [Dokumentasi terkait](#dokumentasi-terkait)

</details>

## 1. Gambaran umum dan pilihan cara instalasi

Panduan ini memiliki dua tujuan. **Deployment baru:** ikuti seluruh urutan clean-clone dan buat resource Google, Cloudflare, serta koneksi AI baru. **Deployment yang sudah ada atau penggantian komponen:** gunakan hanya bagian komponen terkait, pertahankan resource dan kredensial yang ada, deploy hanya lapisan yang berubah, lalu jalankan verifikasi read-only. Jangan ulangi pembuatan akun atau otorisasi awal kecuali resource memang baru. Jangan gunakan mutasi booking produksi sebagai health check.

## 2. Komponen dan alur request

| Komponen | Tanggung jawab | Deployment |
|---|---|---|
| Frontend React + Vite | Wizard booking pengunjung dan portal admin `/buna/` | Cloudflare Pages |
| Pages Functions | Proxy same-origin `/api/*` dan proxy `/mcp` opsional | Ter-deploy bersama Pages |
| Booking gateway | REST API dan tool MCP remote, validasi, rate limit, enforcement konfirmasi | Cloudflare Worker di `workers/booking-mcp` |
| Backend utama booking | Aturan booking, penulisan Google Sheets, RBAC admin, audit, notifikasi dan kalender | Google Apps Script Web App |
| Data durable | Booking, pengaturan, user, role, sesi dan audit/idempotency | Google Spreadsheet |
| AI client | Terhubung ke endpoint MCP remote dan memanggil tool publik | ChatGPT atau client MCP lain |

Alur produksi:

~~~text
Browser pengunjung
  -> Frontend Cloudflare Pages
  -> Pages Function /api/*
  -> Cloudflare Worker REST gateway
  -> Apps Script /exec
  -> Google Sheets
  -> Gmail / Google Calendar (side effect terkonfigurasi)

AI client
  -> Cloudflare Worker /mcp (Streamable HTTP)
  -> BookingService bersama
  -> Apps Script /exec
  -> Google Sheets
~~~

Pages Functions membutuhkan variable runtime Pages `RANS_BOOKING_GATEWAY_ORIGIN`. AI client dapat terhubung langsung ke endpoint `/mcp` Worker. Worker harus memakai Apps Script sebagai upstream produksi. Server stdio lokal adalah alternatif development, bukan layanan MCP remote produksi.

## 3. Akun dan persiapan

Siapkan akun yang Anda kendalikan:

- Akses GitHub ke `leonism/rans-booking`.
- Akun Google pemilik Spreadsheet dan deployment Apps Script baru.
- Akses project Google Cloud untuk membuat OAuth 2.0 Web Client ID.
- Akun Cloudflare dengan Pages dan Workers aktif.
- Email akun Google untuk Super Admin pertama. Boleh sama dengan akun deployer.
- Node.js 22 atau lebih baru, npm, Git, dan terminal.

Tentukan hostname Pages produksi sebelum membuat OAuth, misalnya `https://<project>.pages.dev`. Tambahkan setiap origin frontend development dan production ke OAuth client.

## 4. Menyiapkan repository

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
cp .env.example .env
~~~

Jangan gunakan endpoint live atau kredensial yang sudah ada di repository sebagai backend organisasi baru.

Untuk development lokal terisolasi, kosongkan `VITE_WEBHOOK_URL` dan pastikan browser storage tidak menyimpan webhook lama pada `rans-config`. Express lokal memakai data in-memory dan bukan database produksi durable.

## 5. Membuat Google Spreadsheet dan backend Apps Script

### 5.1 Buat spreadsheet khusus

1. Buat Google Spreadsheet baru, misalnya `RAnS Booking - Production`.
2. Salin Spreadsheet ID dari URL, yaitu teks di antara `/d/` dan `/edit`.
3. Pertahankan ownership di organisasi dan batasi sharing hanya untuk operator tepercaya.

### 5.2 Siapkan file Apps Script

Dari root repository:

~~~bash
SPREADSHEET_ID="YOUR_SPREADSHEET_ID" ADMIN_EMAIL="admin@example.com" npm run build:gas
node --check < google-apps-script/Code.gs
~~~

`google-apps-script/Code.gs` adalah file hasil generate. Jangan edit manual. Source canonical ada di `src/utils/gas/*.gs`. Jangan commit Spreadsheet ID khusus organisasi atau secret.

### 5.3 Buat project Apps Script

1. Buka spreadsheet dan pilih **Extensions -> Apps Script**.
2. Ganti seluruh isi `Code.gs` di editor dengan isi `google-apps-script/Code.gs`.
3. Simpan project.
4. Di **Project Settings**, aktifkan **Show "appsscript.json" manifest file in editor**.
5. Pastikan manifest mencakup scope berikut. Pertahankan field generated lain yang valid.

~~~json
{
  "timeZone": "Asia/Jakarta",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp"
  ],
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
~~~

Web App harus dapat dijangkau Worker. Webhook secret mengautentikasi request Worker-ke-Apps-Script. Operasi administrator tetap dilindungi Google Sign-In dan RBAC backend.

### 5.4 Buat webhook secret

Generate nilai high-entropy secara lokal. Jangan kirim melalui chat, simpan di source file, dokumentasi, atau variable `VITE_*`.

~~~bash
openssl rand -hex 32
~~~

Simpan sementara di password manager yang disetujui. Nilai yang sama akan diatur pada Apps Script Script Properties dan sebagai Cloudflare Worker secret.

### 5.5 Atur Script Properties di Apps Script

Di Apps Script, buka **Project Settings -> Script properties**, lalu tambahkan:

| Property | Nilai | Sumber |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth Web Client ID | Google Cloud Console, bagian 6 |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Email Super Admin awal | Akun yang Anda kendalikan |
| `RANS_BOOKING_WEBHOOK_SECRET` | Secret high-entropy yang digenerate | Bagian 5.4 |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Biarkan autentikasi legacy key nonaktif |

Webhook secret wajib untuk aksi POST yang terautentikasi. Jika tidak ada atau berbeda dari Worker secret, request gateway akan gagal secara fail-closed.

### 5.6 Beri izin dan jalankan inisialisasi

1. Di Apps Script editor, pilih `initialSetup` lalu klik **Run**.
2. Tinjau layar izin Google dan berikan otorisasi menggunakan akun pemilik spreadsheet.
3. Jika Google menampilkan peringatan aplikasi belum diverifikasi untuk script sendiri, gunakan **Advanced** hanya setelah memverifikasi project yang Anda buat.
4. Pastikan sheet booking, settings, admin/RBAC dan audit dibuat. Idempotency ledger diinisialisasi backend saat diperlukan.
5. Periksa execution log Apps Script untuk error setup.

Otorisasi mencakup spreadsheet, Gmail, Calendar, Drive, HTTP outbound, dan scheduled trigger untuk automasi aktif. Jika scope manifest berubah, otorisasi ulang dan publish versi Web App baru.

### 5.7 Deploy Web App

1. Pilih **Deploy -> New deployment**.
2. Pilih **Web app**.
3. Atur **Execute as** menjadi **Me**.
4. Atur akses menjadi **Anyone** agar Worker dapat menjangkau endpoint.
5. Deploy dan salin URL yang berakhiran `/exec`.
6. Uji URL GET. Respons harus JSON dengan `success: true` dan config/feed publik tersanitasi.
7. Catat URL pada dokumentasi operasional internal. URL bukan pengganti webhook secret.

## 6. Menyiapkan Google Sign-In (Google Cloud OAuth)

1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan pilih atau buat project milik organisasi.
2. Atur OAuth consent screen. Pilih **Internal** hanya jika semua admin berasal dari organisasi Google Workspace yang sama. Jika tidak, atur audience external dan test-user/publishing.
3. Buka **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID**.
4. Pilih **Web application**.
5. Tambahkan **Authorized JavaScript origins**. Origin hanya berisi scheme, host dan port opsional, tanpa path atau trailing slash:
   - `http://localhost:3000`
   - `https://<your-pages-project>.pages.dev`
   - Custom production domain jika digunakan.
6. Simpan dan salin **Client ID** yang berakhiran `.apps.googleusercontent.com`.
7. Gunakan Client ID yang sama pada variable build frontend `VITE_GOOGLE_CLIENT_ID` dan Apps Script property `GOOGLE_OAUTH_CLIENT_ID`.

Flow ini memakai Client ID publik dan Google Identity Services. Google OAuth client secret tidak diperlukan di browser dan tidak boleh dimasukkan ke variable `VITE_*`.

## 7. Menyiapkan dan deploy Cloudflare Worker

### 7.1 Siapkan Worker

~~~bash
cd workers/booking-mcp
npm ci
npm run typecheck
~~~

Buka `wrangler.jsonc` dan atur `vars` non-secret untuk environment baru:

- `RANS_BOOKING_WEBHOOK_URL`: URL Web App Apps Script Anda yang berakhiran `/exec`.
- `RANS_BOOKING_API_BASE`: REST fallback opsional. Untuk produksi normal, webhook harus tetap dikonfigurasi agar Google Sheets menjadi source of truth.
- Tinjau pengaturan observability sesuai plan Cloudflare dan kebijakan retensi data.

Jangan letakkan webhook atau MCP confirmation secret di `wrangler.jsonc`.

### 7.2 Login ke Wrangler

~~~bash
npx wrangler login
npx wrangler whoami
~~~

Pilih dan verifikasi akun Cloudflare yang dimaksud.

### 7.3 Tambahkan secret Worker

Jalankan dari `workers/booking-mcp`. Wrangler akan meminta nilainya:

~~~bash
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
openssl rand -hex 32
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

Gunakan `MCP_CONFIRMATION_SECRET` high-entropy yang berbeda dan stabil. Secret ini menandatangani token konfirmasi MCP. Rotasi secret akan membatalkan preview yang masih aktif. Jangan gunakan ulang webhook secret.

Variable Worker opsional: `RANS_BOOKING_ALLOWED_ORIGINS`, daftar origin browser dipisahkan koma jika perlu membatasi CORS.

### 7.4 Deploy dan periksa hasilnya

~~~bash
npx wrangler deploy --dry-run --config wrangler.jsonc
npx wrangler deploy --config wrangler.jsonc
~~~

Gunakan URL Worker dari Wrangler, biasanya `https://<worker-name>.<account-subdomain>.workers.dev`.

Verifikasi endpoint read-only:

- `GET https://<worker-host>/api/health`: `success: true` dan `mode: "webhook"`.
- `GET https://<worker-host>/api/config`: konfigurasi publik tersanitasi.
- `GET https://<worker-host>/api/slots?date=YYYY-MM-DD`: ketersediaan slot tersanitasi.
- `GET https://<worker-host>/.well-known/mcp-server-card`: MCP server card.

Jangan membuat, membatalkan, atau mengubah booking nyata sebagai health check deployment. Gunakan spreadsheet dan deployment Apps Script staging untuk pengujian write.

## 8. Deploy frontend dan Pages Functions

### 8.1 Buat project Pages

1. Di Cloudflare Dashboard, buka **Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Pilih repository dan production branch.
3. Atur build command `npm run build` dan output directory `dist`.
4. Tambahkan build variables:
   - `VITE_GOOGLE_CLIENT_ID`: Client ID dari bagian 6.
   - `VITE_WEBHOOK_URL`: URL Apps Script `/exec` jika ingin mengisi konfigurasi koneksi frontend.
   - Variable analytics opsional.
5. Deploy Pages. Direktori `functions/` menyediakan Pages Functions untuk `/api/*` dan `/mcp`.

`VITE_WEBHOOK_URL` bukan Worker webhook secret.

### 8.2 Atur alamat gateway Pages

Di Cloudflare Dashboard, buka Pages project -> **Settings -> Variables and Secrets**. Tambahkan production runtime variable:

~~~text
RANS_BOOKING_GATEWAY_ORIGIN=https://<your-worker-host>
~~~

Gunakan hanya origin Worker, tanpa `/api`, `/mcp`, atau trailing path. Ini variable runtime Pages, bukan build variable `VITE_*`.

Pages Functions mem-proxy API browser same-origin ke Worker. Proxy Pages `/mcp` meneruskan request MCP ke Worker melalui `functions/mcp.ts`. AI client dapat langsung terhubung ke endpoint Worker.

### 8.3 Pastikan frontend berjalan

- Buka URL Pages dan pastikan wizard booking publik tampil.
- Buka `/api/health` pada origin Pages. Respons harus berasal dari Worker gateway.
- Buka `/api/config` dan `/api/public/bookings`. Pastikan JSON valid dan feed publik tidak berisi PII pengunjung.
- Buka `/buna/` dan pastikan Google Sign-In tampil.

## 9. Login administrator pertama dan amankan instalasi

1. Buka route `/buna/` yang sudah deploy.
2. Login dengan akun Google yang sama persis dengan `BOOTSTRAP_SUPERADMIN_EMAIL`.
3. Pastikan akun ter-provision sebagai Super Admin dan dapat membuka **Access & Roles**.
4. Buat minimal satu administrator tepercaya tambahan dengan prinsip least privilege dan dokumentasikan jalur pemulihan Super Admin.
5. Tinjau nama organisasi, kontak, timezone, jam operasional, kapasitas, tujuan kunjungan, approval workflow, template email dan pengaturan Calendar.
6. Pastikan akun yang benar memiliki Spreadsheet, Apps Script project, Cloudflare project dan kredensial deployment.
7. Biarkan `LEGACY_KEY_AUTH_ENABLED=false` dan aktifkan MFA/2FA pada akun Google admin.
8. Backup Spreadsheet dan dokumentasikan kepemilikan akun serta secret.

## 10. Hubungkan AI client ke Remote MCP

Endpoint remote MCP adalah `https://<worker-host>/mcp`. Untuk deployment RAnS saat ini, lihat [Integrasi AI Agent](./AI_AGENT.md). Untuk instalasi baru, gunakan hostname Worker dari bagian 7.

Worker menyediakan enam tool: `get_booking_config`, `get_available_slots`, `create_booking`, `lookup_booking`, `reschedule_booking`, dan `cancel_booking`.

Atur client MCP-capable menggunakan server **remote Streamable HTTP**. Contoh untuk client yang mendukung sintaks Claude CLI:

~~~bash
claude mcp add --transport http rans-booking https://<worker-host>/mcp
claude mcp list
~~~

Untuk ChatGPT, gunakan setup MCP/custom connector yang tersedia pada akun dan masukkan endpoint yang sama. Ketersediaan connector dan UI dapat berbeda menurut plan dan workspace.

### Pastikan setiap aksi mendapat persetujuan

- Baca config dan slot sebelum mengusulkan booking.
- Tampilkan detail pengunjung, tanggal, jam, jumlah pengunjung dan tujuan.
- Untuk create, reschedule dan cancel, panggil tool pertama kali tanpa konfirmasi. Tampilkan preview dan minta persetujuan eksplisit.
- Setelah disetujui, ulangi pemanggilan yang sama dengan argumen identik, `confirm: true`, dan `confirmationToken` dari preview.
- Untuk booking lama, wajib minta `bookingId` dan `confirmationCode` dari manusia. Perlakukan kode sebagai rahasia.
- Jangan mengekspos atau mengotomasi operasi administrator melalui MCP publik.

Token kedaluwarsa setelah lima menit. Cache token yang telah digunakan bersifat per-isolate, jadi jangan mengklaim konsumsi token one-time secara global. Durable idempotency ledger Apps Script melindungi mutasi booking terkonfirmasi dari pengulangan.

## 11. Deploy lewat GitHub Actions (opsional)

Repository menyediakan:
- `.github/workflows/validate.yml`: validasi CI, tanpa deployment produksi.
- `.github/workflows/deploy-worker.yml`: deploy Worker pada push tertentu ke `main`.
- `.github/workflows/deploy-cloudflare.yml`: deployment Pages manual.

Sebelum mengatur workflow secrets:

1. Di Cloudflare Dashboard, buka **My Profile -> API Tokens -> Create Token -> Create Custom Token**.
2. Tambahkan permission level akun **Cloudflare Workers Scripts: Edit**, **Cloudflare Pages: Edit**, dan **Account Settings: Read**. Batasi resource account pada akun yang meng-host instalasi ini.
3. Buat token dan salin sekali. Simpan di password manager. Jangan tempelkan ke file repository atau chat.
4. Temukan **Account ID** Cloudflare pada halaman ringkasan akun atau halaman overview project Pages/Workers.
5. Di GitHub, buka **Settings -> Environments** dan buat environment bernama `production` jika belum ada.
6. Buka **Environment secrets and variables**, tambahkan `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID`, lalu tambahkan `VITE_GOOGLE_CLIENT_ID` dan `VITE_WEBHOOK_URL` sebagai environment variable atau secret untuk build Pages.
7. Jika workflow menggunakan repository-level secrets, tambahkan di **Settings -> Secrets and variables -> Actions**. Untuk deployment produksi, utamakan kredensial yang dibatasi pada environment.

Cloudflare token adalah kredensial deployment, bukan Worker runtime secret. Worker runtime secret `RANS_BOOKING_WEBHOOK_SECRET` dan `MCP_CONFIRMATION_SECRET` tetap diatur melalui Wrangler pada bagian 7.

Atur GitHub `production` environment dengan:
- `CLOUDFLARE_API_TOKEN`: Cloudflare API token dengan izin deployment Workers Scripts dan Pages yang diperlukan.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `VITE_GOOGLE_CLIENT_ID`: OAuth Client ID publik untuk build frontend.
- `VITE_WEBHOOK_URL`: URL Apps Script `/exec` untuk mengisi konfigurasi frontend.

Variable build opsional termasuk `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN` dan `VITE_POSTHOG_HOST`. Worker secrets diatur langsung pada Worker melalui Wrangler, bukan pada build frontend Pages. Jangan gunakan `VITE_*` untuk secret.

Workflow Worker hanya deploy dari `main`. PR yang menargetkan `dev` tidak men-deploy Worker atau Pages.

## 12. Pengelolaan konfigurasi dan secret

| Nilai | Diatur di | Fungsi |
|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Pages build env / GitHub Actions | OAuth Client ID publik browser |
| `VITE_WEBHOOK_URL` | Pages build env / GitHub Actions | Mengisi konfigurasi koneksi frontend dengan URL Apps Script |
| `GOOGLE_OAUTH_CLIENT_ID` | Apps Script Script Properties | Memverifikasi audience Google ID token |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Apps Script Script Properties | Akun admin awal |
| `RANS_BOOKING_WEBHOOK_SECRET` | Apps Script Script Properties dan Worker secret | Autentikasi POST Worker-ke-GAS |
| `MCP_CONFIRMATION_SECRET` | Worker secret | Menandatangani token konfirmasi preview MCP |
| `RANS_BOOKING_WEBHOOK_URL` | Variable `wrangler.jsonc` Worker | URL upstream Apps Script `/exec` |
| `RANS_BOOKING_GATEWAY_ORIGIN` | Variable runtime Pages | Origin Worker untuk Pages Functions |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions secret / Wrangler login | Autentikasi deployment |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions secret | Identitas akun Cloudflare |

Jangan menaruh secret di Git, dokumentasi, bundle frontend, browser storage, atau pesan support. Rotasi secret yang bocor di semua sistem penyimpan nilainya, lalu deploy/restart service terkait.

## 13. Checklist akhir

- [ ] GET Apps Script `/exec` mengembalikan JSON tersanitasi.
- [ ] Script Properties Apps Script berisi webhook secret yang cocok, OAuth Client ID dan email Super Admin.
- [ ] `initialSetup` selesai dan scope yang diperlukan sudah diotorisasi.
- [ ] Health Worker melaporkan mode webhook.
- [ ] MCP server card Worker dapat diakses dan `tools/list` mengembalikan enam tool.
- [ ] `RANS_BOOKING_GATEWAY_ORIGIN` Pages menunjuk ke origin Worker yang benar.
- [ ] Pages `/api/health` dan `/api/config` mengembalikan JSON valid.
- [ ] Feed publik tidak berisi nama pengunjung, email, nomor telepon, confirmation code atau data admin.
- [ ] Admin dapat login dengan akun Google bootstrap.
- [ ] AI client terhubung, menampilkan daftar tool, dan menjalankan pembacaan config/slot.
- [ ] Mutasi MCP mengembalikan preview dan tidak mengubah state sebelum konfirmasi eksplisit.
- [ ] Backup Spreadsheet dan kepemilikan akun terdokumentasi.

## Dokumentasi terkait

- [Integrasi AI Agent](./AI_AGENT.md)
- [Environment variables dan secrets](./ENVIRONMENT_VARIABLES.md)
- [Arsitektur](./ARCHITECTURE.md)
- [Autentikasi dan RBAC](./AUTHENTICATION.md)
- [REST API](../integrations/REST_API.md)
- [Remote MCP Server](../integrations/MCP_SERVER.md)
- [Keamanan integrasi](../integrations/SECURITY.md)
- [Runbook operasional](../OPERATION-RUNBOOK.md)
