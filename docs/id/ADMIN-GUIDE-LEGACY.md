---
title: Panduan Administrator (Arsip)
description: Versi arsip dari panduan administrator sebelumnya untuk referensi historis.
---

> **Dokumen arsip:** Materi ini menggambarkan antarmuka administrator versi sebelumnya dan mungkin memuat nama tab, alur kerja, permission, atau screenshot yang sudah tidak berlaku. Jangan gunakan sebagai panduan operasional terkini. Mulai dari [Panduan Administrator terbaru](./administrator/).

> **Panduan terbaru:** Antarmuka administrator telah berubah. Tab pertama sekarang berlabel **Beranda** (ID internal: `bookings`). Gunakan [Panduan Administrator terbaru](./administrator/) untuk delapan tab yang terlihat dan alur kerja terkini. Dokumen lama ini dipertahankan sebagai referensi tambahan.

# Panduan Administrator — RAnS Booking


> **Panduan yang direkomendasikan:** Panduan ini merupakan referensi lama yang tetap dipertahankan agar tautan sebelumnya tidak rusak. Untuk panduan yang lebih ringkas dan disusun berdasarkan delapan tab admin, mulai dari [Administrator](./administrator/).

> **Panduan UI-first lengkap untuk staf, operator, dan administrator yang berwenang.**
> Panduan ini membahas akses admin, pengelolaan role, konfigurasi sistem, operasional booking, kalender, notifikasi, log aktivitas, dan troubleshooting portal `/buna/`. Petunjuk booking untuk pengunjung tersedia terpisah di [Panduan Pengguna](./USERGUIDE.md).

---

## Daftar Isi

> [English version](../ADMIN-GUIDE.md)

## Pencarian tugas cepat

Gunakan tautan berikut untuk langsung menuju tugas administrator yang umum:

- [Login dan periksa akses](#21-login-admin)
- [Selesaikan onboarding administrator pertama](#4-onboarding-admin-pertama-contoh-bookingsrumahanaksurgacom)
- [Tinjau dan perbarui reservasi](#7-operasional-booking-daftar-reservasi)
- [Atur ketersediaan, jam operasional, atau tanggal tutup](#64-ketersediaan-availability)
- [Kelola akun dan izin](#5-mengelola-akun--peran-di-akses--peran)
- [Edit template email notifikasi](#82-template-email-notifikasi-template-email-notifikasi)
- [Atasi masalah konfigurasi atau operasional](#10-troubleshooting-untuk-pengguna)

Jika Anda mencari petunjuk untuk pengunjung, gunakan [Panduan Pengguna](./USERGUIDE.md).

---

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Gambaran Cepat](#1-gambaran-cepat)
  - [1.1 Apa yang bisa dilakukan admin?](#11-apa-yang-bisa-dilakukan-admin)
- [2. Akses & Peran](#2-akses--peran)
  - [2.1 Login Admin](#21-login-admin)
  - [2.2 Role Default](#22-role-default)
  - [2.3 Edit Profil Sendiri](#23-edit-profil-sendiri)
- [3. Orientasi Antarmuka](#3-orientasi-antarmuka)
  - [3.1 Halaman Publik `/`](#31-halaman-publik-)
  - [3.2 Portal Admin `/buna`](#32-portal-admin-buna)
  - [3.3 Anatomi Shell Admin](#33-anatomi-shell-admin)
  - [3.4 Visibilitas Tab dan Izin](#34-visibilitas-tab-dan-izin)
  - [3.5 Draft Konfigurasi Bersama](#35-draft-konfigurasi-bersama)
- [4. Onboarding Admin Pertama (Contoh: bookings@rumahanaksurga.com)](#4-onboarding-admin-pertama-contoh-bookingsrumahanaksurgacom)
  - [4.1 Langkah 1 — Buka Portal Admin](#41-langkah-1--buka-portal-admin)
  - [4.2 Langkah 2 — Login Google](#42-langkah-2--login-google)
  - [4.3 Langkah 3 — Cek Koneksi Backend](#43-langkah-3--cek-koneksi-backend)
  - [4.4 Langkah 4 — Verifikasi Profil Anda](#44-langkah-4--verifikasi-profil-anda)
  - [4.5 Langkah 5 — Amankan Akses](#45-langkah-5--amankan-akses)
- [5. Mengelola Akun & Peran di Akses & Peran](#5-mengelola-akun--peran-di-akses--peran)
  - [5.1 Menambah Akun Admin Baru](#51-menambah-akun-admin-baru)
  - [5.2 Mengubah/Suspend/Hapus User](#52-mengubahsuspendhapus-user)
  - [5.3 Mengelola Role & Permission](#53-mengelola-role--permission)
  - [5.4 Bagian Akun Admin](#54-bagian-akun-admin)
  - [5.5 Bagian Peran dan Izin](#55-bagian-peran-dan-izin)
  - [5.6 Use Case Akses](#56-use-case-akses)
- [6. Setup Sistem Konfigurasi](#6-setup-sistem-konfigurasi)
  - [6.1 Cara Konfigurasi Diorganisasi](#61-cara-konfigurasi-diorganisasi)
  - [6.2 Urutan First-Run yang Disarankan](#62-urutan-first-run-yang-disarankan)
  - [6.3 Menyimpan, Memverifikasi, dan Membuang Perubahan](#63-menyimpan-memverifikasi-dan-membuang-perubahan)
  - [6.4 Ketersediaan (Availability)](#64-ketersediaan-availability)
  - [6.5 Alur Reservasi (Reservation Flow)](#65-alur-reservasi-reservation-flow)
  - [6.6 Kuota & Batas (Quota & Limits)](#66-kuota--batas-quota--limits)
  - [6.7 Formulir (Form dan Tujuan Kunjungan)](#67-formulir-form-dan-tujuan-kunjungan)
  - [6.8 Notifikasi & Otomasi (Notifications & Automation)](#68-notifikasi--otomasi-notifications--automation)
  - [6.9 Konten Publik (Public Content)](#69-konten-publik-public-content)
  - [6.10 Keamanan & Tampilan (Security & Display)](#610-keamanan--tampilan-security--display)
  - [6.11 Resep Tugas](#611-resep-tugas)
  - [6.12 Playbook Salah Konfigurasi](#612-playbook-salah-konfigurasi)
- [7. Operasional Booking (Daftar Reservasi)](#7-operasional-booking-daftar-reservasi)
  - [7.1 Yang Bisa Anda Lakukan](#71-yang-bisa-anda-lakukan)
  - [7.2 Toolbar dan Filter](#72-toolbar-dan-filter)
  - [7.3 Panel Kapasitas dan Kunjungan Terdekat](#73-panel-kapasitas-dan-kunjungan-terdekat)
  - [7.4 Modal Detail Booking](#74-modal-detail-booking)
  - [7.5 Buat Booking Manual](#75-buat-booking-manual)
  - [7.6 Tolak, Jadwal Ulang, dan Konfirmasi Status](#76-tolak-jadwal-ulang-dan-konfirmasi-status)
  - [7.7 Undo, Ekspor, dan Pitfall Umum](#77-undo-ekspor-dan-pitfall-umum)
- [8. Kalender, Email, Log, dan Integrasi](#8-kalender-email-log-dan-integrasi)
  - [8.1 Kalender & Kepadatan (Kalender & Kepadatan)](#81-kalender--kepadatan-kalender--kepadatan)
  - [8.2 Template Email Notifikasi (Template Email Notifikasi)](#82-template-email-notifikasi-template-email-notifikasi)
  - [8.3 Log Aktivitas (Log Aktivitas)](#83-log-aktivitas-log-aktivitas)
  - [8.4 Google Sheets & Script (Google Sheets & Apps Script)](#84-google-sheets--script-google-sheets--apps-script)
- [9. Pencarian Global & Pintasan Keyboard](#9-pencarian-global--pintasan-keyboard)
  - [9.1 Pencarian Global](#91-pencarian-global)
  - [9.2 Pintasan Keyboard](#92-pintasan-keyboard)
- [10. Troubleshooting untuk Pengguna](#10-troubleshooting-untuk-pengguna)
- [11. Istilah Penting](#11-istilah-penting)
- [12. Lampiran](#12-lampiran)
  - [12.1 Peta Izin ke UI](#121-peta-izin-ke-ui)
  - [12.2 Indeks Key Konfigurasi](#122-indeks-key-konfigurasi)
  - [12.3 Referensi Cepat Default](#123-referensi-cepat-default)

</details>


---

## 1. Gambaran Cepat

[↑ Back to TOC](#daftar-isi)

**RAnS Booking** digunakan untuk dua tujuan utama:

| Pengguna | URL | Tujuan |
|---|---|---|
| **Publik / pengunjung** | `/` | Mengajukan permintaan reservasi kunjungan |
| **Staf / admin** | `/buna/` | Meninjau, menyetujui, menolak, membuat, mengubah, dan mengelola reservasi serta konfigurasi |

### 1.1 Apa yang bisa dilakukan admin?

[↑ Back to TOC](#daftar-isi)

Tergantung izin [RBAC](./GLOSSARY.md#rbac-role-based-access-control), admin dapat:

- Melihat dasbor, [KPI](./GLOSSARY.md#kpi), dan daftar reservasi.
- Membuat booking manual.
- Menyetujui / menolak / menyelesaikan / membatalkan / menjadwal ulang booking.
- Mengatur kapasitas, jam operasional, tanggal tutup, dan kebijakan booking.
- Mengedit template email dan konfigurasi sistem.
- Melihat log aktivitas/audit trail.
- Mengelola akun admin, role, [permission](./GLOSSARY.md#permission), dan sesi (**Akses & Peran**).

---

## 2. Akses & Peran

[↑ Back to TOC](#daftar-isi)

### 2.1 Login Admin

[↑ Back to TOC](#daftar-isi)

- Login admin menggunakan **[Google Sign-In](./GLOSSARY.md#oauth--google-sign-in)**.
- Tidak ada password internal aplikasi.
- Akun Google Anda harus **diprovinsi/diizinkan** oleh Super Admin di **Akses & Peran**.

### 2.2 Role Default

[↑ Back to TOC](#daftar-isi)

| Role | Deskripsi |
|---|---|
| **Super Admin** | Akses penuh, termasuk user/role/permission/sesi. Terproteksi. |
| **Administrator** | Akses operasional luas; tidak dapat mengelola role/permission, menghapus user, atau mengelola sesi. |
| **Booking Manager** | Fokus pada operasi booking/kalender/email dan lihat audit. |
| **Viewer** | Pemantauan baca-saja (dashboard/bookings/calendar/emails/config/audit/users/roles/system view). |

> **Catatan:** UI dapat menyembunyikan tombol berdasarkan izin, tetapi [backend](./GLOSSARY.md#backend) tetap memeriksa izin. Ini normal dan aman.

### 2.3 Edit Profil Sendiri

[↑ Back to TOC](#daftar-isi)

Di **Akses & Peran → Akun Admin**, pengguna dapat mengedit **profil sendiri**:

- **Nama tampilan** (*Display Name*)
- **Username**
- **Foto profil** (unggah avatar)

Aturan username:

- Wajib diisi
- 3–32 karakter
- Hanya huruf, angka, titik (`.`), garis bawah (`_`), tanda hubung (`-`)
- Tanpa spasi
- Harus unik (case-insensitive)

> Mengubah profil sendiri tidak memerlukan `users.edit`, tetapi mengubah role/status user lain tetap memerlukan izin terkait.

---

## 3. Orientasi Antarmuka

[↑ Back to TOC](#daftar-isi)

### 3.1 Halaman Publik `/`

[↑ Back to TOC](#daftar-isi)

Yang akan dilihat pengunjung:

- **[Wizard](./GLOSSARY.md#wizard) 4 langkah**: Identitas Diri → Jadwal & [Slot](./GLOSSARY.md#slot) → Rencana Kunjungan → Konfirmasi.
- Panduan kunjungan, info lokasi/kontak, dan strip informasi publik (dari konfigurasi **Konten Publik**).
- Ketersediaan slot mengikuti aturan backend (jam operasional, lead time, kapasitas, tanggal tutup, hari acara khusus, dll.).
- Layar sukses dengan **ID Reservasi**, **Kode Konfirmasi**, tombol kalender/ICS, WhatsApp, dan (jika aktif) Kelola Reservasi.

### 3.2 Portal Admin `/buna`

[↑ Back to TOC](#daftar-isi)

Setelah login, layout utama:

| Area | Fungsi |
|---|---|
| **Header / status [sync](./GLOSSARY.md#sync--synchronize)** | Mode data, status sinkron, refresh, logout, info user login |
| **Kartu KPI** | 4 kartu ringkasan yang bisa di-drag pada tab Reservasi |
| **Tab navigasi** | Modul kerja admin; strip atas desktop, bottom bar mobile |
| **Konten tab** | Tabel/kartu/form per modul |
| **Pencarian global** | Cari booking, navigasi, aksi cepat |
| **[FAB](./GLOSSARY.md#fab-floating-action-button) / toast** | Tombol buat mobile dan toast undo/status |

### 3.3 Anatomi Shell Admin

[↑ Back to TOC](#daftar-isi)

| Area | Yang terlihat | Fungsinya | Catatan |
|---|---|---|---|
| **Header admin** | Area status/aplikasi, identitas login, status sync, refresh/logout | Memastikan lokasi dan kesegaran data | Error sync muncul sebagai banner di bawah header. |
| **Banner demo** | "Mode demo lokal" | Peringatan data hanya lokal browser | Bukan Super Admin nyata; tanpa verifikasi Google/backend. |
| **Banner baca-saja** | "Akses terbatas" | Menjelaskan aksi tersembunyi/dinonaktifkan | Backend tetap menegakkan izin. |
| **Kartu KPI** | 4 kartu di **Daftar Reservasi** | Ringkasan operasional cepat; bisa di-drag untuk urutan | Urutan disimpan di UI; klik kartu pending/status dapat memfilter daftar. |
| **Tab desktop** | Strip tab atas | Pindah modul | Tab tampil tergantung izin. |
| **Bottom bar mobile** | Reservasi, Kalender, **+**, Cari, Lainnya | Navigasi mobile cepat | **+** membuat booking (jika diizinkan). "Lainnya" membuka tab lain dan Logout. |
| **Palette pencarian global** | Overlay pencarian | Lompat ke booking, tab, seksi config, atau aksi | `Ctrl/⌘+K`, `/`, atau `F`. |
| **[Toast](./GLOSSARY.md#toast) undo** | Toast setelah aksi status/reschedule | Jendela undo **8 detik** | Aksi status (setujui/tolak/selesai/tidak hadir/batalkan) dan ubah jadwal butuh konfirmasi dulu; setelah konfirmasi, aksi baru difinalisasi saat countdown selesai atau tombol **X** ditekan. **Urungkan** membatalkan sebelum finalisasi (tanpa API/email) atau mengembalikan status/catatan/jadwal sebelumnya dengan `skipNotification` bila commit sudah berjalan. Aksi berikutnya bisa dilakukan setelah aksi pending selesai. |
| **FAB admin** | Tombol aksi mengambang (mobile) | Buat booking manual | Tersembunyi/dinonaktifkan jika tidak punya `bookings.create`. |

### 3.4 Visibilitas Tab dan Izin

[↑ Back to TOC](#daftar-isi)

Tab yang tampil dihitung dari izin Anda. Jika tidak ada tab yang diizinkan, aplikasi kembali ke Reservasi.

| Tab (UI) | Tampil jika | Gate izin utama di dalam tab |
|---|---|---|
| **Daftar Reservasi** | `bookings.view` | Buat perlu `bookings.create`; approve/decline/cancel/complete perlu izin booking terkait; reschedule perlu `bookings.reschedule`; export perlu `bookings.export`. |
| **Kalender & Kepadatan** | `calendar.view` | Tulis kalender/blokir tanggal baca-saja kecuali punya **kedua** `calendar.manage` dan `config.edit` (blokir tanggal mengubah config). |
| **Template Email Notifikasi** | `emails.view` | Simpan template perlu `config.edit`; kirim uji perlu `emails.send_test`. |
| **Log Aktivitas** | `audit.view` | Ekspor [CSV](./GLOSSARY.md#csv) perlu `audit.export`. |
| **Akses & Peran** | `users.view` atau `roles.view` | Aksi user perlu `users.*`; aksi role perlu `roles.*`; sesi perlu `system.manage_sessions`. |
| **Konfigurasi Sistem** | `config.view` | Simpan perlu `config.edit`; aksi integrasi tertentu bisa juga perlu `config.manage_integrations` atau `calendar.manage`. |
| **Google Sheets & Script** | `system.view` atau `config.manage_integrations` | Simpan webhook/spreadsheet perlu `config.edit` / `config.manage_integrations` sesuai kebutuhan. |

### 3.5 Draft Konfigurasi Bersama

[↑ Back to TOC](#daftar-isi)

Config, Template Email, dan Sheets memakai **satu draft** dalam sesi admin. Ini praktis, tapi Anda harus paham efek Simpan dan Batal.

| Aksi | Yang sebenarnya terjadi | Hasil yang diharapkan | Waspada |
|---|---|---|---|
| **Simpan** | Menormalisasi dan menyimpan **seluruh draft config aktif**, termasuk perubahan di subtab config lain, Email, atau Sheets. | Read-back backend mengonfirmasi nilai tersimpan; pesan sukses menunjukkan lokasi simpan (Spreadsheet / server lokal / browser lokal). | Jangan mengira hanya subtab saat ini yang tersimpan. |
| **Batal** | Membuang perubahan draft yang belum disimpan dengan reset ke config tersinkron/kanonik terakhir. | Semua field belum tersimpan di draft bersama kembali seperti semula. | Bisa membuang edit di subtab config lain atau Email/Sheets. |
| **Simpan terverifikasi** | `save_config` mengembalikan nilai yang dibaca ulang dari storage. | Anda bisa percaya state tersimpan. | Jika simpan tidak terverifikasi, anggap belum tersimpan. |
| **Refresh/sync** | Refresh latar belakang memperbarui config kanonik. | [Draft](./GLOSSARY.md#draft-shared-config-draft) bersih mengadopsi config terbaru; draft kotor mempertahankan edit lokal. | Perhatikan peringatan perubahan belum disimpan sebelum keluar. |

---

## 4. Onboarding Admin Pertama (Contoh: bookings@rumahanaksurga.com)

[↑ Back to TOC](#daftar-isi)

Skenario ini mengasumsikan SysAdmin sudah menyiapkan Google OAuth, [Apps Script](./GLOSSARY.md#apps-script-gas), [webhook](./GLOSSARY.md#webhook), dan `BOOTSTRAP_SUPERADMIN_EMAIL` ke akun Workspace yang dikontrol (contoh handover: `bookings@rumahanaksurga.com`; default kode: `ransbookingsystem@gmail.com`).

```mermaid
flowchart TD
  A[Buka /buna] --> B[Login Google<br/>akun terprovisi]
  B --> C{Login berhasil?}
  C -- Tidak --> D[Cek OAuth/client/origin<br/>provisioning, status akun]
  D --> B
  C -- Ya --> E[Cek koneksi backend/webhook]
  E --> F{Ping/sync OK?}
  F -- Tidak --> G[Perbaiki webhook URL / deploy / izin]
  G --> E
  F -- Ya --> H[Verifikasi profil di Akses & Peran]
  H --> I[Tambah user dan tetapkan role]
  I --> J[Tinjau config, template, dan keamanan]
  J --> K[Siap operasi harian]
```

### 4.1 Langkah 1 — Buka Portal Admin

[↑ Back to TOC](#daftar-isi)

1. Buka `https://<domain-anda>/buna`.
2. Pastikan halaman login admin tampil.

### 4.2 Langkah 2 — Login Google

[↑ Back to TOC](#daftar-isi)

1. Klik **Continue with Google**.
2. Pilih akun **`bookings@rumahanaksurga.com`** (atau akun terprovisi).
3. Jika berhasil, Anda masuk ke dashboard admin.

### 4.3 Langkah 3 — Cek Koneksi Backend

[↑ Back to TOC](#daftar-isi)

1. Lihat indikator status sinkron di header.
2. Jika ada error webhook, buka **Google Sheets & Script** atau panel koneksi di login.
3. Pastikan URL `/exec` benar dan tes ping berhasil.

### 4.4 Langkah 4 — Verifikasi Profil Anda

[↑ Back to TOC](#daftar-isi)

1. Buka tab **Akses & Peran**.
2. Di **Akun Admin**, cari baris dengan badge **Akun Anda**.
3. Klik **Edit profil**.
4. Isi **Nama tampilan** dan **Username**.
5. Klik **Simpan**.

**Contoh:**

| Field | Contoh |
|---|---|
| Nama tampilan | `Booking RAnS` |
| Username | `booking.rans` |

### 4.5 Langkah 5 — Amankan Akses

[↑ Back to TOC](#daftar-isi)

- Pastikan Anda login sebagai Super Admin yang benar.
- Jangan bagikan akun Super Admin untuk operasi harian.
- Tambahkan user lain dengan role yang sesuai (lihat bagian berikut).

---

## 5. Mengelola Akun & Peran di Akses & Peran

[↑ Back to TOC](#daftar-isi)

Tab ini adalah pusat kontrol akses. Hanya role dengan izin `users.*`, `roles.*`, dan `system.manage_sessions` yang tepat dapat mengelolanya penuh.

### 5.1 Menambah Akun Admin Baru

[↑ Back to TOC](#daftar-isi)

1. Buka **Akses & Peran**.
2. Di **Akun Admin**, klik aksi tambah user.
3. Isi formulir.
4. Simpan.

| Field | Contoh | Aturan / catatan | Hasil yang diharapkan |
|---|---|---|---|
| **Email Google** | `koordinator@rumahanaksurga.com` | Harus akun Google yang bisa login. | Akun bisa autentikasi via Google Sign-In. |
| **Nama tampilan** | `Koordinator Kunjungan` | Wajib. | Tampil di UI admin dan konteks audit. |
| **Username** | `koordinator.kunjungan` | Wajib, unik (case-insensitive), 3–32 karakter, huruf/angka/`.`/`_`/`-`, tanpa spasi. | Handle stabil untuk identifikasi internal. |
| **Role** | `Booking Manager` | Pilih role least-privilege. | Menentukan tab terlihat dan aksi yang diizinkan. |
| **Status** | `Active` / `Suspended` | Suspended tidak bisa akses; sesi aktif dicabut. | Kontrol akses langsung. |

### 5.2 Mengubah/Suspend/Hapus User

[↑ Back to TOC](#daftar-isi)

| Aksi | Siapa yang bisa | Yang terjadi | Gunakan saat |
|---|---|---|---|
| **Edit profil sendiri** | Admin terautentikasi pada baris sendiri | Bisa edit Nama tampilan & Username saja. | Koreksi nama/handle. |
| **Ubah role user lain** | `users.assign_roles` (dan izin edit user terkait) | Role berlaku pada request terotorisasi berikutnya; sesi aktif bisa dicabut sesuai kebijakan. | Promosi/demosi tanggung jawab. |
| **Suspend / Aktifkan** | `users.suspend` | Akun suspended tidak bisa akses; sesi aktif dicabut. | Cuti sementara, respons insiden. |
| **Cabut sesi** | `system.manage_sessions` | Memaksa logout sesi aktif. | Perangkat hilang, aktivitas mencurigakan, pembersihan setelah ubah role. |
| **Hapus** | `users.delete` | Menghapus akun admin. | Akun tidak diperlukan lagi. |

**Proteksi:** Super Admin aktif terakhir tidak bisa dihapus, diturunkan, atau disuspend. Role sistem terproteksi tidak bisa dihapus.

### 5.3 Mengelola Role & Permission

[↑ Back to TOC](#daftar-isi)

1. Buka bagian **Peran & Izin**.
2. Buat role kustom atau edit role non-sistem (sesuai kebijakan).
3. Centang permission yang diperlukan.
4. Simpan.

| Tipe role | Bisa edit permission? | Bisa hapus? | Catatan |
|---|---|---|---|
| **Super Admin** | Terproteksi/sistem | Tidak | Selalu punya akses penuh. |
| **Administrator / Booking Manager / Viewer** | Role sistem (tergantung kebijakan) | Tidak (sistem) | Gunakan sebagai baseline; buat role kustom untuk least-privilege. |
| **Custom role** | Ya, jika punya `roles.edit` / `roles.assign_permissions` | Ya, jika punya `roles.delete` dan role tidak terpakai/terproteksi | Terbaik untuk peran operasional spesifik. |

### 5.4 Bagian Akun Admin

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengelola siapa yang bisa login ke `/buna`, role-nya, dan status aktifnya.

| Area UI | Yang dikontrol | Hasil yang diharapkan |
|---|---|---|
| **Header Akun Admin** | Judul bagian, tooltip info, refresh | Memuat ulang user/role terbaru. |
| **Form tambah akun** | Membuat akun admin terprovisi | User baru bisa login Google dan menerima izin role. |
| **Tabel/kartu user** | Melihat dan bertindak pada akun | Edit, suspend, revoke, delete tergantung izin. |

**Field-by-field (Buat / Edit akun):**

| Field (UI) | Fungsinya | Aturan / opsi | Waspada |
|---|---|---|---|
| **Email Google** | Kunci identitas untuk pemetaan Google Sign-In | Email valid; sebaiknya akun Google asli. | Email salah memblokir login. |
| **Nama tampilan** | Nama yang mudah dibaca | Wajib. | Digunakan di UI/audit. |
| **Username** | Handle internal | 3–32 karakter, `[a-zA-Z0-9._-]`, unik case-insensitive. | Spasi/karakter khusus ditolak. |
| **Role** | Penetapan role RBAC | Role default/kustom. | Perubahan role berlaku pada request terotorisasi berikutnya. |
| **Status** | Active/Suspended | Suspended mencabut akses. | Jangan suspend Super Admin aktif terakhir. |

### 5.5 Bagian Peran dan Izin

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mendefinisikan bundel permission yang dapat digunakan ulang.

| Area UI | Yang dikontrol | Hasil yang diharapkan |
|---|---|---|
| **Daftar Peran & Izin** | Pilih role untuk inspeksi/edit | Menampilkan deskripsi role dan grup permission. |
| **Grup permission** | Kapabilitas granular | Backend menegakkan tiap permission pada aksi API. |
| **Buat/Edit/Hapus role** | Siklus hidup role kustom | Role least-privilege untuk pekerjaan spesifik. |

**Grup permission (katalog saat ini):**

| Grup | Permission | Penggunaan umum |
|---|---|---|
| **Dashboard** | `dashboard.view` | Lihat ringkasan admin. |
| **Bookings** | `bookings.view/create/edit/approve/decline/cancel/complete/reschedule/export` | Operasi reservasi. |
| **Calendar** | `calendar.view`, `calendar.manage` | Visibilitas kalender dan tes/sync; blokir tanggal tetap perlu `config.edit`. |
| **Email** | `emails.view`, `emails.send_test` | Lihat template dan kirim uji. |
| **Configuration** | `config.view`, `config.edit`, `config.manage_integrations` | Pengaturan sistem dan integrasi. |
| **Activity Logs** | `audit.view`, `audit.export` | Tinjau audit dan ekspor CSV. |
| **User Management** | `users.view/create/edit/suspend/delete/assign_roles` | Siklus hidup akun admin. |
| **Role Management** | `roles.view/create/edit/delete/assign_permissions` | Siklus hidup role. |
| **System** | `system.view`, `system.manage_sessions` | Status sistem dan pencabutan sesi. |

### 5.6 Use Case Akses

[↑ Back to TOC](#daftar-isi)

| Skenario | Setup yang disarankan | Hasil yang diharapkan |
|---|---|---|
| **Onboard Booking Manager** | Buat user, tetapkan `Booking Manager`, Active. | Bisa kelola booking/kalender/email tapi tidak bisa ubah role/user/sesi sistem. |
| **Relawan sementara** | Buat role kustom dengan permission minimum yang diperlukan; suspend saat selesai. | Paparan minimal, offboarding mudah. |
| **Handover Super Admin** | Provision Super Admin baru, verifikasi login, lalu demote/hapus akun lama hanya setelah ada Super Admin aktif lain. | Tidak terkunci. |
| **Auditor baca-saja** | Role `Viewer`. | Bisa inspeksi data/log; tidak bisa mengubah state operasional. |

---

## 6. Setup Sistem Konfigurasi

[↑ Back to TOC](#daftar-isi)

Buka **Konfigurasi Sistem**. Ini adalah pusat aturan operasional untuk ketersediaan, alur reservasi, kebijakan formulir, notifikasi, konten publik, dan keamanan/tampilan.

### 6.1 Cara Konfigurasi Diorganisasi

[↑ Back to TOC](#daftar-isi)

| Sub-tab (UI) | Tujuan | Mempengaruhi publik `/`? | Mempengaruhi admin `/buna`? |
|---|---|---|---|
| **Ketersediaan** | Kapan dan berapa banyak pengunjung bisa booking | Ya — slot, tanggal tutup, hari acara | Ya — kalender/kapasitas/override |
| **Alur Reservasi** | Persetujuan, aturan status, self-service, penyelesaian | Ya — status booking dan self-service | Ya — tombol aksi dan transisi yang valid |
| **Kuota & Batas** | [Lead time](./GLOSSARY.md#lead-time), kuota, prefiks kode | Ya — ketersediaan slot/hari dan kode booking | Ya — peringatan override admin |
| **Formulir** | Tujuan kunjungan dan kebijakan field form | Ya — field wizard dan validasi | Ya — validasi booking manual |
| **Notifikasi & Otomasi** | Event email, pengingat, terima kasih, kalender | Tidak langsung (email self-service/pembatalan) | Ya — notifikasi, sinkron kalender, otomasi |
| **Konten Publik** | Banner, hero, link, panduan, profil/kontak | Ya — konten terlihat dan {{bookingURL}} | Ya — email kontak untuk alert admin |
| **Keamanan & Tampilan** | Sesi, consent, retensi, format | Tidak langsung (consent/version, tampilan format) | Ya — [TTL](./GLOSSARY.md#ttl-time-to-live) sesi, retensi audit, format |

### 6.2 Urutan First-Run yang Disarankan

[↑ Back to TOC](#daftar-isi)

> **Contoh di bawah adalah nilai sampel, bukan default pabrik.** Lihat [12.3 Referensi Cepat Default](#123-referensi-cepat-default) untuk default aktual.

1. **Konten Publik → Profil & Kontak** — set nama organisasi, alamat, WhatsApp, dan email kontak admin. Ini juga memberi makan notifikasi dan template kalender/event.
2. **Ketersediaan** — hari operasional, jam default, override per hari, istirahat, tanggal tutup, hari acara khusus.
3. **Kuota & Batas** — lead time, kapasitas slot/hari, override admin, prefiks booking/konfirmasi.
4. **Alur Reservasi** — persetujuan manual/otomatis, aturan ubah jadwal, self-service, aturan transisi status, auto-approve kondisional, mode penyelesaian.
5. **Formulir** — tujuan kunjungan dan kebijakan formulir pengunjung.
6. **Notifikasi & Otomasi** — event pengunjung/admin, pengingat/terima kasih, sinkron kalender.
7. **Konten Publik** — banner, hero, template WhatsApp, link, panduan.
8. **Keamanan & Tampilan** — timeout sesi, versi consent, retensi audit, format tanggal/jam/timezone.

### 6.3 Menyimpan, Memverifikasi, dan Membuang Perubahan

[↑ Back to TOC](#daftar-isi)

| Kontrol (UI) | Perilaku | Hasil yang diharapkan | Waspada |
|---|---|---|---|
| **Simpan** | Menyimpan seluruh draft config yang sudah dinormalisasi. | Sukses hanya setelah read-back backend terverifikasi. | Menyimpan perubahan dari semua subtab config, dan juga draft bersama yang dipakai Email/Sheets. |
| **Batal** | Membuang perubahan draft yang belum disimpan. | Kembali ke config tersinkron/kanonik terakhir. | Membuang edit belum tersimpan di semua subtab dalam draft bersama. |
| **Ada perubahan yang belum disimpan** | Peringatan perubahan belum disimpan. | Pengingat sebelum navigasi/kehilangan data. | Jangan keluar atau refresh dengan asumsi auto-save. |
| **Mode hanya-baca** | Akun baca-saja. | Input/aksi dinonaktifkan. | Anda bisa inspeksi tapi tidak bisa simpan. |

**Pesan status:**

| Pesan | Arti |
|---|---|
| `Konfigurasi tersimpan ke Google Spreadsheet.` | Tersimpan di mode webhook/GAS. |
| `Konfigurasi tersimpan ke server lokal.` | Tersimpan di mode Express API lokal. |
| `Konfigurasi tersimpan secara lokal di browser ini...` | Tersimpan di mode demo lokal browser saja. |
| `Konfigurasi gagal disimpan...` | Simpan gagal; cek error sync/banner dan coba lagi. |

### 6.4 Ketersediaan (Availability)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** menentukan kapan pengunjung bisa booking, bagaimana slot dibuat, dan kapan tanggal/waktu ditutup.  
**Mempengaruhi publik:** pemilih slot, tanggal/waktu tidak tersedia, perilaku hari acara.  
**Mempengaruhi admin:** kapasitas kalender, blok tanggal, peringatan override.

**Ringkasan kartu:**

| Kartu (UI) | Yang dikontrol | Gunakan saat | Hasil yang diharapkan |
|---|---|---|---|
| **Interval Slot & Jam Operasional Default** | Panjang slot, buka/tutup default, horizon booking | Mengatur jam normal | Slot dibuat dari jadwal default. |
| **Hari & Jam Operasional per Hari** | Hari buka dan jam per hari | Jam berbeda per hari/minggu | Form publik hanya menawarkan hari/jam buka. |
| **Waktu Istirahat Harian** | Rentang waktu blokir harian | Makan siang/istirahat/ibadah | Slot yang tumpang tindih tidak tersedia. |
| **Kebijakan Waktu Blokir** | Override waktu blokir | Pengecualian khusus admin/publik | Override terkontrol dengan peringatan. |
| **Tanggal Libur & Pengecualian** | Blokir sehari penuh dan blokir waktu tanggal tertentu | Libur, penutupan, blokir parsial | Pengunjung tidak bisa booking tanggal/waktu terblokir. |
| **Hari Acara Khusus** | Tanggal acara, sehari penuh atau periode waktu | HUT, Maulid, Lebaran, event internal | Aturan acara menimpa perilaku tujuan/slot normal. |
| **Pola Tanggal Berulang** | Aturan blokir berulang | Rapat bulanan, penutupan rutin | Tanggal yang cocok otomatis terblokir. |

#### 6.4.1 Interval Slot & Jam Operasional Default

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Durasi Interval Slot Kunjungan** | Panjang tiap slot kunjungan. | 30 / 45 / 60 / 90 menit. Default: 60. | Mengubah ini membentuk ulang slot dan bisa memengaruhi saran kapasitas. |
| **Jam Buka (Default)** | Waktu buka default. | HH:mm. Default: 09:00. | Dipakai saat hari tidak punya override per hari. |
| **Jam Selesai (Default)** | Waktu tutup default. | HH:mm. Default: 19:30. | Harus lebih lambat dari jam buka. |
| **Batas Pilih Tanggal (hari ke depan)** | Horizon booking maju maksimum di wizard publik. | 1–365 hari. Default: 90. | Terlalu kecil membatasi perencanaan; terlalu besar menambah perubahan jauh ke depan. |

**Gunakan saat:** mengatur jadwal dasar.  
**Hasil yang diharapkan:** wizard publik menampilkan slot pada interval terpilih antara jam default, sampai batas hari ke depan.

#### 6.4.2 Hari & Jam Operasional per Hari

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Hari buka kunjungan** | Toggle hari buka. | Tombol Min–Sab. Default: semua hari buka. | Hari tutup tidak bisa dibooking pengunjung. |
| **Jam buka / Jam selesai (per hari)** | Jam khusus per hari. | HH:mm; default ke jam global. | Rentang tidak valid menampilkan error; edit sementara diizinkan. |
| **Pakai default** | Menghapus jam khusus per hari. | Per hari buka. | Hari kembali ke jam default global. |
| **Reset semua ke jam default** | Menghapus semua override per hari. | Semua hari buka. | Berguna setelah penyederhanaan jadwal. |

**Gunakan saat:** akhir pekan/Jumat punya jam berbeda, atau hari tertentu tutup.  
**Hasil yang diharapkan:** hanya hari buka yang tersedia; tiap hari buka memakai jam khusus atau default.

#### 6.4.3 Waktu Istirahat Harian

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan Waktu Istirahat Harian** | Saklar utama blokir istirahat harian. | On/Off. Default: On. | Off mengabaikan semua blokir istirahat harian. |
| **Label** | Nama istirahat. | Teks, mis. "Istirahat Sore". | Jaga agar jelas; tampil di konteks admin. |
| **Mulai / Selesai** | Rentang waktu istirahat. | Opsi HH:mm berdasarkan jam operasional/interval. | Harus rentang valid di dalam jadwal operasional. |
| **Tambah** | Menambah blokir istirahat. | — | Overlap/rentang tidak valid ditolak dengan error. |
| **Hapus** | Menghapus blokir istirahat. | Dialog konfirmasi + undo toast. | Ikuti logika config saat ini. |

**Gunakan saat:** istirahat makan siang, istirahat staf/ibadah, waktu ruang tidak tersedia rutin.  
**Hasil yang diharapkan:** slot yang tumpang tindih dengan istirahat tidak bisa dibooking.

#### 6.4.4 Kebijakan Waktu Blokir

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Izinkan reservasi pada waktu blokir slot** | Mengaktifkan override untuk blokir waktu slot. | Off default. | **Tidak** meng-override tanggal diblokir, hari non-operasional, atau slot lewat. |
| **Siapa yang boleh override waktu blokir** | Aktor yang boleh override. | `Tidak ada`, `Publik saja`, `Admin (/buna) saja`, `Publik & Admin`. Default: Admin. | Override admin hanya berlaku untuk alur `/buna` terautentikasi. |
| **Peringatan slot waktu blokir** | Tampilan peringatan kontekstual. | Selalu tampil saat override digunakan. | Bukan toggle; pengguna/admin harus melihat peringatan. |
| **Tetap terapkan kuota per slot** | Pertahankan kuota slot saat override. | Off default. | Off mengizinkan booking melebihi kapasitas slot pada slot blokir yang di-override. |
| **Tetap terapkan kuota harian** | Pertahankan kuota harian saat override. | Off default. | Off mengizinkan bypass cap harian pada slot blokir yang di-override. |

**Gunakan saat:** sesekali perlu booking di atas jam istirahat untuk kasus khusus.  
**Hasil yang diharapkan:** aktor terpilih bisa memilih slot terblokir, dengan peringatan; perilaku kuota mengikuti toggle.

#### 6.4.5 Tanggal Libur & Pengecualian

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan Tanggal Libur & Pengecualian** | Saklar utama blokir tanggal penuh dan waktu tertentu. | On default. | Off mengabaikan semua entri di kartu ini. |
| **Blokir tanggal penuh: Tanggal** | Tanggal yang ditutup seharian. | Date. | Blokir penuh mencegah booking publik normal. |
| **Blokir tanggal penuh: Alasan** | Label alasan. | Teks, opsional. | Membantu admin memahami alasan tutup. |
| **Tambah (sehari penuh)** | Menambah blokir penuh. | — | Penanganan duplikat mengikuti validasi UI. |
| **Blokir waktu pada tanggal tertentu** | Blokir parsial hari. | Tanggal, mulai, selesai, alasan. | Gunakan untuk rapat/maintenance yang hanya memengaruhi sebagian hari. |
| **Hapus** | Menghapus entri blokir. | Perilaku konfirmasi/undo di UI. | Menghapus membuka kembali tanggal/waktu jika tidak ada aturan lain yang memblokir. |

**Gunakan saat:** libur nasional, event internal, renovasi, penutupan parsial.  
**Hasil yang diharapkan:** pengunjung tidak bisa memilih tanggal/waktu terblokir; kalender menampilkan penutupan.  
**Waspada konflik tanggal:** tanggal yang sudah dipakai di Hari Acara Khusus atau sudah punya blokir waktu tanggal tertentu tidak bisa ditambah sebagai libur sehari penuh (dan sebaliknya). Tanggal yang cocok dengan Pola Tanggal Berulang juga ditolak.

#### 6.4.6 Hari Acara Khusus

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan Hari Acara Khusus** | Saklar utama. | On default. | Off membuat tanggal acara berperilaku seperti hari biasa. |
| **Tanggal acara** | Tanggal event. | Date wajib. | Satu aturan event per tanggal (deterministik). |
| **Nama acara** | Label publik/admin. | Teks wajib. | Jaga agar jelas; pengunjung melihatnya. |
| **Cakupan acara** | Sehari penuh atau periode waktu. | `Sepenuh hari` / `Periode waktu`. Default: sehari penuh. | Sehari penuh memblokir kunjungan biasa seharian; periode waktu hanya memblokir jendela acara. |
| **Jam mulai/selesai acara** | Jendela acara. | Wajib untuk periode waktu. | Mulai harus sebelum selesai. |
| **Tujuan kunjungan acara** | Tujuan yang dikunci/ditetapkan untuk acara. | Tujuan kunjungan terpublikasi. | Harus ada dan terpublikasi. |
| **Deskripsi (opsional)** | Info singkat. | Teks. | Ditampilkan ke pengunjung sebagai konteks. |
| **Publish/Unpublish** | Visibilitas/keaktifan perilaku publik. | Toggle. | Event draft/unpublished diabaikan. |
| **Edit / Hapus** | Kelola aturan. | — | Hapus menghilangkan aturan khusus. |

**Gunakan saat:** HUT RAnS, Maulid, Lebaran, atau event internal terbatas waktu.  
**Hasil yang diharapkan:** `full_day` mengunci tujuan ke acara seharian; `time_window` hanya mencadangkan jendela terpilih untuk tujuan acara.  
**Waspada konflik tanggal:** tanggal acara tidak bisa bentrok dengan tanggal libur sehari penuh atau pola tanggal berulang. Acara sepenuh hari juga tidak bisa dipakai pada tanggal yang sudah punya blokir waktu tertentu.

#### 6.4.7 Pola Tanggal Berulang

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan Pola Tanggal Berulang** | Saklar utama. | On default. | Off mengabaikan semua aturan berulang. |
| **Jenis Pola** | Tipe aturan. | "Tanggal tertentu setiap bulan" atau "Pola minggu + hari". | Pilih sesuai pola nyata. |
| **Alasan** | Label aturan. | Teks wajib. | Digunakan di daftar admin. |
| **Tanggal (1-31)** | Aturan hari-bulan. | 1–31. | Bulan tanpa tanggal tersebut dilewati. |
| **Minggu ke / Hari** | Aturan weekday ke-N. | 1-4/terakhir + hari. | Berguna untuk penutupan "Senin pertama" dll. |
| **Berlaku pada bulan** | Filter bulan opsional. | Chip Jan–Des. | Kosong berarti setiap bulan. |
| **Tambah Aturan Berulang** | Menambah aturan. | — | Aturan tidak valid menampilkan error. |
| **Hapus aturan** | Menghapus aturan. | Dialog konfirmasi + undo. | Tanggal berhenti terblokir otomatis oleh aturan itu. |

**Gunakan saat:** rapat bulanan, maintenance rutin, jadwal keagamaan/komunitas berulang.  
**Hasil yang diharapkan:** setiap tanggal yang cocok terblokir otomatis kecuali aturan dinonaktifkan/dihapus.  
**Waspada konflik tanggal:** saat admin menambah libur sehari penuh, blokir waktu tanggal tertentu, atau hari acara khusus, tanggal yang sudah cocok dengan pola berulang akan ditolak agar tidak membingungkan.

---

### 6.5 Alur Reservasi (Reservation Flow)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengontrol bagaimana booking disetujui, diubah, dikelola mandiri, ditransisikan, auto-approve kondisional, dan diselesaikan.  
**Mempengaruhi publik:** status booking awal, kemampuan self-service, perilaku batal/jadwal ulang.  
**Mempengaruhi admin:** tombol aksi yang valid dan notifikasi/efek samping.

**Ringkasan kartu:**

| Kartu (UI) | Yang dikontrol | Gunakan saat | Hasil yang diharapkan |
|---|---|---|---|
| **Alur Persetujuan & Perubahan Jadwal** | Persetujuan manual/otomatis dan izin ubah jadwal admin | Menetapkan kebijakan persetujuan | Booking baru menjadi pending atau approved sesuai konfigurasi. |
| **Layanan Mandiri Publik** | Lookup/batal/jadwal ulang publik dengan ID + kode konfirmasi | Mengizinkan pengunjung mengelola booking sendiri | Pengunjung hanya bisa aksi yang diizinkan. |
| **Aturan Transisi Status** | Kewajiban alasan dan kebijakan batal-approved | Disiplin audit/kontrol | Admin wajib isi alasan atau diblokir dari transisi tertentu. |
| **Auto-approve Kondisional** | Aturan auto-approve kondisional | Menyetujui otomatis booking risiko rendah | Booking yang cocok auto-approve meski mode dasar manual. |
| **Penyelesaian Reservasi** | Penyelesaian manual/otomatis | Penutupan pasca-kunjungan dan timing terima kasih | Kunjungan approved menjadi completed sesuai kebijakan. |

#### 6.5.1 Alur Persetujuan & Perubahan Jadwal

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Alur Persetujuan Reservasi** | Mode persetujuan dasar. | **Persetujuan Manual** / **Konfirmasi Otomatis**. Default: Manual. | Auto-confirm tetap memerlukan validitas slot/kuota/aturan. |
| **Izin Ubah Jadwal saat Pending** | Admin boleh reschedule booking pending. | Off default. | Email perubahan jadwal hanya terkirim jika jadwal benar-benar berubah. |
| **Izin Ubah Jadwal saat Disetujui** | Admin boleh reschedule booking approved. | Off default. | Event kalender diperbarui saat sinkron aktif. |

#### 6.5.2 Layanan Mandiri Publik

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan layanan mandiri publik** | Saklar utama self-service publik. | Off default. | Saat off, pengunjung tidak bisa self-manage meski sub-toggle on. |
| **Izinkan pembatalan publik** | Pengunjung bisa batalkan booking sendiri. | On default di policy, efektif hanya saat master on. | Aturan status/kebijakan tetap berlaku. |
| **Izinkan ubah jadwal publik** | Pengunjung bisa reschedule ke slot tersedia. | On default di policy, efektif hanya saat master on. | Kapasitas, lead time, dan aturan publik tetap divalidasi. |

#### 6.5.3 Aturan Transisi Status

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Wajib Alasan saat Menolak** | Wajibkan alasan penolakan. | Off default. | Membantu audit dan konteks email penolakan. |
| **Wajib Alasan saat Membatalkan** | Wajibkan alasan pembatalan. | Off default. | Berguna untuk jejak operasional. |
| **Izinkan Batalkan Reservasi Disetujui** | Izinkan/blokir pembatalan booking approved. | On default. | Nonaktifkan untuk mencegah pembatalan tidak sengaja pada jadwal terkonfirmasi. |

#### 6.5.4 Auto-approve Kondisional

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan auto-approve kondisional** | Mengaktifkan auto-approve kondisional. | Off default. | Bisa auto-approve meski mode dasar manual. |
| **Batas Maks. Jumlah Pengunjung (opsional)** | Syarat jumlah pengunjung maks. | Kosong = tanpa batas. | Semua syarat terpilih harus cocok. |
| **Batasi Tujuan Kunjungan (opsional)** | ID tujuan yang diizinkan. | Kosong = semua tujuan. | Menggunakan ID tujuan; label tampil di UI. |
| **Batasi Hari Kunjungan (opsional)** | Hari yang diizinkan. | Kosong = semua hari. | Hari non-operasional bisa dipilih sebagai syarat tapi ketersediaan normal tetap berlaku. |

#### 6.5.5 Penyelesaian Reservasi

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Mode Penyelesaian Kunjungan** | Penyelesaian manual atau otomatis. | Otomatis default. | Hanya booking **Approved** yang auto-complete. |
| **Penyelesaian Manual** | Admin klik Selesai. | Opsi. | Terima kasih terkirim saat selesai jika eligible. |
| **Penyelesaian Otomatis** | Auto-complete setelah akhir kunjungan + grace. | Opsi. | Grace/delay terima kasih diatur di Notifikasi & Otomasi. |

### 6.6 Kuota & Batas (Quota & Limits)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengontrol lead time booking, kapasitas slot/hari, pengecualian override admin, dan prefiks kode booking.  
**Mempengaruhi publik:** apakah slot/tanggal bisa dipilih.  
**Mempengaruhi admin:** kemampuan override dengan peringatan.

#### 6.6.1 Batas Waktu & Kuota

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Minimal Waktu Pemesanan (Jam)** | Lead time minimum sebelum kunjungan. | Opsi 0–168 jam. Default: 12. | 0 berarti tanpa minimum; slot dekat bisa dibooking. |
| **Pengecualian admin: lewati batas minimal waktu** | Admin bisa bypass lead time. | Off default. | Hanya `/buna` terautentikasi; peringatan tampil saat digunakan. |
| **Maks. Pengunjung per Slot** | Maks tamu dalam satu slot. | 1–50. Default: 10. | Mengubahnya bisa auto-adjust saran maks harian di UI. |
| **Pengecualian admin: lewati kuota per slot** | Admin bisa melebihi cap slot. | Off default. | Peringatan tampil; publik tidak terpengaruh. |
| **Maks. Pengunjung per Hari** | Total tamu per hari. | 1–100. Default: 25. | UI menyarankan `slot tersedia × maxVisitorsPerSlot`. |
| **Pengecualian admin: lewati kuota harian** | Admin bisa melebihi cap harian. | Off default. | Gunakan hemat; bisa membebani operasi. |

#### 6.6.2 Kode Reservasi & Konfirmasi

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Awalan Kode Reservasi** | Prefiks ID booking. | Maks 6 karakter, uppercase. Default: `RANS`. | Mengubahnya memengaruhi kode baru, bukan record lama. |
| **Awalan Kode Konfirmasi** | Prefiks kode konfirmasi. | Maks 6 karakter, uppercase. Default: `KNF`. | Kode konfirmasi dipakai di self-service publik. |

### 6.7 Formulir (Form dan Tujuan Kunjungan)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mendefinisikan tujuan kunjungan yang bisa dipilih pengunjung dan field mana yang wajib/opsional/tersembunyi.  
**Mempengaruhi publik:** langkah wizard "Rencana Kunjungan".  
**Mempengaruhi admin:** validasi booking manual mengikuti aturan inti yang sama.

#### 6.7.1 Tujuan Utama Kunjungan

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Label Tujuan** | Nama tampilan. | Teks. | Buat ramah pengunjung. |
| **Deskripsi (opsional)** | Penjelasan singkat. | Teks; UI memperingatkan jika < 10 karakter saat diisi. | Deskripsi jelas meningkatkan akurasi pemilihan. |
| **Urutan (drag/angka)** | Urutan tampil. | 0 = pertama. | Handle drag dan input angka sama-sama bekerja. |
| **Published/Unpublished** | Visibilitas di form publik. | Toggle. | Tujuan unpublished tersembunyi dari publik; ID booking lama tetap terbaca. |
| **Min. Pengunjung** | Minimum pengunjung untuk tujuan. | Angka opsional. | Divalidasi di publik/admin/backend. |
| **Maks. Pengunjung** | Maksimum pengunjung untuk tujuan. | Angka opsional. | Tidak boleh di bawah min saat normalisasi. |
| **Mode Persetujuan Tujuan** | Override persetujuan per tujuan. | `Ikuti mode global` / `Manual` / `Otomatis disetujui`. Default: inherit. | Aturan auto-approve kondisional tetap bisa menyetujui saat cocok. |
| **Wajib isi organisasi/komunitas** | Memaksa field organisasi untuk tujuan ini. | Checkbox. | Menimpa kebijakan form umum untuk tujuan ini. |
| **Wajib isi catatan/donasi** | Memaksa field catatan/donasi. | Checkbox. | Menimpa kebijakan form umum untuk tujuan ini. |
| **Instruksi khusus tujuan (opsional)** | Teks bantuan ekstra. | Textarea. | Bagus untuk syukuran/medis/grup besar. |
| **Tambah / Hapus** | Tambah/hapus tujuan. | Dialog konfirmasi hapus. | Minimal satu tujuan harus ada; booking lama menyimpan ID tujuan tersimpan. |

#### 6.7.2 Kebijakan Formulir Kunjungan

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Field Organisasi / Komunitas (Form Publik)** | Kebijakan umum field organisasi. | `Opsional` / `Wajib diisi` / `Disembunyikan`. Default: opsional. | "Wajib organisasi" per tujuan tetap bisa memaksa. |
| **Field Catatan / Donasi (Form Publik)** | Kebijakan umum field catatan donasi. | `Opsional` / `Wajib diisi` / `Disembunyikan`. Default: opsional. | "Wajib catatan donasi" per tujuan tetap bisa memaksa. |
| **Cegah pengajuan reservasi ganda (publik)** | Memblokir submit duplikat aktif publik. | On default. | Hanya berlaku untuk kecocokan aktif (pending/approved) sesuai cakupan terpilih. |
| **Cakupan Deteksi Duplikasi** | Kriteria duplikat. | `Email + tanggal yang sama`, `Email + tanggal + slot waktu yang sama`, `Nomor WhatsApp + tanggal yang sama`. Default: email+date. | Pilih cakupan yang mencegah spam tanpa memblokir kunjungan sah. |

---

### 6.8 Notifikasi & Otomasi (Notifications & Automation)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengontrol email mana yang dikirim, kapan pengingat/terima kasih terjadi, alert/SLA admin, dan sinkron Google Calendar.  
**Mempengaruhi publik:** email pembatalan/jadwal ulang/persetujuan/penolakan/pengingat/terima kasih.  
**Mempengaruhi admin:** uji email, alert admin, sinkron/resync kalender.

#### 6.8.1 Notifikasi Pengunjung

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan email ke pengunjung** | Saklar utama semua email pengunjung. | On default. | Off memblokir semua email pengunjung meski event individual on. |
| **Registrasi diterima / menunggu** | Email registrasi pending. | On default. | Dikirim untuk booking pending baru. |
| **Persetujuan** | Email persetujuan. | On default. | Dikirim saat admin approve atau auto-confirm. |
| **Perubahan jadwal** | Email perubahan jadwal. | On default. | Hanya terkirim jika jadwal benar-benar berubah. |
| **Pembatalan oleh tamu** | Email pembatalan self-service tamu. | On default. | Relevan saat cancel self-service publik aktif. |
| **Penolakan** | Email penolakan. | On default. | Sertakan `{{adminNotes}}` di template untuk alasan. |
| **Pengingat kunjungan** | Email pengingat. | On default. | Juga perlu lead time > 0, otomasi pengingat aktif, dan otomasi harian GAS di mode webhook. |
| **Ucapan terima kasih** | Email terima kasih. | On default. | Tunduk pada eligibility, thankYouSent, status dikecualikan, mode penyelesaian. |

#### 6.8.2 Perilaku otomatisasi

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Kirim pengingat kunjungan** | Mengaktifkan perilaku otomasi pengingat. | On default (jika lead time > 0). | Efektif hanya dengan lead time > 0, event pengingat pengunjung on, dan otomasi harian GAS di webhook. |
| **Kirim email ucapan terima kasih** | Mengaktifkan email terima kasih. | On default. | Tetap cek eligibility dan status dikecualikan. |
| **Jangan kirim email terima kasih untuk status** | Daftar pengecualian status. | Default: `declined`, `cancelled`, `no_show`. | Mencegah email terima kasih yang tidak pantas. |
| **Pengingat Sebelum Kunjungan** | Lead time sebelum kunjungan. | 0–168 jam langkah 15 menit. Default: 24 jam. | 0 menonaktifkan pengingat. |
| **Jeda Penyelesaian Otomatis** | [Grace period](./GLOSSARY.md#grace-period) setelah akhir kunjungan. | 0–720 jam langkah 15 menit. Default: 4 jam. | Juga dipakai sebelum timing auto terima kasih/auto-complete. |

#### 6.8.3 Notifikasi Admin

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan email ke admin** | Saklar utama notifikasi admin. | On default. | Off menonaktifkan alert booking baru/SLA/digest admin. |
| **Reservasi baru** | Alert booking baru. | On default. | Berguna untuk operasi persetujuan manual. |
| **Ringkasan harian** | Digest harian. | Off default. | Diproses oleh otomasi harian GAS. |
| **Pengingat SLA menunggu** | Alert SLA pending. | On default. | Threshold 0 = tidak aktif; diproses oleh otomasi harian GAS di webhook. |
| **Ambang SLA (Jam)** | Threshold SLA pending. | 0,1,2,4,8,12,24,48,72,96,120,168. Default: 0. | Toggle event saja tidak cukup saat threshold 0. |
| **Penerima admin tambahan** | Email penerima tambahan. | Maks 20, deduped. | Email kontak utama organisasi (Konten Publik → Profil & Kontak) selalu menerima notifikasi admin. |

#### 6.8.4 Pengaturan Kalender

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Aktifkan sinkronisasi kalender** | Saklar utama sinkron kalender. | On default. | Sinkron otomatis di mode webhook GAS; lokal/browser pakai tombol ICS/Google Calendar manual. |
| **ID Google Calendar (opsional)** | ID kalender target. | Kosong = kalender default Apps Script. | Akun Apps Script harus punya akses. |
| **Tes Koneksi** | Tes konektivitas kalender. | Perlu `onTestCalendarConnection`. | Di UI admin, aksi tes memerlukan izin calendar manage. |
| **Judul event** | Template judul event. | Default: `Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)`. | [Token](./GLOSSARY.md#token): `{{visitorName}}`, `{{bookingId}}`, `{{visitorCount}}`, `{{purpose}}`, `{{orgName}}`. |
| **Lokasi event (opsional)** | Lokasi event. | Kosong = alamat org dari Profil & Kontak. | Isi jika lokasi kunjungan berbeda. |
| **Pengingat popup (menit)** | Pengingat popup Google Calendar. | 0–10080. Default: 0. | Terpisah dari pengingat email RAnS. |
| **Deskripsi event** | Template deskripsi event. | Default mencakup booking ID/purpose/notes/admin notes. | Token: `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{visitorCount}}`, `{{purpose}}`, `{{donationNotes}}`, `{{adminNotes}}`, `{{orgName}}`, `{{orgAddress}}`, `{{orgPhone}}`. |

### 6.9 Konten Publik (Public Content)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengelola apa yang dilihat pengunjung di halaman publik dan info kontak/link/panduan yang dipublikasikan.  
**Mempengaruhi publik:** hero, banner, pesan sukses, WhatsApp, map/donation links, panduan, profil/kontak.  
**Mempengaruhi admin/email:** `{{bookingURL}}` berasal dari URL Booking Publik; email notifikasi admin utama berasal dari Profil & Kontak.

#### 6.9.1 Banner & Pesan Publik

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Tampilkan banner informasi/maintenance** | Menampilkan banner di atas halaman publik. | Off default. | Gunakan untuk penutupan/pengumuman penting. |
| **Pesan banner** | Teks banner. | Teks. | Hanya terlihat saat banner aktif. |
| **Pesan sukses reservasi (opsional)** | Override pesan default layar sukses. | Teks. | Jaga agar jelas dan actionable. |
| **Tampilkan konfeti perayaan** | Menampilkan konfeti perayaan di layar terima kasih publik. | On/Off. Default: On. | Otomatis dinonaktifkan untuk pengunjung dengan preferensi reduced motion. |
| **Gaya konfeti** | Gaya animasi konfeti. | `Kembang api (fireworks)`, `Meriam kiri-kanan (cannon)`, `Semburan samping (side)`. Default: fireworks. | Hanya berlaku saat konfeti aktif. |

#### 6.9.2 Judul & Pesan WhatsApp

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Judul hero publik (opsional)** | Override judul hero. | Teks. | Kosong memakai teks bawaan. |
| **Subjudul hero publik (opsional)** | Override subjudul hero. | Teks. | Jaga singkat dan hangat. |
| **Template pesan WhatsApp (opsional)** | Pesan WhatsApp pra-isi. | Teks dengan token. | Token: `{{bookingId}}`, `{{visitorName}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{visitorCount}}`, `{{purpose}}`, `{{orgName}}`, `{{orgPhone}}`. |

#### 6.9.3 Tautan & Informasi Kontak Publik

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **URL Peta (opsional)** | Link peta publik. | URL. | Gunakan URL valid penuh. |
| **URL Donasi / Wishlist (opsional)** | Link donasi/wishlist. | URL. | Opsional. |
| **Jam kontak / respons (opsional)** | Teks jam kontak. | Teks. | Mengatur ekspektasi pengunjung. |
| **URL Booking Publik (Produksi)** | URL booking publik untuk variabel email `{{bookingURL}}`. | URL. | Wajib jika ingin link self-service/kelola di email mengarah ke produksi. |

#### 6.9.4 Konten Panduan (Opsional)

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Panduan kunjungan** | Panduan kunjungan umum. | Textarea. | Jaga tetap mutakhir. |
| **FAQ** | Pertanyaan umum. | Textarea. | Mengurangi pertanyaan admin berulang. |
| **Wishlist donasi** | Daftar wishlist donasi. | Textarea. | Opsional. |
| **Etika kunjungan** | Etika kunjungan. | Textarea. | Membantu keamanan bayi/balita. |

#### 6.9.5 Profil & Kontak

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Nama Yayasan / Panti** | Nama organisasi. | Teks. Default: Rumah Anak Surga. | Dipakai di info publik dan template. |
| **Alamat Lengkap** | Alamat kunjungan/lokasi. | Textarea. | Dipakai di info publik dan lokasi default kalender. |
| **WhatsApp Pengurus** | WhatsApp kontak. | Tel. | Info kontak publik. |
| **Email Pengurus** | Email admin/kontak utama. | Email. | Juga dipakai untuk notifikasi admin dan penerima uji email. |

### 6.10 Keamanan & Tampilan (Security & Display)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengontrol perilaku sesi admin, keterlacakan consent, retensi audit, dan format tampilan.  
**Mempengaruhi publik:** versi consent tercatat pada booking; tampilan tanggal/jam/timezone.  
**Mempengaruhi admin:** TTL sesi, retensi audit, format.

#### 6.10.1 Sesi & Persetujuan

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Batas waktu sesi admin (jam)** | TTL sesi admin. | 1–72. Default: 12. | Berlaku untuk sesi baru setelah simpan; sesi lama tetap memakai TTL lama sampai kedaluwarsa. |
| **Versi teks persetujuan (consent)** | Versi consent tercatat pada booking baru. | Teks, maks panjang normalisasi. Default: `v1`. | Ubah saat pedoman/persetujuan publik berubah material. |
| **Retensi log audit (hari)** | Retensi log audit/error. | 0–3650. Default: 0 (simpan selamanya). | Pembersihan berjalan oleh otomasi harian; 0 berarti tanpa auto-cleanup. |

#### 6.10.2 Format Tampilan

[↑ Back to TOC](#daftar-isi)

| Field (UI) | Fungsinya | Opsi / default | Waspada |
|---|---|---|---|
| **Format Tampilan Tanggal** | Format tampilan tanggal. | Opsi dari aplikasi; default `DD/MM/YYYY`. | Storage tetap YYYY-MM-DD. |
| **Format Tampilan Jam** | Format tampilan waktu. | Opsi 24-jam/12-jam; default 24-jam. | Storage tetap HH:mm. |
| **Zona Waktu** | Label timezone tampilan. | Opsi WIB/WITA/WIT; default WIB. | Label/tampilan saja; tidak mengonversi HH:mm tersimpan. |

### 6.11 Resep Tugas

[↑ Back to TOC](#daftar-isi)

| Tujuan | Ke mana | Field yang diatur | Hasil yang diharapkan |
|---|---|---|---|
| **Tutup tanggal tertentu** | Ketersediaan → Tanggal Libur & Pengecualian | Tambah tanggal penuh + alasan, master on, Simpan | Tanggal tidak tersedia untuk booking publik. |
| **Blokir makan siang setiap hari** | Ketersediaan → Waktu Istirahat Harian | Tambah/sesuaikan rentang istirahat, master on, Simpan | Slot yang tumpang tindih hilang. |
| **Buka hari acara khusus** | Ketersediaan → Hari Acara Khusus | Tambah tanggal, judul, cakupan, tujuan, publish, Simpan | Sehari penuh mengunci tujuan; periode waktu hanya mencadangkan periode acara. |
| **Auto-approve grup kecil hari kerja** | Alur Reservasi → Auto-approve Kondisional | Aktifkan, set maks pengunjung, pilih tujuan/hari, Simpan | Booking cocok langsung disetujui. |
| **Jeda semua email pengunjung** | Notifikasi & Otomasi → Notifikasi Pengunjung | Matikan toggle master pengunjung, Simpan | Tidak ada email transaksional pengunjung terkirim. |
| **Izinkan pengunjung reschedule** | Alur Reservasi → Layanan Mandiri Publik | Aktifkan master + izinkan ubah jadwal publik, Simpan | Pengunjung bisa reschedule dengan ID Reservasi + Kode Konfirmasi. |
| **Ubah panjang slot** | Ketersediaan → Interval Slot & Jam Operasional Default | Set interval, Simpan | Grid slot dibuat ulang pada interval baru. |
| **Tambah tujuan kunjungan** | Formulir → Tujuan Utama Kunjungan | Tambah label/deskripsi/aturan, publish, Simpan | Tujuan muncul di form publik dan admin. |
| **Cek go-live / handover** | Konten Publik, Ketersediaan, Alur Reservasi, Notifikasi, Keamanan | Verifikasi kontak, URL booking, jam, approval, email/kalender, sesi, Simpan | Sistem siap operasi harian. |

### 6.12 Playbook Salah Konfigurasi

[↑ Back to TOC](#daftar-isi)

| Gejala | Penyebab kemungkinan | Perbaikan |
|---|---|---|
| **Tanggal acara tidak memblokir kunjungan biasa** | Hari acara khusus nonaktif, unpublished, cakupan salah, atau tanggal salah | Cek **Aktifkan Hari Acara Khusus**, status publish event, tanggal, dan cakupan (`full_day` vs `time_window`). |
| **Pengingat tidak terkirim** | Salah satu: lead pengingat 0, otomasi pengingat off, event pengingat pengunjung off, otomasi harian GAS tidak berjalan, keterbatasan mode non-webhook | Set lead > 0, aktifkan **Kirim pengingat kunjungan**, aktifkan **Pengingat kunjungan** pengunjung, konfirmasi trigger GAS/mode webhook. |
| **Kalender tidak sinkron** | Sinkron kalender off, ID kalender salah, Apps Script tidak punya akses kalender, bukan mode webhook | Aktifkan sinkron, tes koneksi, verifikasi ID/akses kalender, resync booking. |
| **Link self-service hilang di email** | `{{bookingURL}}` kosong atau template salah | Set **URL Booking Publik (Produksi)** di Konten Publik dan cek template email. |
| **Config "tersimpan" tapi beda di perangkat lain** | Simpan tidak terverifikasi, webhook salah, mode browser lokal, draft stale | Cari pesan simpan terverifikasi, konfirmasi URL/mode webhook, refresh setelah simpan terkonfirmasi. |
| **Admin tidak menerima alert** | Master admin off, event off, threshold SLA 0, email kontak salah | Cek master/event Notifikasi Admin, threshold SLA, dan **Email Pengurus** di Profil & Kontak. |
| **Publik bisa booking saat istirahat** | Master istirahat off, blokir hilang, atau override slot blokir aktif untuk publik | Cek master Waktu Istirahat Harian, entri blocker, dan Kebijakan Waktu Blokir. |

---

## 7. Operasional Booking (Daftar Reservasi)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** mengelola siklus hidup booking — meninjau permintaan masuk, menyetujui/menolak/menyelesaikan/membatalkan/menjadwal ulang, membuat booking manual, memeriksa kapasitas, dan mengekspor data.  
**Tab utama:** **Daftar Reservasi** (`bookings.view`).

### 7.1 Yang Bisa Anda Lakukan

[↑ Back to TOC](#daftar-isi)

| Aksi | Label UI | Izin | Kapan digunakan | Hasil yang diharapkan |
|---|---|---|---|---|
| **Cari / filter / urutkan** | Pencarian, filter status, `Kunjungan Terbaru/Sebelumnya/Mendatang` | `bookings.view` | Cari booking atau tinjau antrean | Daftar diperbarui tanpa mengubah data. |
| **Ekspor CSV** | `Ekspor CSV` | `bookings.export` | Pelaporan/tinjau offline | Mengunduh CSV booking terfilter. |
| **Buat booking manual** | `+` / alur buat | `bookings.create` | Walk-in, telepon, atau reservasi dibuat admin | Booking baru dibuat; status mengikuti aturan config. |
| **Lihat detail** | `Lihat detail` / `Detail` | `bookings.view` | Inspeksi info booking lengkap | [Modal](./GLOSSARY.md#modal) detail terbuka. |
| **Setujui** | `Setujui` | `bookings.approve` | Terima permintaan pending | Dialog konfirmasi muncul; setelah konfirmasi, toast undo 8 detik. Status menjadi Approved hanya setelah X/timeout finalisasi (email/sinkron kalender mengikuti config). Urungkan membatalkan sebelum finalisasi. |
| **Tolak** | `Tolak` | `bookings.decline` | Tolak permintaan | Modal alasan tolak (jika kebijakan mewajibkan alasan) lalu toast undo 8 detik; finalisasi saat X/timeout. |
| **Selesaikan** | `Selesaikan` / `Tandai selesai hadir` | `bookings.complete` | Tandai kunjungan selesai | Dialog konfirmasi + toast undo 8 detik; status menjadi Completed saat finalisasi. |
| **No-show** | `Tandai tidak hadir` / `Tidak Hadir` | izin status terkait (aksi UI) | Pengunjung tidak datang | Dialog konfirmasi + toast undo 8 detik; status menjadi No-show saat finalisasi. |
| **Batalkan** | `Batalkan` | `bookings.cancel` | Batalkan booking | Dialog konfirmasi + toast undo 8 detik; kebijakan batal-approved/aturan alasan tetap berlaku. |
| **Jadwal ulang** | `Ubah jadwal` | `bookings.reschedule` | Pindahkan booking ke slot/tanggal lain | Tombol Simpan aktif hanya jika tanggal/slot berubah. Simpan menutup modal lalu toast undo 8 detik; jadwal/email/resync final saat X/timeout. |
| **Shortcut kalender/komunikasi** | Google Calendar, WhatsApp, Email, Copy ID | `bookings.view` (+ spesifik aksi) | Tindak lanjut cepat | Membuka aksi eksternal atau menyalin ID. |

> **Catatan:** UI menyembunyikan/menonaktifkan aksi berdasarkan izin, tetapi backend selalu memeriksa ulang.

### 7.2 Toolbar dan Filter

[↑ Back to TOC](#daftar-isi)

| Field/kontrol (UI) | Fungsinya | Opsi / default | Hasil yang diharapkan | Catatan |
|---|---|---|---|---|
| **Pencarian / trigger pencarian global** | Membuka pencarian global atau memfilter booking | Teks; placeholder `Cari reservasi, halaman, atau aksi...` | Mempersempit hasil booking | `Ctrl/⌘+K`, `/`, atau `F`. |
| **Urutkan** | Mengubah urutan booking | `Kunjungan Terbaru`, `Kunjungan Sebelumnya`, `Kunjungan Mendatang` | Mengurutkan ulang daftar | Pilih sesuai kebutuhan operasional. |
| **Tab filter status** | Memfilter berdasarkan status | Opsi filter status dengan jumlah | Hanya menampilkan status cocok | Berguna untuk antrean pending. |
| **Ekspor CSV** | Mengekspor booking terfilter | Tombol | Unduh CSV | Dinonaktifkan saat tidak ada data/loading; perlu `bookings.export`. |

### 7.3 Panel Kapasitas dan Kunjungan Terdekat

[↑ Back to TOC](#daftar-isi)

| Panel | Yang ditampilkan | Aksi | Hasil yang diharapkan |
|---|---|---|---|
| **Kapasitas Hari Ini** | Pengunjung terpakai/maks, chip tone, progress bar, approved/waiting/remaining, kunjungan approved saat ini/berikutnya, ringkasan blocker | Collapse/expand di mobile | Penilaian beban hari ini cepat. |
| **Jadwal Terdekat** | Kunjungan terkonfirmasi mendatang | Tombol `Kalender`, pilih/buka booking | Lompat ke tampilan operasional dekat. |

### 7.4 Modal Detail Booking

[↑ Back to TOC](#daftar-isi)

| Area / field | Yang ditampilkan | Aksi | Catatan |
|---|---|---|---|
| **Header / identitas** | ID Booking, status, identitas pengunjung | Tutup, salin ID (desktop) | Gunakan ID untuk dukungan/self-service. |
| **Info kunjungan** | Tanggal, waktu, tujuan, jumlah pengunjung, catatan, catatan admin | Baca/tinjau | Catatan admin bisa disertakan di template penolakan/pembatalan tergantung config. |
| **Aksi kalender** | Google Calendar/buka event | `Resync Kalender` saat tersedia | Resync berguna jika event kalender drift. |
| **Aksi footer** | Aksi tergantung status | Pending: approve/decline; Approved: complete/no-show/cancel | Aksi tergantung izin dan status booking. |

### 7.5 Buat Booking Manual

[↑ Back to TOC](#daftar-isi)

**Gunakan saat:** booking telepon/walk-in, bantuan admin, atau koreksi operasional.

| Langkah (UI) | Field | Validasi / aturan | Hasil yang diharapkan |
|---|---|---|---|
| **Langkah 1: Data Pengunjung** | `visitorName`, `email`, `whatsapp`, `organization` (tergantung tujuan) | Panjang nama min; email valid; digit WA 9–15; organisasi wajib sesuai kebijakan tujuan | Bisa lanjut ke langkah berikutnya. |
| **Langkah 2: Detail Kunjungan** | `visitDate`, `purpose`, `visitorCount`, `donationNotes` (tergantung tujuan) | Min/maks pengunjung berdasarkan tujuan; catatan donasi wajib sesuai tujuan; tanggal wajib | Detail valid siap pilih slot. |
| **Langkah 3: Pilih Slot** | Pilihan slot (`selectedSlot`) | Slot/tanggal wajib; aturan kapasitas/ketersediaan berlaku | Simpan membuat booking. |

**Kontrol:** `Kembali`, `Batal`, `Lanjut`, `Simpan`.  
**Hasil yang diharapkan:** toast sukses “Reservasi berhasil ditambahkan.”; gagal menampilkan toast error.

### 7.6 Tolak, Jadwal Ulang, dan Konfirmasi Status

[↑ Back to TOC](#daftar-isi)

| Alur | Field / kontrol | Aturan | Hasil yang diharapkan |
|---|---|---|---|
| **Tolak** | `Alasan Penolakan`, `Batal`, `Konfirmasi Tolak` | Alasan wajib jika `Wajib Alasan saat Menolak` aktif | Booking menjadi Declined; email penolakan bisa terkirim. |
| **Jadwal ulang** | `Tanggal Kunjungan *`, pemilih slot, `Batal`, `Simpan` | Tanggal min hari ini; simpan tanpa perubahan diblokir; editabilitas pending/approved mengikuti config | Jadwal diperbarui; toast “Jadwal reservasi berhasil diperbarui.”; resync kalender/email bisa mengikuti. |
| **Konfirmasi status (Setujui/Tolak/No-show/Cancel/Complete)** | Dialog konfirmasi (atau modal alasan tolak) | Kebijakan transisi status berlaku (batal-approved, aturan alasan) | Setelah konfirmasi muncul toast undo 8 detik; X/timeout finalisasi, Urungkan membatalkan/mengembalikan. |
| **Jadwal ulang** | Modal ubah jadwal | Tanggal/slot harus berubah | Simpan aktif setelah perubahan; finalisasi lewat toast undo 8 detik (X/timeout). |

### 7.7 Undo, Ekspor, dan Pitfall Umum

[↑ Back to TOC](#daftar-isi)

| Area | Perilaku | Waspada |
|---|---|---|
| **Toast undo** | Jendela undo 8 detik setelah aksi status/jadwal | X/timeout = finalisasi (API/email/sinkron berjalan sekali). Urungkan sebelum finalisasi = batal tanpa efek; setelah commit in-flight = revert dengan `skipNotification`. Berlaku berulang (aksi ke-N). |
| **Ekspor CSV** | Mengekspor booking terfilter | Perlu `bookings.export`; dinonaktifkan saat tidak ada data/loading. |
| **Aksi baca-saja / tersembunyi** | UI bisa menyembunyikan tombol | Backend tetap menegakkan; cek izin role. |
| **Jadwal ulang tidak tersedia** | Tergantung status + config | Aktifkan `Izin Ubah Jadwal saat Pending/Disetujui` di Alur Reservasi. |

---

## 8. Kalender, Email, Log, dan Integrasi

[↑ Back to TOC](#daftar-isi)

### 8.1 Kalender & Kepadatan (Kalender & Kepadatan)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** memvisualisasikan kepadatan/kapasitas booking per hari dan mengelola ketersediaan tanggal.  
**Izin:** `calendar.view`; tulis/blokir tanggal memerlukan **kedua** `calendar.manage` dan `config.edit`.

| Area / kontrol (UI) | Fungsinya | Field / opsi | Hasil yang diharapkan |
|---|---|---|---|
| **Tab tampilan** | Ganti mode kalender | `Bulan`, `Minggu`, `Agenda` | Hanya mengubah visualisasi. |
| **Navigasi bulan** | Pindah bulan | Prev/next/today, pilih tanggal | Memperbarui grid bulan dan detail hari terpilih. |
| **Navigasi minggu** | Pindah minggu | Prev/next/today, pilih kartu hari | Memperbarui tampilan minggu dan detail. |
| **Rentang agenda** | Filter jendela agenda | `Hari Ini`, `Besok`, `7 Hari`, `30 Hari` | Menampilkan booking dalam rentang terpilih. |
| **Rincian Harian** | Ringkasan hari | Kapasitas, pending/approved/total, ketersediaan slot, notice blocker | Tampilan operasional untuk tanggal terpilih. |
| **Blokir Tanggal Ini** | Blokir tanggal terpilih | `Alasan penutupan` (default `Ditutup manual oleh admin`), `Blokir Tanggal`, `Batal` | Menambah blokir sehari penuh di config. |
| **Buka Kembali Tanggal** | Buka blokir tanggal eksplisit | Tombol | Menghapus blokir tanggal eksplisit; blokir berulang tetap berbasis aturan. |
| **Daftar Reservasi (hari)** | Booking pada hari terpilih | Buka detail, approve/decline/complete/no-show/cancel/reschedule sesuai tersedia | Hasil booking sama seperti tab Bookings. |

**Waspada:** Tanggal lampau tidak bisa diblokir/dibuka oleh alur ini. Tanggal terblokir berulang ditampilkan tapi tidak dihapus oleh tombol buka blokir eksplisit; edit aturan di **Konfigurasi Sistem → Ketersediaan → Pola Tanggal Berulang**.

### 8.2 Template Email Notifikasi (Template Email Notifikasi)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** menyesuaikan subjek/body email transaksional, preview, uji, reset, dan simpan.  
**Izin:** `emails.view`; simpan perlu `config.edit`; kirim uji perlu `emails.send_test`.

| Area / kontrol (UI) | Fungsinya | Field / opsi | Hasil yang diharapkan |
|---|---|---|---|
| **Pemilih template** | Pilih template | Tab template dari `EMAIL_TEMPLATE_OPTIONS` | Memuat subjek/body terpilih. |
| **Subjek Email** | Subjek email | Input teks | Tersimpan di config template. |
| **Visual / Kode** | Mode editor | Mode visual atau kode HTML | Edit body di mode pilihan. |
| **Toolbar format / variabel** | Sisipkan snippet/variabel | Kontrol format dan `EMAIL_VARIABLE_OPTIONS` | Menyisipkan token/placeholder dinamis. |
| **Salin HTML / Salin Teks** | Salin konten | Tombol | Salin clipboard dengan toast. |
| **Reset ke Default** | Pulihkan template default | Dialog konfirmasi | Menyimpan template default; aksi undo bisa muncul. |
| **Simpan Template** | Simpan template | Tombol | Menyimpan seluruh draft config termasuk template; menampilkan status simpan. |
| **Penerima tambahan** | Tambah/hapus penerima uji tambahan | Input email, **Tambah**, hapus (`x`) pada chip | Memperbarui `notificationSettings.adminRecipients` di draft config; digunakan saat kirim email uji. |
| **Kirim** | Kirim email uji | Menggunakan subjek/body saat ini, `config.contactEmail`, dan penerima tambahan yang dipilih/terkonfigurasi | Hasil uji ditampilkan di atas tombol; dinonaktifkan jika tidak ada email kontak/tidak bisa kirim. |

**Waspada:** Template adalah bagian dari draft config bersama. `Batal` di config juga membuang edit template yang belum disimpan. Uji email butuh **Email Pengurus** valid di Konten Publik → Profil & Kontak. Penerima tambahan yang ditambahkan di sini memperbarui draft config; simpan config untuk mempertahankannya. Kirim uji akan menyertakan email penerima tambahan valid yang dikirim dalam permintaan.

### 8.3 Log Aktivitas (Log Aktivitas)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** tinjauan audit dan keterlacakan kepatuhan/operasional.  
**Izin:** `audit.view`; ekspor perlu `audit.export`.

| Area / kontrol (UI) | Fungsinya | Field / opsi | Hasil yang diharapkan |
|---|---|---|---|
| **Segarkan** | Muat ulang log | Tombol | Mengambil log terbaru. |
| **Ekspor CSV** | Ekspor log | Tombol | Mengunduh CSV; bisa terpotong pada batas ekspor. |
| **Filter** | Mempersempit hasil | `Cari`, `Aksi`, `Aktor`, `Dari`, `Sampai`, `Outcome`, `Target type` | Query terfilter diterapkan. |
| **Terapkan filter / Reset** | Terapkan atau hapus filter | Tombol | Memperbarui tabel log. |
| **Tabel log** | Inspeksi event | Waktu, aksi, aktor, target, outcome, detail | Baris desktop bisa expand; mobile pakai modal detail. |
| **Salin detail log** | Salin satu record sebagai teks | Tombol salin di setiap baris | Menyalin waktu, aksi, aktor, target, outcome, detail, request ID, IP, user agent, dan nilai previous/new. |
| **Paginasi** | Navigasi halaman | `Sebelumnya`, `Berikutnya` | Bergerak melalui result set. |

**Waspada:** Di mode browser lokal, log bisa tidak tersedia (“Log aktivitas tidak tersedia pada mode lokal browser...”). `Aktor` bisa berupa identitas admin yang login atau `Automation` untuk job terjadwal (misalnya auto-complete atau catch-up terima kasih harian). Lihat [Email: Terima kasih](./EMAIL.md#8-terima-kasih-post-visit) dan [FAQ](./FAQ.md#2-for-adminsoperators).

### 8.4 Google Sheets & Script (Google Sheets & Apps Script)

[↑ Back to TOC](#daftar-isi)

**Tujuan:** menghubungkan admin/frontend ke webhook GAS dan mengelola integrasi Spreadsheet.  
**Izin:** `system.view` atau `config.manage_integrations` untuk melihat; simpan perlu `config.edit` / `config.manage_integrations` sesuai kebutuhan.

| Area / kontrol (UI) | Fungsinya | Field / opsi | Hasil yang diharapkan |
|---|---|---|---|
| **URL Webhook Google Apps Script (Web App Deployment)** | [Endpoint](./GLOSSARY.md#endpoint) backend | Input URL, placeholder `https://script.google.com/macros/s/.../exec` | Dipakai untuk operasi ping/save/config/booking di mode webhook. |
| **Uji Koneksi** | Ping webhook | Tombol | Pesan sukses/gagal. |
| **Simpan URL** | Simpan URL webhook | Tombol | Menyimpan ke config; uji versi [deployment](./GLOSSARY.md#deploy--deployment) seperti disarankan. |
| **Google Spreadsheet ID** | Binding spreadsheet opsional | Input teks | Disimpan ke config; opsional untuk script container-bound. |
| **Simpan ID** | Simpan ID spreadsheet | Tombol | Menyimpan ID. |
| **Salin Seluruh Kode** | Salin Apps Script yang dihasilkan | Tombol | Menyalin template `Code.gs` dengan nilai terkonfigurasi. |
| **Panduan troubleshooting** | Petunjuk deployment/auth | Panduan baca-saja | Membantu memperbaiki masalah deployment/izin umum. |

**Waspada:** Gunakan URL Web App Deployment `/exec`, bukan URL editor. Setelah perubahan kode GAS, deploy versi Web App baru.

---

## 9. Pencarian Global & Pintasan Keyboard

[↑ Back to TOC](#daftar-isi)

### 9.1 Pencarian Global

[↑ Back to TOC](#daftar-isi)

| Fitur | Cara pakai | Yang ditemukan | Hasil yang diharapkan |
|---|---|---|---|
| **Buka pencarian** | `Ctrl/⌘+K`, `/`, atau `F`; atau **Cari** di mobile | Booking, target navigasi, aksi cepat | Palette pencarian terbuka. |
| **Hasil booking** | Pilih booking | Booking berdasarkan ID/nama/konteks kontak | Membuka tab Bookings dan detail booking. |
| **Hasil navigasi** | Pilih tab/seksi config | Tab dan subtab/seksi config | Navigasi langsung ke target. |
| **Aksi cepat** | Pilih aksi | `create-booking`, `refresh`, `export-csv`, `keyboard-shortcuts`, `logout` | Menjalankan aksi jika diizinkan. |

### 9.2 Pintasan Keyboard

[↑ Back to TOC](#daftar-isi)

| Pintasan | Aksi | Kondisi |
|---|---|---|
| `Ctrl/⌘+K`, `/`, `F` | Buka/fokus pencarian global | Saat tidak mengetik di input/textarea/select/contenteditable. |
| `N` | Buat booking | Hanya jika `bookings.create`. |
| `R` | Refresh | Hanya jika handler refresh tersedia. |
| `1`–`7` | Pindah tab | Hanya tab yang diizinkan; urutan: Bookings, Calendar, Emails, Logs, Access, Config, Sheets. |
| `?` | Buka dialog pintasan | — |
| `Esc` | Tutup dialog/pencarian/pintasan | Tergantung konteks. |

---
## 10. Troubleshooting untuk Pengguna

[↑ Back to TOC](#daftar-isi)

| Gejala | Penyebab kemungkinan | Cek | Perbaikan |
|---|---|---|---|
| **Tidak bisa login** | Akun belum terprovisi, suspended, akun Google salah, masalah OAuth/origin | Status Akses & Peran; akun Google yang dipakai | Minta Super Admin provision/aktifkan akun; konfirmasi OAuth client/origin. |
| **Tab/tombol hilang** | Izin RBAC kurang | Permission role | Minta Super Admin memberikan izin yang diperlukan; backend tetap menegakkan. |
| **Simpan gagal / tidak terverifikasi** | Error webhook, masalah izin, validasi, masalah storage | Banner error sync, tab Sheets, console/network | Perbaiki webhook/izin, coba Simpan lagi, konfirmasi pesan simpan terverifikasi. |
| **Perubahan hilang setelah Batal** | Batal mereset draft bersama | Peringatan perubahan belum disimpan | Terapkan ulang perubahan dan Simpan; ingat draft bersama di Config/Emails/Sheets. |
| **Slot publik tidak tersedia** | Hari tutup, tanggal terblokir, istirahat, kuota, lead time, hari acara, batas maju | Ketersediaan, Kuota & Batas, aturan event | Sesuaikan aturan terkait; cek kebijakan override slot terblokir. |
| **Email tidak diterima** | Notifikasi nonaktif, template/event salah, tidak ada email kontak, otomasi GAS hilang | Notifikasi & Otomasi, Konten Publik Profil & Kontak, Template Email | Aktifkan event/master, set Email Pengurus, cek trigger GAS/mode webhook. |
| **Kalender tidak sinkron** | Sinkron off, ID kalender salah, tidak ada akses Apps Script, mode lokal | Pengaturan Kalender | Aktifkan sinkron, tes koneksi, verifikasi ID kalender, gunakan Resync Kalender. |
| **Link self-service salah** | `{{bookingURL}}`/URL Booking Publik kosong | Konten Publik → URL Booking Publik (Produksi) | Set URL booking produksi dan verifikasi token template. |

---
## 11. Istilah Penting

[↑ Back to TOC](#daftar-isi)

| Istilah | Arti |
|---|---|
| **[Booking ID](./GLOSSARY.md#booking-id)** | Identifier reservasi publik/admin (prefiks dapat dikonfigurasi, mis. `RANS-...`). |
| **Kode Konfirmasi** | Kode yang dipakai dengan Booking ID untuk self-service publik. |
| **Draft bersama** | Perubahan Config/Emails/Sheets yang belum disimpan disimpan bersama sebelum Simpan/Batal. |
| **Simpan terverifikasi** | Simpan dikonfirmasi oleh read-back backend dari config tersimpan. |
| **Hari Acara (Hari Acara Khusus)** | Aturan tanggal yang menimpa perilaku tujuan/slot kunjungan normal untuk sehari penuh atau periode waktu. |
| **Override slot terblokir** | Pengecualian terkontrol yang mengizinkan aktor terpilih booking di atas blokir waktu slot (bukan tanggal terblokir/hari tutup/slot lewat). |
| **RBAC** | Role-Based Access Control; permission menentukan aksi terlihat/diizinkan, backend menegakkan. |

---
## 12. Lampiran

[↑ Back to TOC](#daftar-isi)

### 12.1 Peta Izin ke UI

[↑ Back to TOC](#daftar-isi)

| Izin | Area UI / efek |
|---|---|
| `dashboard.view` | Visibilitas ringkasan/KPI dashboard. |
| `bookings.view` | Tab Reservasi, daftar/detail booking/hasil pencarian. |
| `bookings.create` | Tombol/FAB/modal buat booking, pintasan `N`. |
| `bookings.edit` | Kapabilitas tulis edit booking; berkontribusi ke state baca-saja. |
| `bookings.approve` / `decline` / `cancel` / `complete` | Aksi status terkait. |
| `bookings.reschedule` | Aksi `Ubah jadwal`. |
| `bookings.export` | `Ekspor CSV` di bookings. |
| `calendar.view` | Tab Kalender & Kepadatan. |
| `calendar.manage` | Manajemen kalender; blokir tanggal juga perlu `config.edit`. |
| `emails.view` | Tab Template Email Notifikasi. |
| `emails.send_test` | `Kirim` / kirim uji di preview email. |
| `config.view` | Tab Konfigurasi Sistem. |
| `config.edit` | Simpan config/template; diperlukan untuk blokir tanggal dan banyak perubahan pengaturan. |
| `config.manage_integrations` | Manajemen Sheets/integrasi; bisa gate tab/perilaku simpan Sheets. |
| `audit.view` | Tab Log Aktivitas. |
| `audit.export` | Ekspor CSV log. |
| `users.view/create/edit/suspend/delete/assign_roles` | Akses & Peran → Akun Admin. |
| `roles.view/create/edit/delete/assign_permissions` | Akses & Peran → Peran & Izin. |
| `system.view` | Visibilitas System/Sheets. |
| `system.manage_sessions` | Cabut sesi admin. |

### 12.2 Indeks Key Konfigurasi

[↑ Back to TOC](#daftar-isi)

> UI-first: key di bawah untuk handover/dukungan/debugging. Edit melalui UI admin kecuali Anda melakukan migrasi terkontrol.

| Area UI | Key config (tidak lengkap) |
|---|---|
| **Profil & Kontak** | `organizationName`, `location`, `contactPhone`, `contactEmail` |
| **Ketersediaan / Jam** | `slotIntervalMinutes`, `operatingHoursStart`, `operatingHoursEnd`, `operatingDays`, `operatingHoursByDay`, `maxBookingAdvanceDays` |
| **Istirahat / Blokir** | `timeSlotBlockersEnabled`, `timeSlotBlockers`, `breakStartTime`, `breakEndTime`, `blockedDatesEnabled`, `blockedDates`, `dateSpecificTimeSlotBlockers`, `recurringBlockedDatesEnabled`, `recurringBlockedDates`, `specialEventDaysEnabled`, `specialEventDays` |
| **Alur Reservasi** | `approvalMode`, `allowPendingScheduleEdit`, `allowApprovedScheduleEdit`, `completionMode`, `approvalWorkflow.*` |
| **Kuota / Kode** | `leadTimeHours`, `maxVisitorsPerSlot`, `maxVisitorsPerDay`, `capacityThresholds`, `bookingCodePrefix`, `confirmationCodePrefix`, `operationPolicies.*` |
| **Formulir** | `visitPurposes`, `visitorFormPolicy` |
| **Notifikasi / Otomasi** | `emailNotificationVisitor`, `emailNotificationAdmin`, `notificationSettings.*`, `automationSettings.*`, `reminderLeadHours`, `thankYouDelayHours`, `calendarSettings.*`, `emailTemplates` |
| **Konten Publik** | `publicContent.*` |
| **Keamanan / Tampilan** | `securitySettings.sessionTimeoutHours`, `securitySettings.consentVersion`, `securitySettings.auditRetentionDays`, `dateFormat`, `timeFormat`, `timezone` |
| **Integrasi** | `googleSheetWebhookUrl`, `googleSheetId`, `googleOAuthClientId` |

### 12.3 Referensi Cepat Default

[↑ Back to TOC](#daftar-isi)

> Nilai di bawah adalah default kode dari `src/data/defaultConfig.ts` dan normalizer terkait. Instalasi bisa berbeda.

| Key | Default |
|---|---:|
| `organizationName` | `Rumah Anak Surga` |
| `bookingCodePrefix` | `RANS` |
| `confirmationCodePrefix` | `KNF` |
| `slotIntervalMinutes` | `60` |
| `operatingHoursStart` / `End` | `09:00` / `19:30` |
| `operatingDays` | Semua hari `[0..6]` |
| `approvalMode` | `manual` |
| `completionMode` | `automatic` |
| `allowPendingScheduleEdit` / `allowApprovedScheduleEdit` | `false` / `false` |
| `maxVisitorsPerSlot` / `maxVisitorsPerDay` | `10` / `25` |
| `leadTimeHours` | `12` |
| `maxBookingAdvanceDays` | `90` |
| `reminderLeadHours` | `24` |
| `thankYouDelayHours` / `automationSettings.autoCompleteGraceHours` | `4` |
| `notificationSettings.visitorEnabled` / `adminEnabled` | `true` / `true` |
| `calendarSettings.enabled` / `reminderMinutes` | `true` / `0` |
| `securitySettings.sessionTimeoutHours` | `12` |
| `securitySettings.consentVersion` | `v1` |
| `securitySettings.auditRetentionDays` | `0` (simpan selamanya) |
| `dateFormat` / `timeFormat` / `timezone` | `DD/MM/YYYY` / 24-jam / `WIB` |
| `publicContent.maintenanceBannerEnabled` | `false` |
| `publicContent.successConfettiEnabled` / `successConfettiStyle` | `true` / `fireworks` |
| `visitorFormPolicy.organization` / `donationNotes` | `optional` / `optional` |
| `visitorFormPolicy.preventDuplicateSubmissions` | `true` |
| `visitorFormPolicy.duplicateSubmissionScope` | `email_date` |
| `operationPolicies.blockedSlotOverride.enabled` | `false` |
| `approvalWorkflow.publicSelfServiceEnabled` | `false` |
| `approvalWorkflow.publicCancelEnabled` / `publicRescheduleEnabled` | `true` / `true` |
| `approvalWorkflow.requireDeclineReason` / `requireCancelReason` | `false` / `false` |
| `approvalWorkflow.allowCancelApproved` | `true` |
| `approvalWorkflow.pendingSlaNotifyHours` | `0` |

---
