# Panduan Pengguna — RAnS Booking

> **Ditulis untuk pengguna baru.**  
> Panduan ini memandu Anda dari login pertama, mengenal antarmuka, menambah user, mengatur konfigurasi, sampai memproses booking (approve/create/reject) dari **halaman publik `/`** dan **portal admin `/buna`**.

---

## Daftar Isi

- [1. Gambaran Cepat](#1-gambaran-cepat)
  - [Apa yang bisa dilakukan admin?](#apa-yang-bisa-dilakukan-admin)
- [2. Akses & Peran](#2-akses--peran)
  - [Login Admin](#login-admin)
  - [Role Default](#role-default)
  - [Edit Profil Sendiri](#edit-profil-sendiri)
- [3. Orientasi Antarmuka](#3-orientasi-antarmuka)
  - [3.1 Halaman Publik `/`](#31-halaman-publik-)
  - [3.2 Portal Admin `/buna`](#32-portal-admin-buna)
  - [Tab Admin](#tab-admin)
- [4. Onboarding Admin Pertama (Contoh: booking@rumahanaksurga.com)](#4-onboarding-admin-pertama-contoh-bookingrumahanaksurgacom)
  - [Langkah 1 — Buka Portal Admin](#langkah-1--buka-portal-admin)
  - [Langkah 2 — Login Google](#langkah-2--login-google)
  - [Langkah 3 — Cek Koneksi Backend](#langkah-3--cek-koneksi-backend)
  - [Langkah 4 — Verifikasi Profil Anda](#langkah-4--verifikasi-profil-anda)
  - [Langkah 5 — Amankan Akses](#langkah-5--amankan-akses)
- [5. Mengelola Akun & Peran di Akses & Peran](#5-mengelola-akun--peran-di-akses--peran)
  - [5.1 Menambah Akun Admin Baru](#51-menambah-akun-admin-baru)
  - [5.2 Mengubah/Suspend/Hapus User](#52-mengubahsuspendhapus-user)
  - [5.3 Mengelola Role & Permission](#53-mengelola-role--permission)
- [6. Setup Sistem Konfigurasi](#6-setup-sistem-konfigurasi)
  - [6.1 Urutan Setup yang Disarankan](#61-urutan-setup-yang-disarankan)
  - [6.2 Contoh Setup Awal](#62-contoh-setup-awal)
  - [6.3 Simpan dengan Aman](#63-simpan-dengan-aman)
- [7. Operasional Booking](#7-operasional-booking)
  - [7.1 Dari Halaman Publik `/`](#71-dari-halaman-publik-)
  - [7.2 Dari Portal Admin `/buna`](#72-dari-portal-admin-buna)
  - [7.3 Approve, Reject, Reschedule, Complete, Cancel](#73-approve-reject-reschedule-complete-cancel)
- [8. Kalender, Email, Log, dan Integrasi](#8-kalender-email-log-dan-integrasi)
  - [Kalender & Kepadatan](#kalender--kepadatan)
  - [Template Email Notifikasi](#template-email-notifikasi)
  - [Log Aktivitas](#log-aktivitas)
  - [Google Sheets & Script](#google-sheets--script)
- [9. Pencarian Global & Pintasan Keyboard](#9-pencarian-global--pintasan-keyboard)
  - [Pencarian Global](#pencarian-global)
  - [Pintasan](#pintasan)
- [10. Troubleshooting Cepat untuk Pengguna](#10-troubleshooting-cepat-untuk-pengguna)
- [11. Istilah Penting](#11-istilah-penting)

---

## 1. Gambaran Cepat

**RAnS Booking** dipakai untuk dua tujuan utama:

| Pengguna | URL | Tujuan |
|---|---|---|
| **Publik / tamu** | `/` | Mengajukan reservasi kunjungan |
| **Pengurus / admin** | `/buna/` | Meninjau, menyetujui, menolak, membuat, mengubah, dan mengelola reservasi serta konfigurasi |

### Apa yang bisa dilakukan admin?

Tergantung permission RBAC, admin dapat:

- Melihat dashboard, KPI, dan daftar reservasi.
- Membuat booking manual.
- Approve / reject / complete / cancel / reschedule booking.
- Mengatur kapasitas, jam operasional, tanggal blokir, kebijakan booking.
- Mengedit template email dan konfigurasi sistem.
- Melihat log aktivitas/audit trail.
- Mengelola akun admin, role, permission, dan sesi (**Akses & Peran**).

---

## 2. Akses & Peran

### Login Admin

- Login admin menggunakan **Google Sign-In**.
- Tidak ada password internal aplikasi.
- Akun Google Anda harus **diprovinsi/diizinkan** oleh Super Admin di **Akses & Peran**.

### Role Default

| Role | Gambaran |
|---|---|
| **Super Admin** | Akses penuh, termasuk user/role/permission/sesi. Dilindungi. |
| **Administrator** | Akses operasional luas (sesuai permission default) |
| **Booking Manager** | Fokus booking/kalender/email operasional |
| **Viewer** | Baca-saja |

> **Catatan:** UI bisa menyembunyikan tombol berdasarkan permission, tapi backend tetap memeriksa permission. Ini normal dan aman.

### Edit Profil Sendiri

Di tab **Akses & Peran → Akun Admin**, pengguna dapat mengedit **profil sendiri**:

- **Nama tampilan**
- **Username**

Aturan username:

- Wajib diisi
- 3–32 karakter
- Hanya huruf, angka, titik (`.`), underscore (`_`), strip (`-`)
- Tanpa spasi
- Harus unik (tidak case-sensitive)

> Mengubah profil sendiri tidak memerlukan `users.edit`, tapi mengubah role/status user lain tetap butuh permission terkait.

---

## 3. Orientasi Antarmuka

### 3.1 Halaman Publik `/`

Yang akan dilihat pengunjung:

- **Wizard 4 langkah**: Identitas Diri → Jadwal & Slot → Rencana Kunjungan → Konfirmasi.
- Info panduan kunjungan, lokasi/kontak, dan strip informasi publik.
- Ketersediaan slot mengikuti aturan backend (jam operasional, lead time, kapasitas, tanggal blokir, dll).
- Layar sukses dengan **Booking ID**, **Kode Konfirmasi**, tombol kalender/ICS, WhatsApp, dan (jika aktif) Kelola Reservasi.

### 3.2 Portal Admin `/buna`

Setelah login, layout utama:

| Area | Fungsi |
|---|---|
| **Header / status sync** | Mode data, status sinkronisasi, refresh, logout, info user |
| **KPI cards** | Ringkasan pending/terjadwal/pengunjung/mode persetujuan |
| **Tab navigasi** | Modul kerja admin |
| **Konten tab** | Tabel/card/form sesuai modul |
| **Global search** | Cari booking, navigasi, aksi cepat |

### Tab Admin

| Tab | Fungsi utama |
|---|---|
| **Daftar Reservasi** | Kelola booking: filter, cari, detail, approve/reject/reschedule/complete/cancel, buat manual |
| **Kalender & Kepadatan** | Lihat okupansi, agenda, rincian harian, blokir/buka tanggal |
| **Template Email Notifikasi** | Edit template, preview, test kirim |
| **Log Aktivitas** | Audit trail, filter, ekspor CSV |
| **Akses & Peran** | Akun admin, role, permission, sesi |
| **Konfigurasi Sistem** | Aturan operasional, form, kuota, notifikasi, konten publik, keamanan/tampilan |
| **Google Sheets & Script** | Webhook URL, test koneksi, code.gs, troubleshooting |

> Tab yang tampil bisa berbeda tergantung permission role Anda.

---

## 4. Onboarding Admin Pertama (Contoh: booking@rumahanaksurga.com)

Skenario ini mengasumsikan SysAdmin sudah menyiapkan Google OAuth, Apps Script, webhook, dan bootstrap Super Admin ke `bookings@rumahanaksurga.com`.

```mermaid
flowchart TD
  A[Buka /buna] --> B[Login Google<br/>akun yang diprovinsi]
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

### Langkah 1 — Buka Portal Admin

1. Buka `https://<domain-anda>/buna`.
2. Pastikan halaman login admin tampil.

### Langkah 2 — Login Google

1. Klik **Continue with Google**.
2. Pilih akun **`booking@rumahanaksurga.com`** (atau akun yang telah diprovinsi).
3. Jika berhasil, Anda masuk ke dashboard admin.

### Langkah 3 — Cek Koneksi Backend

1. Lihat indikator status sync di header.
2. Jika ada error webhook, buka **Google Sheets & Script** atau panel koneksi di login.
3. Pastikan URL `/exec` benar dan test ping sukses.

### Langkah 4 — Verifikasi Profil Anda

1. Buka tab **Akses & Peran**.
2. Di bagian **Akun Admin**, cari baris dengan badge **Akun Anda**.
3. Klik **Edit profil**.
4. Isi **Nama tampilan** dan **Username**.
5. Klik **Simpan**.

**Contoh:**

| Field | Contoh |
|---|---|
| Nama tampilan | `Booking RAnS` |
| Username | `booking.rans` |

### Langkah 5 — Amankan Akses

- Pastikan Anda login sebagai Super Admin yang benar.
- Jangan bagikan akun Super Admin untuk operasi harian.
- Tambahkan user lain dengan role yang sesuai (lihat bagian berikut).

---

## 5. Mengelola Akun & Peran di Akses & Peran

Tab ini adalah pusat kontrol akses. Biasanya hanya Super Admin / role dengan permission `users.*` dan `roles.*` yang dapat mengelola penuh.

### 5.1 Menambah Akun Admin Baru

1. Buka **Akses & Peran**.
2. Di **Akun Admin**, klik **Tambah Akun** / aksi tambah user.
3. Isi form:

   | Field | Contoh | Catatan |
   |---|---|---|
   | Email Google | `koordinator@rumahanaksurga.com` | Harus akun Google yang bisa login |
   | Nama tampilan | `Koordinator Kunjungan` | Wajib |
   | Username | `koordinator.kunjungan` | Wajib, unik, 3–32 char, tanpa spasi |
   | Role | `Booking Manager` | Pilih sesuai tanggung jawab |
   | Status | `Aktif` | Bisa `Suspended` untuk nonaktifkan |

4. Simpan.

**Yang diharapkan:** user tersebut bisa login via Google Sign-In dan melihat menu sesuai permission role.

### 5.2 Mengubah/Suspend/Hapus User

- **Edit profil sendiri**: Nama tampilan & Username bisa diedit langsung di baris Anda.
- **Ubah role/status user lain**: butuh permission yang sesuai (`users.edit`, `users.assign_roles`, `users.suspend`).
- **Suspend**: user tidak bisa akses; sesi aktif dicabut.
- **Revoke sesi**: paksa logout sesi aktif user.
- **Hapus**: hapus akun admin (dengan perlindungan; Super Admin terakhir tidak boleh dihapus/didemote/suspend).

### 5.3 Mengelola Role & Permission

1. Buka bagian **Peran & Izin**.
2. Buat role custom atau edit role non-system (sesuai kebijakan).
3. Centang permission yang dibutuhkan.
4. Simpan.

**Contoh role custom:** "Koordinator Kalender" dengan permission `calendar.view`, `calendar.manage`, `bookings.view`.

> **Prinsip least privilege:** beri permission minimum yang dibutuhkan.

---

## 6. Setup Sistem Konfigurasi

Buka tab **Konfigurasi Sistem**. Konfigurasi ini adalah sumber aturan operasional.

### 6.1 Urutan Setup yang Disarankan

1. **Formulir** — tujuan kunjungan dan kebijakan formulir.
2. **Ketersediaan** — hari operasional, jam buka/tutup, break, tanggal blokir.
3. **Kuota & Batas** — lead time, maks per slot/hari, awalan kode booking/konfirmasi.
4. **Alur Reservasi** — approval manual/auto, edit/reschedule, self-service publik, aturan transisi status.
5. **Notifikasi & Otomasi** — event email, reminder, thank-you, calendar sync.
6. **Konten Publik** — profil/kontak, hero/banner, URL booking, pesan WhatsApp, link donasi/peta.
7. **Keamanan & Tampilan** — session timeout, consent version, audit retention, format tanggal/jam/zona waktu.

### 6.2 Contoh Setup Awal

| Area | Contoh nilai | Efek |
|---|---|---|
| Hari operasional | Senin tutup, Selasa–Minggu buka | Slot hanya muncul pada hari buka |
| Jam operasional | 09:00–16:30 | Booking di luar jam ditolak |
| Break | 11:30–13:00 | Slot overlap break tidak tersedia |
| Lead time | 12 jam | Booking mendadak terlalu dekat ditolak |
| Max/slot | 10 | Slot penuh saat total mencapai 10 |
| Max/hari | 25 | Hari penuh saat total mencapai 25 |
| Approval mode | Manual | Booking publik masuk `pending` |
| Public self-service | Off (default) | Pengunjung tidak bisa kelola mandiri kecuali diaktifkan |

### 6.3 Simpan dengan Aman

- **Simpan terverifikasi:** sukses hanya jika backend read-back mengonfirmasi.
- Jika ada warning "belum terverifikasi", jangan anggap perubahan sudah tersimpan.
- Draft Config/Email/Sheets dipakai bersama; simpan dari salah satu tab akan menyimpan draft config aktif.
- Setelah ubah Apps Script/code backend, deploy **New version**.

---

## 7. Operasional Booking

### 7.1 Dari Halaman Publik `/`

Ini alur saat tamu membuat booking.

```mermaid
flowchart TD
  V1[Tamu buka /] --> V2[Isi wizard & submit]
  V2 --> V3{Validasi backend/kapasitas OK?}
  V3 -- Tidak --> V4[Tampilkan error, minta pilih slot/data lain]
  V3 -- Ya --> V5{Mode persetujuan}
  V5 -- Manual --> V6[Booking pending<br/>Email pending jika aktif]
  V5 -- Auto-confirm --> V7[Booking approved<br/>Email persetujuan/kalender jika aktif]
  V6 --> A1[Admin review di Daftar Reservasi]
  V7 --> A1
  A1 --> A2{Aksi admin}
  A2 -->|Approve| A3[Disetujui + email/kalender]
  A2 -->|Decline| A4[Ditolak + email penolakan]
  A2 -->|Reschedule| A5[Jadwal berubah + email reschedule/kalender]
  A2 -->|Complete| A6[Selesai + thank-you jika eligible]
  A2 -->|Cancel/No Show| A7[Dibatalkan/No Show + sinkron kalender]
  V6 --> S1{Self-service publik aktif?}
  V7 --> S1
  S1 -- Ya --> S2[Tamu bisa lookup/cancel/reschedule<br/>dengan Booking ID + Kode Konfirmasi]
  S1 -- Tidak --> S3[Hubungi admin untuk perubahan]
```

#### Langkah Pengunjung

1. Buka `/`.
2. Isi **Identitas Diri** (nama, email, WhatsApp, organisasi jika diminta).
3. Pilih **Jadwal & Slot** yang tersedia. Jika tanggal adalah **Hari Acara Khusus** (mis. HUT RAnS, Maulid Nabi, Lebaran), tanggal akan ditandai sebagai acara. Event `full_day` mengunci tujuan kunjungan sepanjang hari; event `time_window` hanya mencadangkan periode waktu acara untuk tujuan acara, sedangkan tujuan kunjungan biasa tetap bisa dipilih di luar periode tersebut.
4. Isi **Rencana Kunjungan** (tujuan, jumlah pengunjung, catatan/donasi, dan persetujuan). Untuk event `full_day`, tujuan dikunci otomatis. Untuk event `time_window`, pilih tujuan acara di dalam periode acara atau tujuan biasa di luar periode acara.
5. Review di **Konfirmasi**, lalu kirim.

#### Yang Terjadi Setelah Submit

| Mode approval | Status awal | Yang diharapkan |
|---|---|---|
| **Manual** | `pending` / Menunggu | Admin perlu review; email pending dapat terkirim |
| **Auto-confirm** | `approved` / Disetujui | Booking langsung disetujui; email/calendar bisa langsung jalan |

Pengunjung mendapat layar sukses berisi Booking ID + Kode Konfirmasi.

#### Contoh Skenario Publik

- **Booking berhasil (pending):** Tamu memilih slot tersedia, submit, status `pending`, admin melihat booking baru di Daftar Reservasi.
- **Booking ditolak karena slot penuh:** Saat submit, backend memvalidasi ulang dan menolak jika slot baru saja penuh. Tamu diminta pilih slot lain.
- **Self-service (jika aktif):** Tamu bisa lookup/cancel/reschedule dengan Booking ID + Kode Konfirmasi. Pembatalan oleh tamu mengirim email konfirmasi pembatalan jika event notifikasi aktif.

### 7.2 Dari Portal Admin `/buna`

#### Membuat Booking Manual

1. Buka `/buna`.
2. Klik **Tambah reservasi** (tombol/FAB, jika punya permission).
3. Isi data tamu, tujuan, tanggal/slot, catatan.
4. Simpan.

**Gunakan ini untuk:** walk-in, koordinasi telepon/WA, koreksi operasional yang perlu dicatat resmi.

#### Melihat dan Memproses Booking

1. Buka **Daftar Reservasi**.
2. Gunakan search/filter status/sort.
3. Klik booking untuk buka detail.
4. Pilih aksi sesuai status dan permission.

### 7.3 Approve, Reject, Reschedule, Complete, Cancel

| Aksi | Dari status | Ke status | Kapan dipakai | Efek samping |
|---|---|---|---|---|
| **Setujui / Approve** | `pending` | `approved` | Booking valid dan diterima | Email approval + calendar sync (sesuai config) |
| **Tolak / Reject** | `pending` | `declined` | Slot tidak bisa diterima / alasan operasional | Email rejection; isi alasan admin bila ada |
| **Ubah Jadwal / Reschedule** | `pending`/`approved`* | tetap | Perlu pindah tanggal/slot | Validasi ulang slot/kapasitas; email schedule change + calendar sync |
| **Selesai / Complete** | `approved` | `completed` | Kunjungan terlaksana | Thank-you email hanya jika eligible & belum terkirim |
| **Tidak Hadir / No Show** | `approved` | `no_show` | Tamu tidak datang | Tidak ada email status; calendar lifecycle sync tetap jalan |
| **Batalkan / Cancel** | `pending`/`approved` | `cancelled` | Dibatalkan sesuai kebijakan | Tidak ada email status; calendar lifecycle sync tetap jalan |

\*Reschedule `approved` hanya jika kebijakan `allowApprovedScheduleEdit` aktif.

#### Contoh Approve

1. Filter **Menunggu**.
2. Buka booking.
3. Cek detail/catatan/kapasitas.
4. Klik **Setujui**.
5. Pastikan status berubah ke `Disetujui`.

#### Contoh Reject

1. Buka booking `pending`.
2. Klik **Tolak**.
3. Isi alasan yang jelas, mis. "Kuota pengasuh penuh pada jam tersebut".
4. Konfirmasi.
5. Pastikan status `Ditolak`; email penolakan terkirim jika aktif.

#### Contoh Undo

Jika Anda klik aksi status (Setujui/Tolak/Selesai/Batal/Tidak Hadir), aksi akan masuk **jendela urungkan** (toast). Selama jendela ini, perubahan status dan email belum difinalisasi.
- **Urungkan**: membatalkan aksi sebelum finalisasi (tidak ada perubahan status/email).
- **Timer habis / toast ditutup (X)**: aksi difinalisasi. Status diperbarui dan email notifikasi terkait dikirim sekali (jika aktif/eligible). Pada tampilan detail reservasi, modal akan tertutup saat timer habis.
- Jika pembatalan terjadi setelah commit sudah berjalan/selesai, sistem mengembalikan status dan `adminNotes` sebelumnya dengan `skipNotification` sehingga email notifikasi tidak dikirim ulang; calendar sync tetap berjalan.

---

## 8. Kalender, Email, Log, dan Integrasi

### Kalender & Kepadatan

- Lihat mode **Bulan/Minggu/Agenda**.
- Klik tanggal untuk **Rincian Harian**.
- Tutup/buka tanggal tertentu dari Rincian Harian (blokir eksplisit).
- Tanggal lampau menampilkan okupansi historis, bukan ketersediaan booking baru.

### Template Email Notifikasi

- Edit subject/body template (7 template: Registrasi Masuk, Persetujuan, Perubahan Jadwal, **Batal Jadwal**, Penolakan, Pengingat, Terima Kasih/Post-Visit).
- Template **Batal Jadwal** dikirim saat tamu membatalkan reservasi sendiri melalui layanan mandiri publik (jika event pembatalan aktif).
- Gunakan variabel seperti `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{adminNotes}}`, `{{bookingURL}}`.
- Preview dan kirim test email sebelum dipakai.
- Simpan dengan verifikasi.

### Log Aktivitas

- Filter berdasarkan action/actor/date/outcome/keyword.
- Gunakan untuk investigasi: siapa mengubah status, kapan, dan hasilnya.
- Ekspor CSV bila perlu (ingat data bisa berisi PII).

### Google Sheets & Script

- Tempel/test webhook `/exec`.
- Cek Spreadsheet ID.
- Salin `Code.gs` generated.
- Jika fitur baru tidak muncul: deploy **New version** di Apps Script.

---

## 9. Pencarian Global & Pintasan Keyboard

### Pencarian Global

Buka dengan `Ctrl/⌘+K`, `/`, atau `F` (di luar field ketik).

Bisa mencari:

- Booking (nama, email, WA, ID, kode konfirmasi)
- Navigasi tab/halaman
- Aksi cepat

Contoh query:

```text
leo status:selesai
email:budi@example.com
wa:0812
nama:leo
id:RANS-202611-001
```

### Pintasan

| Shortcut | Aksi |
|---|---|
| `Ctrl/⌘+K` | Buka/tutup global search |
| `/` atau `F` | Buka global search |
| `N` | Buat booking baru (jika punya permission) |
| `R` | Refresh data |
| `1`–`7` | Pindah tab (1 Reservasi, 2 Kalender, 3 Email, 4 Log Aktivitas, 5 Akses & Peran, 6 Konfigurasi, 7 Sheets & Script) |
| `?` | Bantuan pintasan |
| `Esc` | Tutup dialog/palette |

> Pintasan huruf tidak aktif saat Anda mengetik di input/textarea.

---

## 10. Troubleshooting Cepat untuk Pengguna

```mermaid
flowchart TD
  A[Masalah dilaporkan] --> B{Kategori}
  B -->|Login / akses| C{Apa yang terjadi?}
  C -->|Tidak bisa login| C1[Cek akun diprovinsi & aktif<br/>OAuth client/origin, domain benar]
  C -->|Login tapi aksi hilang/403| C2[Cek role/permission<br/>Minta Super Admin]
  B -->|Operasional booking| D{Apa yang terjadi?}
  D -->|Tidak bisa approve/ubah| D1[Cek eligibility status, permission,<br/>validasi slot/capacity]
  D -->|Aksi salah| D2[Gunakan toast Undo jika tersedia<br/>Atau koreksi dengan aksi yang tepat]
  B -->|Config / sync| E{Apa yang terjadi?}
  E -->|Config tidak tersimpan| E1[Cari pesan simpan terverifikasi<br/>Cek koneksi webhook/backend]
  E -->|Data beda antar perangkat| E2[Pastikan webhook URL sama<br/>Bukan mode local]
  B -->|Email / kalender| F[Cek toggle/template notifikasi<br/>Izin Gmail, ErrorLogs/Execution log<br/>Calendar ID & status sinkron]
  B -->|/buna blank atau 404| G[Masalah SPA fallback/deploy<br/>Hubungi SysAdmin]
```

| Masalah | Cek cepat |
|---|---|
| Tidak bisa login Google | Akun belum diprovinsi, status suspended, OAuth Client ID/origin salah |
| Aksi tombol tidak ada | Permission role tidak cukup; hubungi Super Admin |
| Booking tidak bisa disetujui/diubah | Status tidak sesuai, permission kurang, atau validasi slot/capacity gagal |
| Perubahan config tidak tersimpan | Pastikan pesan simpan verified; cek koneksi webhook/backend |
| Email tidak terkirim | Cek toggle notifikasi, template, Gmail permission, Apps Script log |
| Search tidak menemukan booking | Coba ID/email/WA; hapus filter status/tanggal |
| `/buna` blank/404 saat refresh | Masalah deploy SPA fallback; hubungi SysAdmin |

---

## 11. Istilah Penting

| Istilah | Arti |
|---|---|
| **Booking ID** | Identitas reservasi, mis. `RANS-...` |
| **Kode Konfirmasi** | Kode verifikasi publik untuk self-service |
| **Pending** | Menunggu review admin |
| **Approved** | Disetujui |
| **Declined** | Ditolak |
| **Completed** | Kunjungan selesai |
| **Cancelled** | Dibatalkan |
| **No Show** | Tamu tidak hadir |
| **RBAC** | Role-Based Access Control; akses berdasarkan role/permission |
| **Webhook mode** | Frontend terhubung ke Apps Script `/exec` + Google Sheets |
| **Read-back verified save** | Simpan dianggap sukses hanya setelah backend mengembalikan data tersimpan |
