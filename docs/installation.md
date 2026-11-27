# Panduan Instalasi & Serah Terima — RAnS Booking

> **Dokumen ini ditulis sebagai handover DevOps → SysAdmin.**  
> Tujuannya: Anda bisa mengambil alih source code, mengganti identitas admin/bootstrap, menyiapkan Google Cloud & Apps Script, men-deploy frontend (Cloudflare Pages/Vercel), lalu melakukan sign-in pertama ke `/buna` dengan aman.

---

## Daftar Isi

- [1. Ringkasan Sistem](#1-ringkasan-sistem)
- [2. Checklist Serah Terima](#2-checklist-serah-terima)
- [3. Prasyarat Akses & Akun](#3-prasyarat-akses--akun)
- [4. Ambil Source Code & Jalankan Lokal](#4-ambil-source-code--jalankan-lokal)
- [5. Konfigurasi Environment Variables](#5-konfigurasi-environment-variables)
- [6. Ganti Bootstrap Super Admin (Contoh Nyata)](#6-ganti-bootstrap-super-admin-contoh-nyata)
- [7. Setup Google Cloud / OAuth (Google Workspace)](#7-setup-google-cloud--oauth-google-workspace)
- [8. Setup Google Spreadsheet & Apps Script Backend](#8-setup-google-spreadsheet--apps-script-backend)
- [9. Build, Test, dan Validasi](#9-build-test-dan-validasi)
- [10. Deploy Frontend](#10-deploy-frontend)
  - [10.1 Cloudflare Pages](#101-cloudflare-pages)
  - [10.2 Vercel](#102-vercel)
- [11. Sambungkan Webhook & Sign-In Pertama ke `/buna`](#11-sambungkan-webhook--sign-in-pertama-ke-buna)
- [12. Hardening Pasca Go-Live](#12-hardening-pasca-go-live)
- [13. Operasi & Pemeliharaan](#13-operasi--pemeliharaan)
- [14. Troubleshooting](#14-troubleshooting)
- [15. Referensi File Penting](#15-referensi-file-penting)

---

## 1. Ringkasan Sistem

**RAnS Booking** adalah aplikasi reservasi kunjungan Rumah Anak Surga Semarang.

| Komponen | Detail |
|---|---|
| **Frontend** | React 19 + Vite 8 + TypeScript + Tailwind v4 |
| **Public route** | `/` — wizard reservasi publik |
| **Admin route** | `/buna/` — portal admin (Google Sign-In + RBAC) |
| **Backend produksi yang direkomendasikan** | Google Apps Script Web App (`/exec`) + Google Sheets |
| **Backend lokal opsional** | Express (`server.ts`, in-memory, non-durable) |
| **Mode data runtime** | `webhook` → `api` → `local` (dipilih otomatis) |

### Mode Data

| Mode | Kapan aktif | Penyimpanan | Catatan |
|---|---|---|---|
| **Webhook** | `googleSheetWebhookUrl` terisi | Google Sheets + Apps Script | **Direkomendasikan untuk produksi** |
| **API** | Tidak ada webhook URL, tapi `/api/health` merespons | Memori Express | Hilang saat restart; untuk dev/demo |
| **Local** | Tidak ada webhook/API | `localStorage` browser | Demo saja, bukan production |

> **Aturan penting:** Jika webhook URL dikonfigurasi tapi tidak bisa dijangkau, app **tetap di mode webhook** dan menampilkan error sinkronisasi. App tidak diam-diam jatuh ke local mode.

---

## 2. Checklist Serah Terima

Gunakan checklist ini saat menerima proyek dari DevOps.

- [ ] Akses repo Git diberikan (branch `rbac` / branch produksi yang disepakati).
- [ ] Akses Google Workspace admin diberikan (atau orang yang bisa buat OAuth Client / kelola user).
- [ ] Akses Google Cloud project diberikan (atau project baru disiapkan).
- [ ] Akses Google Spreadsheet operasional diberikan.
- [ ] Akses Apps Script deployment diberikan.
- [ ] Akses hosting frontend diberikan (Cloudflare Pages / Vercel).
- [ ] Domain/URL produksi dicatat.
- [ ] Email bootstrap Super Admin diputuskan (contoh handover ini: `bookings@rumahanaksurga.com`).
- [ ] OAuth Client ID dicatat aman (bukan secret, tapi tetap dokumen internal).
- [ ] Script Properties dan env vars produksi didokumentasikan.
- [ ] Prosedur deploy baru Apps Script dipahami: **paste Code.gs + Deploy New version**.
- [ ] Prosedur rotasi/revoke akses admin dipahami.

---

## 3. Prasyarat Akses & Akun

### Mesin / Tooling

- **Node.js 22+** (disarankan; CI memakai Node 22).
- **npm**.
- **Git**.
- Browser modern untuk testing.

### Akun Google / Workspace

Karena target email adalah `bookings@rumahanaksurga.com` di lingkungan **Google Workspace** yang sama:

- Pastikan akun `bookings@rumahanaksurga.com` ada dan aktif di Google Workspace.
- Pastikan akun tersebut bisa login Google dan bisa diakses oleh personil yang berwenang.
- Pastikan Anda punya akses ke **Google Cloud Console** pada project yang sama/terkait organisasi.
- Pastikan Anda punya akses ke **Google Sheets** dan **Apps Script** yang akan dipakai produksi.

### Hosting Frontend

Siapkan salah satu:

- **Cloudflare Pages** account + project, atau
- **Vercel** account + project.

---

## 4. Ambil Source Code & Jalankan Lokal

```bash
# 1) Clone repo
git clone <REPO_URL>
cd Rans-Booking

# 2) Install dependencies
npm install

# 3) Salin env contoh
cp .env.example .env

# 4) Jalankan dev server
npm run dev
```

Akses lokal:

- Public: `http://localhost:3000/`
- Admin: `http://localhost:3000/buna/`
- Local API: `http://localhost:3000/api/*`

> `npm run dev` menjalankan `tsx server.ts` (Express + Vite middleware + HMR).

### Struktur Folder Penting (Handover)

```text
.
├── src/                          # Frontend React + logic
│   ├── components/admin/         # Dashboard admin, termasuk Akses & Peran
│   ├── utils/gas/*.gs            # SOURCE OF TRUTH Apps Script (modular)
│   └── data/                     # Default config, RBAC, email templates, slot engine
├── server/                       # Local Express API (dev/self-hosted)
├── google-apps-script/Code.gs    # OUTPUT GENERATED - jangan edit manual
├── scripts/build-apps-script.ts  # Build GAS Code.gs
├── docs/                         # Dokumentasi
├── public/_redirects             # SPA fallback untuk Cloudflare Pages/static hosting
├── .env.example                  # Template env
└── README.md                     # Ringkasan operasi/deploy
```

---

## 5. Konfigurasi Environment Variables

Lihat `.env.example` untuk daftar lengkap. Ringkasan variabel yang relevan untuk handover:

| Variable | Dipakai di | Wajib? | Fungsi | Catatan |
|---|---|---:|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Frontend build | **Ya** | OAuth Web Client ID untuk tombol Google Sign-In | `VITE_*` di-embed saat build; ubah = rebuild/redeploy |
| `GOOGLE_OAUTH_CLIENT_ID` | Express / verifikasi backend | **Ya** (self-hosted/Express) | Audience verification ID token | Harus sama dengan Client ID di atas |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Express / bootstrap lokal | Opsional tapi direkomendasikan | Email Super Admin awal | Default kode: `optikalbahari@gmail.com`; untuk handover ini set ke `bookings@rumahanaksurga.com` |
| `VITE_WEBHOOK_URL` | Frontend build | Direkomendasikan | Fallback Apps Script `/exec` URL untuk browser baru/incognito | Build-time; redeploy setelah ubah |
| `SPREADSHEET_ID` | `build:gas` | Opsional | Inject Spreadsheet ID ke Code.gs saat generate | Berguna untuk standalone script |
| `ADMIN_EMAIL` | `build:gas` | Direkomendasikan | Inject email admin default ke Code.gs | Set ke email operasional |
| `ADMIN_KEY` | Express / GAS legacy bridge | Migrasi saja | Legacy key auth | Jangan jadikan auth utama produksi |
| `ADMIN_VIEWER_KEY` | Express / GAS legacy bridge | Opsional | Legacy read-only key | Prefer RBAC Viewer |
| `LEGACY_KEY_AUTH_ENABLED` | Express | Opsional | Aktifkan legacy key bridge sementara | Default production: off; matikan setelah Google Sign-In tervalidasi |
| `RANS_DEV_AUTH` | Express | Dev saja | Legacy bridge dev | Jangan aktifkan di production |
| `PORT` | Express | Opsional | Port server | Default `3000` |
| `NODE_ENV` | Express | Opsional | `production` serve `dist/` |  |

> **Peringatan:** Jangan taruh secret di `VITE_*`. `VITE_GOOGLE_CLIENT_ID` memang publik (client ID), tapi jangan pernah menaruh client secret/private key di frontend.

---

## 6. Ganti Bootstrap Super Admin (Contoh Nyata)

Contoh handover ini: pindah dari `optikalbahari@gmail.com` ke **`bookings@rumahanaksurga.com`** (Google Workspace domain yang sama).

### 6.1 Pahami Dua Jalur Bootstrap

Ada dua konteks yang perlu Anda selaraskan:

1. **Apps Script / produksi webhook (Google Sheets)**  
   Bootstrap dikontrol oleh **Apps Script Script Property** `BOOTSTRAP_SUPERADMIN_EMAIL`. Default kode: `optikalbahari@gmail.com`.
2. **Express/local self-hosted**  
   Bootstrap dikontrol oleh env `BOOTSTRAP_SUPERADMIN_EMAIL`. Default kode juga `optikalbahari@gmail.com`.

### 6.2 Ubah untuk Produksi Apps Script (Wajib saat handover)

Di Apps Script editor: **Project Settings → Script properties** tambahkan/update:

| Property | Value contoh |
|---|---|
| `BOOTSTRAP_SUPERADMIN_EMAIL` | `bookings@rumahanaksurga.com` |
| `GOOGLE_OAUTH_CLIENT_ID` | `<CLIENT_ID>.apps.googleusercontent.com` |
| `LEGACY_KEY_AUTH_ENABLED` | `false` *(setelah validasi Google Sign-In)* |

> **Efek:** Saat `initialSetup()` atau alur auth admin berjalan, backend memastikan akun bootstrap Super Admin ada/aktif secara idempoten. Email ini tidak bisa “diklaim” hanya dengan mengetik; token Google yang terverifikasi harus cocok.

### 6.3 Ubah untuk Local/Express (Opsional tapi disarankan)

Di `.env` / environment hosting Express:

```env
BOOTSTRAP_SUPERADMIN_EMAIL=bookings@rumahanaksurga.com
GOOGLE_OAUTH_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

### 6.4 Jika Ingin Mengganti Default di Source Code (Opsional, untuk deployment baru)

Jika Anda ingin default source code ikut berubah (bukan hanya Script Property/env), update file kanonik lalu regenerate:

- `src/data/rbac.ts` — `BOOTSTRAP_SUPERADMIN_EMAIL`
- `src/data/defaultConfig.ts` — `contactEmail` / default org identity bila perlu
- `src/utils/gas/00-header-and-constants.gs` / `15-auth-rbac.gs` terkait bootstrap default (modular GAS source)
- `.env.example` — contoh nilai
- Jalankan:

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
npm run lint
npm test
```

> **Jangan edit `google-apps-script/Code.gs` manual.** Edit `src/utils/gas/*.gs` lalu build.

### 6.5 Catatan Keamanan Bootstrap

- Bootstrap Super Admin **tidak bisa dihapus/didemote/suspend** jika itu Super Admin aktif terakhir.
- Gunakan akun Workspace yang dikendalikan organisasi (bukan akun pribadi bebas).
- Aktifkan 2FA/MFA di Google Workspace untuk akun admin.

---

## 7. Setup Google Cloud / OAuth (Google Workspace)

Bagian ini wajib agar Google Sign-In di `/buna` bekerja.

### 7.1 Buat/Pilih Google Cloud Project

1. Buka [Google Cloud Console](https://console.cloud.google.com/).
2. Pilih project organisasi atau buat project baru, mis. `rans-booking-prod`.
3. Pastikan billing tidak wajib untuk OAuth dasar, tapi project harus dikelola benar.

### 7.2 Konfigurasi OAuth Consent Screen

1. Buka **APIs & Services → OAuth consent screen**.
2. Pilih tipe:
   - **Internal** jika hanya akun Google Workspace `rumahanaksurga.com` yang boleh login (paling aman untuk admin internal).
   - **External** hanya jika perlu akun di luar Workspace (biasanya tidak perlu untuk admin panel ini).
3. Isi App name, user support email, developer contact.
4. Simpan.

> **Rekomendasi untuk kasus ini:** `Internal`, karena admin adalah akun Workspace.

### 7.3 Buat OAuth Client ID (Web Application)

1. Buka **APIs & Services → Credentials**.
2. Klik **Create Credentials → OAuth client ID**.
3. Application type: **Web application**.
4. Nama: `RAnS Booking Admin`.
5. Tambahkan **Authorized JavaScript origins** (tanpa path):

   | Environment | Origin contoh |
   |---|---|
   | Local dev | `http://localhost:3000` |
   | Cloudflare Pages | `https://<project>.pages.dev` |
   | Custom domain | `https://booking.rumahanaksurga.com` |
   | Vercel | `https://<project>.vercel.app` |

6. Klik **Create**.
7. Salin **Client ID** (`...apps.googleusercontent.com`).

> **Tidak perlu Client Secret** untuk GIS ID token flow frontend ini. Jangan tempel Client Secret ke frontend.

### 7.4 Tempatkan Client ID

| Tempat | Variable/Property | Kapan efektif |
|---|---|---|
| Frontend env | `VITE_GOOGLE_CLIENT_ID` | Setelah rebuild/redeploy frontend |
| Apps Script Script Properties | `GOOGLE_OAUTH_CLIENT_ID` | Segera (untuk verifikasi token di GAS) |
| Express env | `GOOGLE_OAUTH_CLIENT_ID` | Setelah restart server |

Nilainya harus **Client ID yang sama**.

### 7.5 Verifikasi Origin

Jika muncul error origin tidak diizinkan / credential tidak muncul:

- Pastikan origin **persis sama** (scheme + domain + port).
- `http://localhost:3000` dan `http://127.0.0.1:3000` dianggap berbeda.
- Tambahkan semua origin produksi/staging yang dipakai.

---

## 8. Setup Google Spreadsheet & Apps Script Backend

Ini adalah backend produksi yang direkomendasikan.

### 8.1 Siapkan Spreadsheet

1. Buat Google Spreadsheet baru di akun Workspace organisasi.
2. Beri nama jelas, mis. `RAnS Booking - Production`.
3. Catat Spreadsheet ID dari URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`

### 8.2 Generate `Code.gs`

Dari repo lokal:

```bash
# Opsional: inject spreadsheet/admin email saat generate
SPREADSHEET_ID="<SPREADSHEET_ID>" ADMIN_EMAIL="bookings@rumahanaksurga.com" npm run build:gas

# Validasi syntax
node --check < google-apps-script/Code.gs
```

Output: `google-apps-script/Code.gs` (generated).

> **Jangan edit `Code.gs` manual.** Source kanonik ada di `src/utils/gas/*.gs`.

### 8.3 Paste ke Apps Script Editor

1. Di Spreadsheet: **Extensions → Apps Script**.
2. Buka `Code.gs` di editor.
3. Hapus isi lama, paste isi `google-apps-script/Code.gs` yang baru digenerate.
4. **Save**.

### 8.4 Set Script Properties

Di Apps Script: **Project Settings → Script properties**.

| Property | Contoh | Wajib | Keterangan |
|---|---|---:|---|
| `GOOGLE_OAUTH_CLIENT_ID` | `xxxx.apps.googleusercontent.com` | Ya | Harus sama dengan frontend |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | `bookings@rumahanaksurga.com` | Sangat disarankan | Bootstrap Super Admin handover |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Disarankan setelah validasi | Matikan legacy key bridge |
| `ADMIN_KEY` | *(otomatis/manual)* | Migrasi saja | Legacy bridge; jangan andalkan untuk produksi |
| `ADMIN_VIEWER_KEY` | *(opsional)* | Tidak | Legacy read-only; prefer RBAC |

### 8.5 Pastikan Manifest / OAuth Scopes

Di Apps Script: **Project Settings → Show "appsscript.json" manifest file in editor**. Pastikan scopes mencakup:

```json
{
  "timeZone": "Asia/Jakarta",
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/gmail.send",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp"
  ],
  "webapp": {
    "executeAs": "USER_DEPLOYING",
    "access": "ANYONE_ANONYMOUS"
  }
}
```

> `script.external_request` wajib untuk verifikasi Google ID token via `UrlFetchApp`.

### 8.6 Jalankan `initialSetup`

1. Di Apps Script editor, pilih fungsi `initialSetup`.
2. Klik **Run**.
3. Review permissions → pilih akun deployer → Advanced → Allow.
4. `initialSetup` akan menyiapkan sheet inti: `Bookings`, `Settings`, `ActivityLogs`, `ErrorLogs`, `AdminUsers`, `Roles`, `RolePermissions`, `AdminSessions`, dan trigger otomatisasi.

### 8.7 Deploy Web App `/exec`

1. **Deploy → New deployment** (atau Manage deployments untuk update).
2. Type: **Web app**.
3. Description: `RAnS Booking API`.
4. Execute as: **Me**.
5. Who has access: **Anyone** (akses aplikasi tetap dikontrol token/validasi backend; endpoint publik dibatasi).
6. Deploy dan salin URL `/exec`.

### 8.8 Aturan Update (Sangat Penting)

Setiap kali `src/utils/gas/*.gs` berubah:

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
```

Lalu di Apps Script:

1. Paste `Code.gs` baru.
2. Save.
3. **Deploy → Manage deployments → Edit → Version: New version → Deploy**.

> **Pasting saja tidak mengupdate deployment `/exec` yang sudah ada.**

---

## 9. Build, Test, dan Validasi

Jalankan sebelum deploy:

```bash
# Typecheck
npm run lint

# Test
npm test

# Regenerate GAS (jika ada perubahan GAS/source defaults)
npm run build:gas
node --check < google-apps-script/Code.gs

# Build frontend
npm run build
```

Output build frontend: `dist/`.

`npm run build` juga membuat precompressed assets (`.br`, `.zst`, `.gz`) untuk file teks.

### CI

Workflow `.github/workflows/validate.yml` (Node 22) menjalankan:

- `npm ci`
- `npm run build:gas`
- fail jika `Code.gs` stale
- `node --check`
- `npm run lint`
- `npm test`

CI **tidak** men-deploy.

---

## 10. Deploy Frontend

Frontend adalah SPA Vite. Semua route (`/buna/`, deep links) harus fallback ke `index.html`.

### 10.1 Cloudflare Pages

#### Opsi A: Dashboard (paling mudah untuk handover)

1. Push repo ke Git provider yang terhubung.
2. Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Pilih repo/branch produksi.
4. Build settings:
   - **Framework preset**: `Vite` / `None` (Vite juga OK)
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. Environment variables (Production & Preview sesuai kebutuhan):

   ```text
   VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
   VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   ```

6. Deploy.

#### SPA Fallback Cloudflare

Repo ini sudah punya `public/_redirects`:

```text
/*    /index.html   200
```

File ini akan ikut ke `dist/` saat build dan dipakai Cloudflare Pages untuk SPA fallback.

#### Catatan Cloudflare

- Setelah ubah `VITE_*`, lakukan **redeploy**.
- Tambahkan domain Cloudflare Pages/custom domain ke **Authorized JavaScript origins** di Google OAuth.
- Jika pakai custom domain, pastikan HTTPS aktif.

### 10.2 Vercel

#### Opsi A: Dashboard

1. Vercel → **Add New Project → Import Git Repository**.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Environment variables:

   ```text
   VITE_GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
   VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
   ```

6. Deploy.

#### SPA Fallback Vercel

Vercel perlu rewrite untuk SPA route. Tambahkan `vercel.json` (jika belum ada) di root:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

> Repo saat ini belum memiliki `vercel.json`. Jika deploy ke Vercel, tambahkan file ini sebelum produksi agar `/buna/` dan refresh route tidak 404.

#### Catatan Vercel

- Set env vars di Project Settings → Environment Variables.
- Redeploy setelah env var berubah.
- Tambahkan domain Vercel/custom domain ke Google OAuth Authorized JavaScript origins.

---

## 11. Sambungkan Webhook & Sign-In Pertama ke `/buna`

### 11.1 Pastikan Frontend Tahu Webhook URL

Ada dua cara:

1. **Build-time (disarankan):** set `VITE_WEBHOOK_URL` lalu deploy.
2. **Runtime via UI:** buka `/buna` → panel "Pengaturan Koneksi Google Apps Script" → tempel `/exec` URL → Simpan & Uji Koneksi.

### 11.2 Test Koneksi

Di `/buna`:

1. Tempel URL webhook `/exec`.
2. Klik **Simpan & Uji Koneksi** / **Test Ping**.
3. Pastikan sukses dan versi backend tampil (jika ada).

### 11.3 Sign-In Pertama (Handover Example)

Gunakan akun **`bookings@rumahanaksurga.com`** (atau email bootstrap yang Anda set di `BOOTSTRAP_SUPERADMIN_EMAIL`).

1. Buka `https://<domain-produksi>/buna`.
2. Klik **Continue with Google**.
3. Login dengan `bookings@rumahanaksurga.com`.
4. Jika bootstrap sudah benar, akun akan diprovinsi/dikenali sebagai **Super Admin**.
5. Verifikasi tab admin tampil, termasuk **Akses & Peran**.

### 11.4 Jika Login Gagal

Periksa berurutan:

1. `VITE_GOOGLE_CLIENT_ID` di frontend build benar.
2. `GOOGLE_OAUTH_CLIENT_ID` di Apps Script Script Properties benar dan sama.
3. Origin domain ada di Authorized JavaScript origins.
4. `BOOTSTRAP_SUPERADMIN_EMAIL` = `bookings@rumahanaksurga.com`.
5. Apps Script sudah di-deploy sebagai **New version**.
6. Akun Google yang dipakai memang `bookings@rumahanaksurga.com` dan status aktif di Workspace.
7. Cek Log Aktivitas / Apps Script execution log jika akses ditolak.

---

## 12. Hardening Pasca Go-Live

Setelah sign-in pertama berhasil:

1. **Matikan legacy key bridge**: set `LEGACY_KEY_AUTH_ENABLED=false` (GAS) dan jangan aktifkan `RANS_DEV_AUTH` di production.
2. **Provision admin lain via Akses & Peran**: jangan share akun Super Admin.
3. **Gunakan role terkecil yang cukup** (Viewer, Booking Manager, Administrator, atau custom role).
4. **Verifikasi revokasi sesi**: suspend user atau ubah role harus mencabut sesi aktif.
5. **Aktifkan MFA/2FA** di Google Workspace.
6. **Batasi akses Spreadsheet/Apps Script/Cloud project** hanya ke personil berwenang.
7. **Backup Spreadsheet**: version history + export berkala.
8. **Uji alur email/calendar** dengan test email / booking dummy.
9. **Dokumentasikan URL produksi, webhook `/exec`, Spreadsheet ID, dan pemilik deployment**.

---

## 13. Operasi & Pemeliharaan

### Deploy Perubahan Frontend

```bash
npm run lint
npm test
npm run build
```

Deploy `dist/` sesuai platform (Cloudflare/Vercel akan build otomatis jika Git integration aktif).

### Deploy Perubahan Apps Script

```bash
npm run build:gas
node --check < google-apps-script/Code.gs
```

Paste ke Apps Script → Save → **Deploy New version**.

### Perubahan Konfigurasi Runtime

Gunakan `/buna` → **Konfigurasi Sistem**. Simpan hanya dianggap berhasil jika backend mengonfirmasi read-back.

### Audit & Akses

- Gunakan **Log Aktivitas** untuk audit.
- Gunakan **Akses & Peran** untuk user/role/sesi.
- User dapat mengedit profil sendiri (Nama tampilan, Username) dari **Akun Admin**; perubahan sensitif tetap butuh permission.

---

## 14. Troubleshooting

| Gejala | Penyebab umum | Solusi |
|---|---|---|
| `Google OAuth Client ID belum dikonfigurasi` | `VITE_GOOGLE_CLIENT_ID` kosong / belum rebuild | Set env, rebuild/redeploy |
| Login Google sukses tapi `Akses ditolak` | Email belum diprovinsi / bukan bootstrap yang benar / status suspended | Cek `BOOTSTRAP_SUPERADMIN_EMAIL`, `AdminUsers`, status akun |
| `origin_mismatch` / popup OAuth bermasalah | Origin belum terdaftar di Google Cloud | Tambahkan Authorized JavaScript origin yang tepat |
| `/buna` 404 saat refresh | SPA fallback belum aktif | Cloudflare: pastikan `public/_redirects`; Vercel: tambahkan `vercel.json` rewrite |
| Action tidak dikenal / fitur baru tidak ada | Apps Script belum deploy New version | Paste `Code.gs` baru → Deploy → Manage deployments → New version |
| Data tidak sinkron antar device | Simpan belum verified / webhook salah / mode local | Cek webhook URL, test ping, pesan simpan verified |
| `UrlFetchApp.fetch` permission error | Scope `script.external_request` belum ada / belum reauth | Update `appsscript.json`, run function, reauthorize, deploy new version |
| Email test gagal | Izin Gmail/Apps Script/config notifikasi | Cek execution log, permission, template, penerima |
| Perubahan env tidak terlihat | `VITE_*` build-time | Rebuild dan redeploy frontend |

---

## 15. Referensi File Penting

| File | Fungsi |
|---|---|
| `.env.example` | Template env vars |
| `src/utils/gas/*.gs` | Source kanonik Apps Script |
| `google-apps-script/Code.gs` | Output Apps Script generated |
| `scripts/build-apps-script.ts` | Render Code.gs |
| `public/_redirects` | SPA fallback Cloudflare/static |
| `docs/AUTHENTICATION.md` | Detail Google Sign-In/RBAC/audit |
| `docs/API.md` | Kontrak webhook/Express API |
| `docs/ARCHITECTURE.md` | Arsitektur & invariants |
| `docs/users-guide.md` | Panduan pemakaian admin/publik |
| `README.md` | Operasi & deployment ringkas |