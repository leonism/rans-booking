# Fase 2: Konfigurasi Layanan Google

Atur Google Sign-In dan backend penyimpanan data berbasis Google. Selesaikan fase ini sebelum men-deploy Worker.

## Sebelum mulai

Selesaikan Fase 1. Siapkan hostname Pages produksi yang akan digunakan, akses ke Google Cloud, serta akun Google yang akan memiliki spreadsheet dan project Apps Script.

## Menyiapkan Google Sign-In (Google Cloud OAuth)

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

## Membuat Google Spreadsheet dan backend Apps Script

### Buat spreadsheet khusus

1. Buat Google Spreadsheet baru, misalnya `RAnS Booking - Production`.
2. Salin Spreadsheet ID dari URL, yaitu teks di antara `/d/` dan `/edit`.
3. Pertahankan ownership di organisasi dan batasi sharing hanya untuk operator tepercaya.

### Siapkan file Apps Script

Dari root repository:

~~~bash
SPREADSHEET_ID="YOUR_SPREADSHEET_ID" ADMIN_EMAIL="admin@example.com" npm run build:gas
node --check < google-apps-script/Code.gs
~~~

`google-apps-script/Code.gs` adalah file hasil generate. Jangan edit manual. Source canonical ada di `src/utils/gas/*.gs`. Jangan commit Spreadsheet ID khusus organisasi atau secret.

### Buat project Apps Script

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

### Buat webhook secret

Generate nilai high-entropy secara lokal. Jangan kirim melalui chat, simpan di source file, dokumentasi, atau variable `VITE_*`.

~~~bash
openssl rand -hex 32
~~~

Simpan sementara di password manager yang disetujui. Nilai yang sama akan diatur pada Apps Script Script Properties dan sebagai Cloudflare Worker secret.

### Atur Script Properties di Apps Script

Di Apps Script, buka **Project Settings -> Script properties**, lalu tambahkan:

| Property | Nilai | Sumber |
|---|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth Web Client ID | Google Cloud Console, langkah Google Sign-In di atas |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Email Super Admin awal | Akun yang Anda kendalikan |
| `RANS_BOOKING_WEBHOOK_SECRET` | Secret high-entropy yang digenerate | langkah pembuatan webhook secret di atas |
| `LEGACY_KEY_AUTH_ENABLED` | `false` | Biarkan autentikasi legacy key nonaktif |

Webhook secret wajib untuk aksi POST yang terautentikasi. Jika tidak ada atau berbeda dari Worker secret, request gateway akan gagal secara fail-closed.

### Beri izin dan jalankan inisialisasi

1. Di Apps Script editor, pilih `initialSetup` lalu klik **Run**.
2. Tinjau layar izin Google dan berikan otorisasi menggunakan akun pemilik spreadsheet.
3. Jika Google menampilkan peringatan aplikasi belum diverifikasi untuk script sendiri, gunakan **Advanced** hanya setelah memverifikasi project yang Anda buat.
4. Pastikan sheet booking, settings, admin/RBAC dan audit dibuat. Idempotency ledger diinisialisasi backend saat diperlukan.
5. Periksa execution log Apps Script untuk error setup.

Otorisasi mencakup spreadsheet, Gmail, Calendar, Drive, HTTP outbound, dan scheduled trigger untuk automasi aktif. Jika scope manifest berubah, otorisasi ulang dan publish versi Web App baru.

### Deploy Web App

1. Pilih **Deploy -> New deployment**.
2. Pilih **Web app**.
3. Atur **Execute as** menjadi **Me**.
4. Atur akses menjadi **Anyone** agar Worker dapat menjangkau endpoint.
5. Deploy dan salin URL yang berakhiran `/exec`.
6. Uji URL GET. Respons harus JSON dengan `success: true` dan config/feed publik tersanitasi.
7. Catat URL pada dokumentasi operasional internal. URL bukan pengganti webhook secret.

## Selesai jika

Semua langkah pada fase ini sudah selesai dan hasilnya sudah diverifikasi.

## Langkah berikutnya

Lanjutkan ke [Fase 3: Deploy Backend](/id/installation/03-backend).
