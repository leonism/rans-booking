# RAnS Booking — Panduan Pengguna

Panduan singkat untuk pengunjung dan admin Rumah Anak Surga (RAnS) Semarang.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Untuk Pengunjung (Publik `/`)](#1-untuk-pengunjung-publik-)
- [2. Untuk Admin (`/buna`)](#2-untuk-admin-buna)
  - [2.1 Login Pertama](#21-login-pertama)
  - [2.2 Menambah User & Role](#22-menambah-user--role)
  - [2.3 Konfigurasi Sistem](#23-konfigurasi-sistem)
  - [2.4 Mengelola Reservasi](#24-mengelola-reservasi)
- [3. Catatan Penting](#3-catatan-penting)

</details>


## 1. Untuk Pengunjung (Publik `/`)

[↑ Kembali ke Daftar Isi](#daftar-isi)

```mermaid
flowchart TD
  A[Buka /] --> B[Isi wizard 4 langkah]
  B --> C[Kirim booking]
  C --> D{Disetujui otomatis?}
  D -- Tidak --> E[Pending - tunggu admin]
  D -- Ya --> F[Disetujui - terima konfirmasi]
  E --> G[Terima email / cek status]
  F --> G
  G --> H{Perlu perubahan?}
  H -->|Self-service aktif| I[Kelola booking dengan ID + Kode Konfirmasi]
  I --> J[Batal atau Reschedule]
  H -->|Tidak| K[Datang sesuai jadwal]
```

1. Buka halaman utama di `/`.
2. Isi wizard 4 langkah: **Identitas Diri** → **Jadwal & Slot** → **Rencana Kunjungan** → **Konfirmasi**.
3. Kirim formulir. Anda akan menerima **Booking ID** dan **Kode Konfirmasi**. Simpan keduanya.
4. Jika self-service publik aktif, gunakan Booking ID + Kode Konfirmasi untuk cek, batal, atau reschedule.
5. Perubahan jadwal oleh admin/publik mengikuti aturan kapasitas dan ketersediaan yang sama.

## 2. Untuk Admin (`/buna`)

[↑ Kembali ke Daftar Isi](#daftar-isi)

### 2.1 Login Pertama

[↑ Kembali ke Daftar Isi](#daftar-isi)

1. Buka `/buna/` dan klik **Continue with Google**.
2. **Syarat penting:** akun Google Anda harus cocok dengan `BOOTSTRAP_SUPERADMIN_EMAIL` (default: `ransbookingsystem@gmail.com`), atau sudah diprovinsi di **Akses & Peran** oleh Super Admin.
3. Pastikan `VITE_GOOGLE_CLIENT_ID` (frontend) dan `GOOGLE_OAUTH_CLIENT_ID` (backend) sudah dikonfigurasi dengan benar.

### 2.2 Menambah User & Role

[↑ Kembali ke Daftar Isi](#daftar-isi)

Masuk ke tab **Akses & Peran** (butuh izin `users.view`/`roles.view`):

- **Akun Admin**: tambah user lewat email Google, suspend/aktifkan, assign role, cabut sesi, hapus. Daftar user menampilkan avatar unggahan (fallback inisial).
- **Peran & Izin**: buat/edit role kustom; permission menentukan tab/aksi yang terlihat.
- **Profil sendiri**: user bisa ubah **Nama tampilan**, **Username**, dan foto profil (avatar) di tab **Profil**.
- Pertahankan minimal **2 Super Admin aktif** untuk recovery.

### 2.3 Konfigurasi Sistem

[↑ Kembali ke Daftar Isi](#daftar-isi)

Masuk ke tab **Konfigurasi Sistem**. Pengaturan utama:

- **Identitas/Profil**: nama organisasi, alamat, kontak, WhatsApp.
- **Aturan kunjungan**: slot, lead time, kapasitas slot/hari, mode approval.
- **Ketersediaan**: jam operasional, break, hari operasional, tanggal diblokir/khusus.
- **Formulir**: tujuan kunjungan dan field wajib/opsional.
- **Notifikasi & otomatisasi**: email event, reminder, thank-you, kalender.
- **Self-service publik**: izin cancel/reschedule publik.
- **Integrasi**: URL webhook Apps Script dan ID spreadsheet.

Simpan perubahan; config yang tersimpan diverifikasi ulang (read-back) dari backend.

### 2.4 Mengelola Reservasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **Daftar Reservasi**: cari/filter/sort, buka detail, lihat **riwayat progres status** (registrasi + setiap perubahan status: waktu, aktor, manual/otomatis/publik), approve/decline/complete/no-show/cancel/reschedule, buat booking manual.
- **Kalender & Kepadatan**: lihat kapasitas harian, breakdown slot, block/unblock tanggal.
- **Template Email**: edit/preview/test kirim template.
- **Log Aktivitas**: audit trail, filter, ekspor CSV. Transisi status booking dicatat (siapa/bagaimana/kapan).
- **Google Sheets & Script**: cek koneksi webhook, simpan URL, salin `Code.gs`.

## 3. Catatan Penting

[↑ Kembali ke Daftar Isi](#daftar-isi)

- Gunakan **Google Sign-In**; jangan bergantung pada legacy key auth di produksi.
- Webhook `/exec` harus deployment Apps Script versi terbaru.
- Data sensitif pengunjung hanya tersedia untuk admin terautentikasi dengan izin yang sesuai.
- Browser-local mode hanya untuk demo/lokal, bukan batas keamanan produksi.
- `npm run dev` tidak memaksa mode lokal. Jika webhook URL terkonfigurasi (`VITE_WEBHOOK_URL` atau pengaturan webhook `/buna`), aksi bisa mencapai Google Sheet yang dikonfigurasi. Di produksi, request browser melewati Pages Functions -> Worker -> Apps Script. Untuk sandbox terisolasi, gunakan spreadsheet/deployment test terpisah, hapus `rans-config` lama, dan verifikasi origin API sebelum write. Lihat [Panduan Instalasi Baru](./FRESH_INSTALL.md) dan [Arsitektur](./ARCHITECTURE.md).
