# Fase 2: Konfigurasi Layanan Google

Google menyediakan dua bagian penting untuk instalasi ini: login administrator dan tempat penyimpanan data booking. Pada fase ini, Anda akan menyiapkan keduanya.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Kenali istilah berikut terlebih dahulu](#kenali-istilah-berikut-terlebih-dahulu)
- [Sebelum mulai](#sebelum-mulai)
- [Menyiapkan Google Sign-In (Google Cloud OAuth)](#menyiapkan-google-sign-in-google-cloud-oauth)
- [Membuat Google Spreadsheet dan backend Apps Script](#membuat-google-spreadsheet-dan-backend-apps-script)
  - [Buat spreadsheet khusus](#buat-spreadsheet-khusus)
  - [Siapkan file Apps Script](#siapkan-file-apps-script)
  - [Buat project Apps Script](#buat-project-apps-script)
  - [Buat password koneksi rahasia](#buat-password-koneksi-rahasia)
  - [Atur Script Properties di Apps Script](#atur-script-properties-di-apps-script)
  - [Beri izin dan jalankan inisialisasi](#beri-izin-dan-jalankan-inisialisasi)
  - [Deploy Web App](#deploy-web-app)
- [Periksa hasil Fase 2](#periksa-hasil-fase-2)
- [Langkah berikutnya](#langkah-berikutnya)

</details>

## Kenali istilah berikut terlebih dahulu

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



| Istilah pada panduan | Artinya |
|---|---|
| Google Cloud project | Project di Google untuk mengatur fitur login website. |
| OAuth / Google Sign-In | Layanan login agar administrator dapat menggunakan akun Google. |
| Client ID | Kode pengenal publik yang memberi tahu Google website mana yang meminta proses login. Ini bukan password. |
| Google Spreadsheet | File untuk menyimpan data booking dan pengaturan RAnS Booking. |
| Apps Script | Layanan Google yang menjalankan backend booking dan menghubungkan website dengan spreadsheet. |
| Web App URL berakhiran `/exec` | Alamat internet untuk mengakses backend Apps Script tersebut. |
| Webhook secret | Password rahasia yang hanya digunakan Apps Script dan Cloudflare Worker untuk saling mengenali. Jangan berikan kepada pengunjung. |

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Selesaikan Fase 1. Siapkan hostname Pages produksi yang akan digunakan, akses ke Google Cloud, serta akun Google yang akan memiliki spreadsheet dan project Apps Script.

## Menyiapkan Google Sign-In (Google Cloud OAuth)

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan pilih atau buat project milik organisasi.
2. Atur OAuth consent screen. Pilih **Internal** hanya jika semua admin berasal dari organisasi Google Workspace yang sama. Jika tidak, atur audience external dan test-user/publishing.
3. Buka **APIs & Services -> Credentials -> Create Credentials -> OAuth client ID**.
4. Pilih **Web application**.
5. Tambahkan **Authorized JavaScript origins**. Origin hanya berisi scheme, host dan port opsional, tanpa path atau trailing slash:
   - `http://localhost:3000`
   - `https://<your-pages-project>.pages.dev`
   - Custom production domain jika digunakan.
6. Simpan dan salin **Client ID** yang berakhiran `.apps.googleusercontent.com`. Ini adalah kode pengenal, bukan password. Anda akan memasukkannya lagi saat menerbitkan website pada Fase 4.
7. Gunakan Client ID yang sama pada variable build frontend `VITE_GOOGLE_CLIENT_ID` dan Apps Script property `GOOGLE_OAUTH_CLIENT_ID`.

Flow ini memakai Client ID publik dan Google Identity Services. Google OAuth client secret tidak diperlukan di browser dan tidak boleh dimasukkan ke variable `VITE_*`.

## Membuat Google Spreadsheet dan backend Apps Script

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



### Buat spreadsheet khusus

1. Buat Google Spreadsheet baru, misalnya `RAnS Booking - Production`.
2. Salin Spreadsheet ID dari URL, yaitu teks di antara `/d/` dan `/edit`.
3. Pertahankan ownership di organisasi dan batasi sharing hanya untuk operator tepercaya.

### Siapkan file Apps Script

Perintah berikut membuat file source Apps Script dari project. Ganti `YOUR_SPREADSHEET_ID` dengan ID yang disalin dari URL spreadsheet, lalu ganti `admin@example.com` dengan alamat email Google administrator pertama. Jalankan dari folder utama project RAnS Booking:

~~~bash
SPREADSHEET_ID="YOUR_SPREADSHEET_ID" ADMIN_EMAIL="admin@example.com" npm run build:gas
node --check < google-apps-script/Code.gs
~~~

Perintah pertama membuat file `google-apps-script/Code.gs` menggunakan ID spreadsheet dan email administrator. Perintah kedua memeriksa apakah file hasil generate memiliki sintaks JavaScript yang valid. Jangan edit manual file hasil generate. Source canonical ada di `src/utils/gas/*.gs`. Jangan commit Spreadsheet ID khusus organisasi atau secret.

### Buat project Apps Script

Apps Script adalah layanan Google yang menjalankan logika booking. Layanan ini menerima request dari website, lalu membaca atau memperbarui spreadsheet yang dibuat sebelumnya.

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

### Buat password koneksi rahasia

Dalam pengaturan teknis, password ini disebut **webhook secret**. Fungsinya agar backend Google dan Cloudflare dapat berkomunikasi dengan aman. Ini bukan password akun Google dan tidak pernah ditampilkan kepada pengunjung website.

Buat nilai acak yang kuat di komputer. Jangan kirim melalui chat, simpan di source file, dokumentasi, atau variable `VITE_*`.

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

Webhook secret yang sama harus dimasukkan lagi ke Cloudflare pada Fase 3. Nilainya harus sama persis. Jika berbeda, website tidak dapat mengirim perubahan booking ke Google dengan aman.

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

## Periksa hasil Fase 2

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Pastikan Anda sudah memiliki Client ID Google untuk login website, spreadsheet baru milik organisasi, project Apps Script yang terhubung dengan spreadsheet, inisialisasi Apps Script yang selesai tanpa error, URL Web App berakhiran `/exec`, dan webhook secret yang tersimpan aman di Apps Script.

Simpan URL `/exec` dan siapkan webhook secret untuk Fase 3. Jangan mengirimkan secret kepada siapa pun.

## Langkah berikutnya

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Lanjutkan ke [Fase 3: Deploy Backend](/id/installation/03-backend).


