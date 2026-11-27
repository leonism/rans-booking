# Panduan Pengguna — Rans Booking

Panduan ini menjelaskan cara menggunakan aplikasi **Rans Booking** untuk dua kelompok pengguna:

- **Pengunjung/publik** — keluarga, komunitas, donatur, atau rombongan yang ingin menjadwalkan kunjungan ke Rumah Anak Surga (RAnS) Semarang.
- **Pengurus/Buna (admin)** — tim yang mengelola permohonan kunjungan, kapasitas, komunikasi, dan pengaturan sistem.

> Istilah di aplikasi sebagian besar menggunakan Bahasa Indonesia (mis. *Daftar Reservasi*, *Kalender & Kepadatan*, *Pengurus Bertugas*). Panduan ini mengikuti istilah tersebut.

---

## TOC (Table of Contents)

1. [Gambaran singkat](#1-gambaran-singkat)
2. [Akses aplikasi](#2-akses-aplikasi)
3. [Panduan pengunjung (publik)](#3-panduan-pengunjung-publik)
   - [3.1 Alur pemesanan kunjungan (Wizard 4 langkah)](#31-alur-pemesanan-kunjungan-wizard-4-langkah)
   - [3.2 Setelah berhasil mengirim (Layar Sukses)](#32-setelah-berhasil-mengirim-layar-sukses)
   - [3.3 Status awal reservasi](#33-status-awal-reservasi)
   - [3.4 Tips untuk pengunjung](#34-tips-untuk-pengunjung)
   - [3.5 Kelola reservasi mandiri (Self-Service Publik)](#35-kelola-reservasi-mandiri-self-service-publik)
4. [Panduan admin/pengurus (Buna)](#4-panduan-adminpengurus-buna)
   - [4.1 Masuk ke portal admin](#41-masuk-ke-portal-admin)
   - [4.2 Navigasi utama dashboard](#42-navigasi-utama-dashboard)
   - [4.3 Status reservasi dan tindakan](#43-status-reservasi-dan-tindakan)
     - [Siklus status reservasi](#siklus-status-reservasi)
   - [4.4 Menyimpan konfigurasi (penting)](#44-menyimpan-konfigurasi-penting)
   - [4.5 Pintasan keyboard & aksesibilitas](#45-pintasan-keyboard--aksesibilitas)
5. [Modul & fungsi admin](#5-modul--fungsi-admin)
   - [5.1 Modul: Daftar Reservasi](#51-modul-daftar-reservasi)
   - [5.2 Modul: Kalender & Kepadatan](#52-modul-kalender--kepadatan)
   - [5.3 Modul: Template Email Notifikasi](#53-modul-template-email-notifikasi)
   - [5.4 Modul: Konfigurasi Sistem](#54-modul-konfigurasi-sistem)
     - [5.4.1 Subtab: Ketersediaan](#541-subtab-ketersediaan)
     - [5.4.2 Subtab: Alur Reservasi](#542-subtab-alur-reservasi)
     - [5.4.3 Subtab: Kuota & Batas](#543-subtab-kuota--batas)
     - [5.4.4 Subtab: Formulir & Identitas](#544-subtab-formulir--identitas)
     - [5.4.5 Subtab: Notifikasi & Otomasi](#545-subtab-notifikasi--otomasi)
     - [5.4.6 Subtab: Konten Publik](#546-subtab-konten-publik)
     - [5.4.7 Subtab: Keamanan & Tampilan](#547-subtab-keamanan--tampilan)
   - [5.5 Modul: Log Aktivitas](#55-modul-log-aktivitas)
   - [5.6 Modul: Google Sheets & Script](#56-modul-google-sheets--script)
   - [5.7 Modul: Akses & Peran](#57-modul-akses--peran)
6. [Skenario penggunaan umum](#6-skenario-penggunaan-umum)
7. [FAQ & pemecahan masalah pengguna](#7-faq--pemecahan-masalah-pengguna)
8. [Referensi dokumen terkait](#8-referensi-dokumen-terkait)

---

## 1. Gambaran singkat

Rans Booking membantu RAnS menerima dan mengelola reservasi kunjungan secara tertib agar:

- pengunjung mudah memilih jadwal yang tersedia,
- kapasitas dan aturan kunjungan (jam operasional, jeda istirahat balita, kuota, batas waktu) tetap terjaga,
- pengurus dapat meninjau, menyetujui/menolak, menjadwalkan ulang, dan berkomunikasi dengan pengunjung,
- data tersimpan terpusat (umumnya di Google Sheets melalui Apps Script) dan dapat dipantau secara data-driven.

Lihat alur visual di [`DIAGRAM.md`](./DIAGRAM.md).

---

## 2. Akses aplikasi

| Peran | URL | Keterangan |
| --- | --- | --- |
| Pengunjung (publik) | `/` | Formulir/wizard pemesanan kunjungan |
| Pengurus/Buna (admin) | `/buna/` | Portal admin dengan Google Sign-In + RBAC |
| Akun baca-saja / terbatas | `/buna/` | Role/permission ditentukan oleh Super Admin (mis. Viewer, Booking Manager, custom role) |

Catatan:
- Login admin menggunakan **Google Sign-In**. Tidak ada password/sistem undangan; akun harus diprovinsi oleh Super Admin di **Akses & Peran**.
- Bootstrap Super Admin default: `optikalbahari@gmail.com` (idempoten, dikonfigurasi lewat Script Property `BOOTSTRAP_SUPERADMIN_EMAIL` / env).
- Tampilan dan fitur mengikuti konfigurasi aktif dan permission akun yang login.
- Ketersediaan slot dihitung dari aturan sistem dan data reservasi yang berlaku; backend tetap memvalidasi ulang saat pengajuan.

---

## 3. Panduan pengunjung (publik)

Bagian ini menjelaskan pengalaman pengunjung dari awal membuka halaman, mengisi formulir, menerima hasil, hingga mengelola reservasi sendiri (jika diaktifkan).

### 3.1 Alur pemesanan kunjungan (Wizard 4 langkah)

Wizard publik membagi pemesanan menjadi 4 langkah agar data mudah dicek dan kesalahan bisa diperbaiki sebelum dikirim.

#### Langkah 1 — Identitas Diri

**Fungsi:** mengumpulkan identitas dan kontak pengunjung untuk konfirmasi, notifikasi, dan koordinasi.

| Sub-field | Wajib? | Validasi/perilaku | Apa yang diharapkan |
|---|---|---|---|
| Nama lengkap | Ya | Minimal 3 karakter; divalidasi on-the-fly saat mengetik/keluar field | Jika terlalu pendek, error muncul; saat diperbaiki, error hilang |
| Email | Ya | Format email valid (mis. `nama@domain.com`) | Email dipakai untuk notifikasi/status sesuai konfigurasi |
| WhatsApp | Ya | 9–15 digit angka | Nomor dipakai untuk koordinasi; format salah menampilkan error |
| Organisasi/Komunitas | Tergantung konfigurasi | Bisa opsional/wajib/tersembunyi sesuai kebijakan form/tujuan | Field yang tidak relevan bisa disembunyikan; field wajib memblokir lanjut |

**Contoh:** Pengunjung mengetik nama "Ay" lalu pindah field — sistem menampilkan error nama minimal 3 karakter. Saat dilengkapi menjadi "Ayu", error hilang tanpa perlu menekan tombol submit.

#### Langkah 2 — Rencana Kunjungan

**Fungsi:** menentukan tujuan, jumlah rombongan, dan informasi pendukung.

| Sub-field | Wajib? | Validasi/perilaku | Apa yang diharapkan |
|---|---|---|---|
| Tujuan kunjungan | Ya | Dipilih dari daftar tujuan aktif (`visitPurposes`) | Opsi/aturan dapat berubah sesuai konfigurasi admin |
| Jumlah pengunjung | Ya | Dibatasi oleh aturan sistem dan aturan tujuan (min/max) | Tombol +/- dan validasi mencegah angka di luar batas |
| Catatan/Donasi | Tergantung konfigurasi/tujuan | Bisa opsional/wajib/tersembunyi | Jika wajib dan kosong, error muncul; saat diisi, error hilang |

**Contoh:** Pengunjung memilih tujuan yang mewajibkan catatan donasi. Jika field dibiarkan kosong lalu lanjut, sistem menampilkan error; setelah catatan diisi, tombol **Selanjutnya** bisa lanjut.

#### Langkah 3 — Jadwal & Slot

**Fungsi:** memilih tanggal/slot yang benar-benar tersedia berdasarkan aturan sistem.

| Sub-komponen | Fungsi | Apa yang diharapkan |
|---|---|---|
| Pilihan tanggal | Memilih hari kunjungan | Tanggal yang lewat/tutup/diblokir/penuh tidak tersedia |
| Grid slot waktu | Memilih jam kunjungan | Slot menampilkan ketersediaan/sisa kapasitas/alasan tidak tersedia |
| Persetujuan/pedoman | Konfirmasi kepatuhan aturan kunjungan | Checkbox wajib sebelum lanjut ke Konfirmasi |

**Alasan slot/tanggal bisa tidak tersedia:**
- Tanggal sudah lewat.
- Hari operasional tutup.
- Tanggal diblokir (blokir eksplisit/pola berulang).
- Waktu di luar jam operasional atau masuk jeda istirahat/blokir waktu.
- Tidak memenuhi lead time (batas minimum pemesanan sebelum kunjungan).
- Kuota slot penuh atau kuota harian penuh.

**Contoh:** Pengunjung memilih tanggal besok, tetapi slot 11:30-12:30 tidak bisa dipilih karena masuk waktu jeda. Sistem menampilkan slot sebagai tidak tersedia; pengunjung memilih 13:30-14:30 yang masih memiliki sisa kapasitas.

#### Langkah 4 — Konfirmasi

**Fungsi:** review akhir sebelum submit.

- Menampilkan ringkasan identitas, tujuan, jumlah rombongan, tanggal/slot, dan catatan.
- Pengunjung bisa kembali ke langkah sebelumnya untuk memperbaiki data.
- Saat submit, sistem backend memvalidasi ulang aturan/kapasitas (otoritatif).

**Contoh:** Dua orang membuka slot yang sama. Orang pertama berhasil; orang kedua mendapat pesan penolakan karena slot baru saja penuh. Data yang sudah diisi tetap ada agar bisa memilih slot lain.

### 3.2 Setelah berhasil mengirim (Layar Sukses)

Layar sukses adalah pusat informasi pasca-submit. Simpan informasi ini.

| Sub-komponen | Fungsi | Apa yang diharapkan |
|---|---|---|
| Kode Registrasi Kunjungan (Booking ID) | Identitas reservasi | Dipakai saat konfirmasi/komunikasi dengan pengurus |
| Kode Konfirmasi | Kunci self-service | Dipakai bersama Booking ID untuk Kelola Reservasi (jika aktif) |
| Salin kode | Menyalin cepat | Kode dapat ditempel ke WhatsApp/email/catatan pribadi |
| Tambah ke Google Calendar / Unduh `.ics` | Simpan jadwal ke kalender pribadi | Pengunjung mendapat pengingat di kalender mereka |
| WhatsApp konfirmasi | Kirim pesan pra-isi ke nomor RAnS | Template pesan bisa disesuaikan admin; nomor tujuan mengikuti kontak organisasi |
| Kelola / Batalkan Reservasi | Masuk ke self-service | Hanya tampil jika fitur self-service publik aktif |
| Notifikasi email | Konfirmasi otomatis | Bergantung konfigurasi event notifikasi dan validitas email |

**Contoh:** Setelah submit, pengunjung menyalin Booking ID dan Kode Konfirmasi, lalu mengunduh `.ics`. Jika jadwal berubah, mereka bisa kembali lewat tombol **Kelola / Batalkan Reservasi** (jika aktif).

### 3.3 Status awal reservasi

| Mode persetujuan | Status awal | Efek yang diharapkan |
|---|---|---|
| Manual | `pending` / Menunggu | Pengurus meninjau; pengunjung menunggu persetujuan/penolakan |
| Auto-confirm | `approved` / Disetujui | Reservasi langsung disetujui; email/kalender dapat langsung terpicu sesuai konfigurasi |

### 3.4 Tips untuk pengunjung

- Ajukan jadwal lebih awal (memperhatikan lead time dan ketersediaan kuota).
- Periksa kembali tanggal, jam, dan jumlah rombongan sebelum kirim.
- Simpan **Booking ID** dan **Kode Konfirmasi**.
- Jika slot penuh, coba tanggal/jam lain atau kurangi jumlah rombongan bila memungkinkan.
- Cek folder Spam/Junk bila email konfirmasi belum terlihat.

### 3.5 Kelola reservasi mandiri (Self-Service Publik)

Modul ini aktif hanya jika admin mengaktifkan **Layanan Mandiri Publik**.

#### Sub-modul & alur

1. **Masuk ke modal Kelola Reservasi**
   - Dari halaman `/`: klik **“Sudah punya reservasi? Kelola di sini”**.
   - Dari layar sukses: klik **“Kelola / Batalkan Reservasi”**.
2. **Verifikasi booking**
   - Masukkan **ID Reservasi** dan **Kode Konfirmasi**.
   - Sistem mencari booking yang cocok; jika tidak cocok, tampilkan error dan minta cek ulang.
3. **Lihat detail & izin aksi**
   - Sistem menampilkan status/jadwal ringkas dan hanya aksi yang diizinkan.
4. **Aksi yang tersedia**
   - **Ubah Jadwal**: pilih tanggal/slot baru yang tersedia. Validasi kapasitas/aturan publik tetap berlaku.
   - **Batalkan Reservasi**: batalkan sesuai kebijakan (`publicCancelEnabled`, status, aturan approval).
   - **Reservasi selesai (`completed`)**: sistem menampilkan CTA untuk membuat reservasi baru (teks mengikuti bahasa aktif EN/ID).

#### Contoh use case

- **Ubah jadwal:** Pengunjung memiliki reservasi pending besok tetapi ingin pindah ke lusa. Mereka membuka Kelola Reservasi, memasukkan Booking ID + Kode Konfirmasi, memilih slot lusa yang tersedia, lalu menyimpan. Yang diharapkan: jadwal diperbarui, notifikasi/log/sinkron kalender berjalan sesuai konfigurasi.
- **Batalkan:** Pengunjung tidak bisa hadir. Mereka membuka Kelola Reservasi dan membatalkan. Yang diharapkan: status menjadi dibatalkan (jika diizinkan), sistem memperbarui kalender/log sesuai mode.
- **Booking completed:** Pengunjung mengecek booking lama yang sudah selesai. Yang diharapkan: sistem tidak menawarkan reschedule/cancel normal, tetapi menampilkan CTA “buat reservasi baru”.

#### Batasan penting

- Fitur tampil hanya jika `approvalWorkflow.publicSelfServiceEnabled` aktif.
- Izin batal/ubah jadwal publik bergantung `publicCancelEnabled` / `publicRescheduleEnabled` dan status booking.
- Backend tetap otoritatif: slot yang tampak tersedia bisa ditolak jika baru saja terisi.

---

## 4. Panduan admin/pengurus (Buna)

Bagian ini menjelaskan cara masuk, memahami dashboard, menjalankan aksi reservasi, dan menyimpan konfigurasi dengan aman.

### 4.1 Masuk ke portal admin

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Google Sign-In | Autentikasi pengurus | Frontend mendapat Google ID credential, backend memverifikasi token (`aud/iss/exp/email_verified/sub`) dan memetakan ke akun admin aktif yang diprovinsi |
| RBAC & permission | Otorisasi berbasis peran | Tab/aksi hanya tampil jika permission ada; backend tetap menolak aksi yang tidak diizinkan |
| Bootstrap Super Admin | Akses awal aman | `optikalbahari@gmail.com` (default) diprovinsi idempoten sebagai Super Admin; tidak bisa diklaim hanya dengan mengetik email |
| Pemulihan koneksi webhook | Memperbaiki URL `/exec` saat login gagal/sync bermasalah | Admin dapat mengatur URL webhook dari layar login tanpa sesi aktif |
| Sesi & revokasi | Keamanan sesi | Sesi kedaluwarsa mengikuti `securitySettings.sessionTimeoutHours`; logout/suspend/perubahan role-permission dapat mencabut sesi |

**Contoh:** Super Admin login dengan Google, membuka **Akses & Peran**, memprovinsi akun `staff@...` sebagai Booking Manager. Saat role diubah atau akun di-suspend, sesi aktif akun tersebut dicabut dan akses ditolak pada permintaan berikutnya.

### 4.2 Navigasi utama dashboard

#### Sub-modul shell admin

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Header & status sync | Menunjukkan mode data, status sinkron, waktu sync terakhir | Admin tahu apakah data berasal dari webhook/API/local dan apakah sinkron berhasil |
| Kartu KPI | Ringkasan operasional cepat | Pending, terjadwal, pengunjung hari ini, mode persetujuan; dapat dipakai sebagai konteks/filter cepat |
| Tab admin | Navigasi modul kerja | 7 tab: Daftar Reservasi, Kalender & Kepadatan, Template Email Notifikasi, Log Aktivitas, Akses & Peran, Konfigurasi Sistem, Google Sheets & Script (ditampilkan sesuai permission) |
| FAB Tambah Reservasi | Input reservasi manual | Tersedia dari dashboard; membuka modal pembuatan booking |
| Refresh/Logout | Kontrol sesi dan data | Refresh memuat ulang data; logout mengakhiri sesi dan membersihkan cache PII sesuai aturan |
| Pencarian global (Command Palette) | Cari & navigasi cepat | `Ctrl/⌘+K` atau klik field pencarian di toolbar Reservasi membuka pencarian global. Mencari reservasi (nama, email, WhatsApp, ID, kode konfirmasi), tab/halaman admin, sub-bagian konfigurasi, dan aksi cepat. Mendukung Bahasa + English dan filter lanjutan seperti `leo status:selesai`, `email:budi`, `wa:0812`. |
| Pintasan keyboard | Aksi cepat | `Ctrl/⌘+K` buka pencarian global, `/` atau `F` buka pencarian global, `N` tambah reservasi, `R` refresh, `1-6` pindah tab, `?` bantuan, `Esc` tutup dialog; pintasan huruf tidak aktif saat mengetik di input/textarea/contenteditable |

**Contoh:** Pengurus menekan `Ctrl+K`, mengetik `leo status:selesai`, lalu Enter pada hasil reservasi. Yang diharapkan: sistem membuka tab Reservasi dan menampilkan detail booking yang cocok. Pengurus juga bisa mengetik "notifikasi" untuk langsung lompat ke sub-bagian konfigurasi terkait.

### 4.3 Status reservasi dan tindakan

Status reservasi adalah "posisi" booking dalam alur operasional: dari permintaan masuk, ditinjau, disetujui, hingga selesai kunjungan atau ditutup. Status menentukan tindakan apa yang bisa dilakukan admin/pengunjung, notifikasi apa yang dikirim, dan bagaimana kalender disinkronkan.

#### Siklus status reservasi

**Konsep siklus:**

1. **Masuk (Created)** - pengunjung mengirim formulir, atau admin membuat reservasi manual.
2. **Menunggu review (`pending`)** - status awal saat mode persetujuan manual. Reservasi menunggu keputusan pengurus.
3. **Disetujui (`approved`)** - reservasi diterima. Slot dianggap terpakai; kalender/email persetujuan dapat terpicu.
4. **Selesai (`completed`)** - kunjungan sudah terlaksana. Dapat ditandai manual oleh admin atau otomatis oleh sistem setelah waktu kunjungan selesai + grace period (sesuai konfigurasi).
5. **Ditutup tanpa kunjungan** - `declined` (ditolak saat review), `cancelled` (dibatalkan oleh admin/pengunjung sesuai kebijakan), atau `no_show` (tamu tidak hadir pada reservasi yang sudah disetujui).

```mermaid
stateDiagram-v2
    [*] --> pending: Submit (manual) / Admin buat pending
    [*] --> approved: Submit (auto-confirm / syarat auto-approve terpenuhi)

    pending --> approved: Setujui
    pending --> declined: Tolak (alasan sesuai kebijakan)
    pending --> cancelled: Batalkan

    approved --> completed: Tandai selesai / Auto-complete
    approved --> no_show: Tandai tidak hadir
    approved --> cancelled: Batalkan

    declined --> [*]
    completed --> [*]
    cancelled --> [*]
    no_show --> [*]

    note right of approved
      Ubah jadwal dapat dilakukan
      saat pending/approved
      (sesuai kebijakan).
      Urungkan (undo) mengembalikan
      status + catatan admin sebelumnya.
    end note
```

**Aturan penting:**

- **Status awal** bergantung mode persetujuan: `manual` → `pending`, `auto_confirm` atau kondisi auto-approve terpenuhi → `approved`.
- **Ubah jadwal** bukan perubahan status, tetapi dapat memicu email perubahan jadwal dan sinkron kalender.
- **Undo/Urungkan** adalah aksi pemulihan: mengembalikan status dan `adminNotes` sebelumnya. Undo menggunakan `skipNotification` sehingga email notifikasi tidak dikirim ulang; sinkron kalender tetap berjalan.
- **Efek samping** berbeda per status: approval/decline/schedule change dapat mengirim email; `no_show` dan `cancelled` tidak mengirim email status, tetapi lifecycle kalender tetap disinkronkan.
- Backend adalah sumber kebenaran: UI hanya menampilkan aksi yang valid untuk status/izin saat ini.

#### Status

| Status | Arti | Biasanya muncul saat |
|---|---|---|
| `pending` | Menunggu persetujuan | Pengunjung submit di mode manual, atau admin membuat booking pending |
| `approved` | Disetujui | Admin menyetujui atau auto-confirm aktif |
| `declined` | Ditolak | Admin menolak dengan alasan/catatan |
| `completed` | Selesai hadir | Admin menandai selesai atau otomasi penyelesaian berjalan |
| `cancelled` | Dibatalkan | Admin/pengunjung membatalkan sesuai izin |
| `no_show` | Tidak hadir | Admin menandai tamu tidak datang |

#### Aksi & efek samping

| Aksi | Status sumber → target | Validasi/aturan | Efek yang diharapkan |
|---|---|---|---|
| Setujui | `pending` → `approved` | Booking valid | Status berubah; email approval & calendar sync dapat berjalan |
| Tolak | `pending` → `declined` | Alasan/catatan admin (sesuai kebijakan) | Email penolakan berisi alasan bila ada |
| Tandai Selesai Hadir | `approved` → `completed` | Manual/otomatis sesuai config | Thank-you email hanya jika eligible dan belum terkirim |
| Tandai Tidak Hadir | `approved` → `no_show` | - | Tidak ada email status; calendar lifecycle sync tetap berjalan |
| Batalkan Kunjungan | `pending/approved` → `cancelled` | Kebijakan pembatalan | Tidak ada email status; calendar lifecycle sync tetap berjalan |
| Ubah Jadwal | `pending/approved` (approved jika diizinkan) | Cek slot/kapasitas/aturan; tanggal+jam sama = unchanged | Jika unchanged: UI blokir simpan, backend no write/email/log. Jika berubah: simpan, email scheduleChange, calendar sync |
| Resync Kalender | Status aktif sesuai konteks | Mode webhook GAS | Sinkronisasi ulang event kalender untuk booking terkait |
| Urungkan (Undo) | Kembali ke status/catatan sebelumnya | Toast undo tersedia | Mengirim `skipNotification=true`, memulihkan `adminNotes` sebelumnya, tidak kirim ulang email notifikasi; calendar sync tetap berjalan |

**Contoh:** Admin tidak sengaja menekan "Tandai Selesai Hadir". Mereka klik **Urungkan** dari toast. Yang diharapkan: status kembali ke `approved`, `adminNotes` sebelumnya pulih, tidak ada email thank-you/undo tambahan, kalender tetap disinkronkan sesuai lifecycle.

### 4.4 Menyimpan konfigurasi (penting)

#### Aturan simpan

| Sub-modul | Perilaku | Apa yang diharapkan |
|---|---|---|
| Draft bersama | Config, Email, Sheets berbagi draft | Edit di satu tab terlihat konsisten sebelum simpan |
| Simpan terverifikasi | Backend menyimpan lalu read-back | Pesan sukses hanya muncul jika backend mengonfirmasi nilai tersimpan |
| Gagal verifikasi | Simpan ditolak/tidak terkonfirmasi | Draft tetap ada; jangan anggap data persisten; perbaiki koneksi lalu simpan ulang |
| Deploy GAS | Kode Apps Script baru | Menempel `Code.gs` saja tidak cukup; harus publish New version agar `/exec` memakai kode baru |

**Contoh:** Admin mengubah kuota harian lalu klik Simpan. Jika sukses, pesan menyebut "tersimpan ke Google Spreadsheet". Jika gagal read-back, tampil peringatan dan nilai belum boleh dianggap tersimpan.

### 4.5 Pintasan keyboard & aksesibilitas

Bagian ini merangkum pintasan keyboard admin dan perilaku aksesibilitas yang penting untuk operator.

#### Pintasan keyboard admin

Pintasan aktif di dashboard admin (`/buna/`). Pintasan huruf tunggal **tidak aktif** saat Anda mengetik di input, textarea, select, atau field `contenteditable`, dan tidak aktif saat kombinasi modifier (Ctrl/⌘/Alt) dipakai kecuali disebutkan.

| Pintasan | Aksi | Catatan |
| --- | --- | --- |
| `Ctrl/⌘ + K` | Buka pencarian global / command palette | Cari reservasi, navigasi, dan aksi cepat. |
| `/` atau `F` | Buka pencarian global | Alternatif cepat dari keyboard. |
| `N` | Buat reservasi baru | Hanya owner; viewer tidak bisa membuat reservasi. |
| `R` | Muat ulang data | Refresh data admin dari backend aktif. |
| `1`–`6` | Pindah tab admin | 1 Reservasi, 2 Kalender, 3 Email, 4 Log Aktivitas, 5 Konfigurasi, 6 Sheets & Script. |
| `?` | Buka/tutup bantuan pintasan | Menampilkan dialog daftar pintasan. |
| `Esc` | Tutup dialog/palette | Juga menutup modal yang sedang terbuka. |

#### Sintaks pencarian global (lanjutan)

Field pencarian di toolbar **Daftar Reservasi** membuka command palette yang sama.

| Contoh query | Hasil yang diharapkan |
| --- | --- |
| `leo` | Cari teks bebas: nama, email, WhatsApp, ID booking, atau fitur/halaman. |
| `leo status:selesai` | Gabungkan teks bebas + filter status. |
| `email:budi@example.com` | Filter berdasarkan email. |
| `wa:0812` / `whatsapp:0812` | Filter berdasarkan nomor WhatsApp/telepon. |
| `nama:leo` / `name:leo` | Filter berdasarkan nama tamu. |
| `id:RANS-...` / `booking:...` | Filter berdasarkan ID reservasi. |

> **Kunci filter yang didukung:** `status:`, `name:`/`nama:`, `email:`/`mail:`, `wa:`/`whatsapp:`/`phone:`/`telepon:`, `id:`/`booking:`. Nilai bisa memakai kutip, mis. `status:"tidak hadir"`.

#### Aksesibilitas

| Area | Perilaku yang diharapkan |
| --- | --- |
| Keyboard & fokus | Dialog/modal memiliki `role="dialog"`, `aria-modal`, judul berlabel, tutup `Esc`, focus trap, scroll lock, dan fokus kembali ke pemicu saat ditutup. |
| Pintasan & kontrol | Kontrol umum memiliki `aria-keyshortcuts`/`title` jika relevan; ikon-only button harus punya nama aksesibel (`aria-label`/`title`). |
| Fokus terlihat | Input/button/link mempertahankan indikator fokus terlihat (`focus:ring`/outline). Jangan hapus fokus visual. |
| Status & warna | Status reservasi tidak hanya dibedakan warna; label teks tetap ada. Kontras teks brand/placeholder mengikuti aturan aksesibilitas. |
| Reduced motion | Animasi yang ditulis menghormati `prefers-reduced-motion: reduce`; perubahan status tetap terbaca. |
| Bahasa & label | Halaman publik menggunakan `lang="id"`; field form memiliki label terkait; pesan error/validasi ditampilkan sebagai teks. |

> Untuk aturan desain/a11y lengkap, lihat [`DESIGN.md`](./DESIGN.md#11-accessibility).

---

## 5. Modul & fungsi admin

Bagian ini merinci setiap tab admin sebagai **modul utama**, **sub-modul/fungsi**, dan **contoh use case + apa yang diharapkan**.

### 5.1 Modul: Daftar Reservasi

Modul operasional harian untuk memproses permohonan kunjungan.

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Pencarian global & filter | Menemukan reservasi cepat | Field pencarian membuka global search (`Ctrl/⌘+K`): cari reservasi (nama, email, WhatsApp, ID, kode konfirmasi), navigasi halaman/sub-bagian config, dan aksi. Mendukung filter lanjutan seperti `status:selesai`, `nama:leo`, `email:`, `wa:`. Filter status/sort daftar tetap tersedia di toolbar. |
| KPI/konteks harian | Ringkasan beban kerja | Terlihat jumlah pending/terjadwal/pengunjung hari ini/mode persetujuan |
| Kapasitas Hari Ini | Memantau okupansi hari berjalan | Admin melihat sisa/terpakai kapasitas sebelum menyetujui/menambah booking |
| Jadwal Terdekat | Melihat kunjungan approved berikutnya | Panel ringkas membantu persiapan operasional; daftar panjang bisa di-scroll |
| Daftar/Tabel/Kartu booking | Menampilkan reservasi | Desktop: tabel; mobile/tablet portrait: kartu. Aksi sesuai status terlihat di konteks |
| Detail booking | Melihat info lengkap | Menampilkan identitas, jadwal, status, catatan, status sync kalender, aksi lanjutan |
| Aksi status/jadwal | Approve/decline/complete/no_show/cancel/edit/resync | Perubahan divalidasi; efek email/kalender/log mengikuti konfigurasi |
| Buat reservasi manual | Input booking oleh pengurus | Dipakai untuk walk-in/koordinasi offline; booking masuk ke sistem yang sama |

#### Contoh use case

- **Menyetujui pending:** Admin filter status *Menunggu*, buka detail, cek kapasitas, klik *Setujui*. Diharapkan: status jadi `approved`, email approval terkirim (jika aktif), event kalender tersinkron.
- **Menolak dengan alasan:** Admin klik *Tolak*, isi alasan "Kuota pengasuh penuh pada jam tersebut". Diharapkan: status `declined`, email penolakan memuat alasan.
- **Undo salah klik:** Admin klik *Tandai Selesai Hadir* lalu tekan *Urungkan*. Diharapkan: status dan `adminNotes` kembali seperti semula; tidak ada email notifikasi undo; kalender tetap sinkron.

### 5.2 Modul: Kalender & Kepadatan

Modul untuk melihat kapasitas, histori okupansi, dan mengelola penutupan tanggal.

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Mode Bulan | Grid bulanan | Melihat okupansi/ketersediaan per tanggal; tanggal lampau open day tampil sebagai rekaman `x/y` muted |
| Mode Minggu | 7 kartu hari | Ringkas okupansi, bar kapasitas, kunjungan aktif berikutnya |
| Mode Agenda | Daftar kunjungan mendatang | Dikelompokkan per tanggal/rentang (Hari Ini/Besok/7 Hari/30 Hari) |
| Rincian Harian | Detail tanggal terpilih | Menampilkan metrik kapasitas, slot breakdown, atau performa historis |
| Blokir/Buka Kembali tanggal | Tutup cepat tanggal spesifik | Menambah/hapus blokir eksplisit; tanggal tertutup tidak bisa dipilih untuk reservasi baru; booking existing tidak otomatis dibatalkan |
| Daftar Reservasi harian | Booking pada tanggal terpilih | Kartu ringkas read-only; pada desktop daftar panjang dapat di-scroll |

#### Contoh use case

- **Menutup tanggal mendadak:** Ada kegiatan internal Jumat ini. Admin buka Kalender → pilih tanggal → *Tutup Jadwal Tanggal Ini* → isi alasan. Diharapkan: tanggal menjadi diblokir, wizard publik tidak bisa memilih tanggal tersebut, reservasi existing tetap ada.
- **Evaluasi performa lampau:** Admin memilih tanggal minggu lalu. Diharapkan: panel menampilkan okupansi historis `x/y`, persentase, dan breakdown status, bukan status "tersedia untuk booking".

### 5.3 Modul: Template Email Notifikasi

Modul untuk mengelola komunikasi email transaksi.

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Pemilih template | Pilih jenis email | Pending, approval, schedule change, rejection, reminder, thank you |
| Editor subject/body | Ubah isi template | Mendukung variabel seperti `{{visitorName}}`, `{{bookingId}}`, `{{bookingURL}}`, dll. |
| Preview | Melihat hasil render | Admin mengecek tampilan sebelum simpan/kirim uji |
| Test send | Kirim uji ke email pengurus | Memastikan format/variabel/permission email berfungsi |
| Simpan draft config | Persist template | Disimpan lewat mekanisme simpan terverifikasi bersama config |

#### Contoh use case

- **Update link reschedule:** Admin menambahkan CTA `{{bookingURL}}` di template approval. Diharapkan: preview menampilkan URL yang benar (atau fallback default jika kosong), test email terkirim, dan setelah simpan terverifikasi template dipakai untuk approval berikutnya.

### 5.4 Modul: Konfigurasi Sistem

Modul pengaturan aturan operasional. **Semua subtab berbagi draft yang sama** dan disimpan melalui mekanisme **simpan terverifikasi (read-back)**. Jika simpan tidak terverifikasi, jangan anggap perubahan sudah persisten.

#### 5.4.1 Subtab: Ketersediaan

Mengatur kapan kunjungan bisa dipesan dan kapan ditutup.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Interval Slot & Jam Operasional Default** | Durasi interval slot, Jam Buka (default), Jam Selesai (default), Batas pilih tanggal (hari ke depan) | Menentukan kerangka slot harian default dan jendela pemesanan ke depan | Ubah interval dari 60 menit ke 30 menit; jam buka 09:00-16:30; batas 60 hari | Wizard menampilkan slot lebih rapat sesuai interval; tanggal di luar jendela tidak dapat dipilih |
| **Hari & Jam Operasional per Hari** | Toggle hari aktif, jam khusus per hari, reset ke default | Mengatur hari buka/tutup dan jam berbeda per hari | Senin tutup, Sabtu buka 09:00-12:00 saja | Hari tutup tidak bisa dipilih; Sabtu hanya menampilkan slot dalam jam khusus |
| **Waktu Blokir Slot Kunjungan** | Tambah/hapus waktu blokir (jam mulai-selesai, alasan/label) | Menutup rentang waktu tertentu dalam hari operasional (mis. istirahat balita, ibadah, rapat rutin) | Tambah blokir 11:00-13:00 "Istirahat balita" | Slot yang overlap dengan blokir menjadi tidak tersedia; kapasitas harian efektif ikut berkurang untuk saran max pengunjung/hari |
| **Kebijakan Waktu Blokir** | Izinkan override blokir, siapa yang boleh override, syarat aktor, peringatan, apakah kuota slot/harian tetap diterapkan | Mengatur apakah admin tertentu boleh memesan di slot terblokir dengan guardrail | Aktifkan override untuk owner admin saja, tetap terapkan kuota slot & harian, tampilkan peringatan | Admin publik tetap tidak bisa pilih slot blokir; admin berizin bisa override dengan peringatan; tanggal diblokir/hari tutup/slot lewat tetap tidak bisa dioverride |
| **Penutupan & Blokir Tanggal** | Blokir tanggal penuh hari (simpan langsung) + blokir rentang jam pada tanggal tertentu (draft, simpan via Simpan Konfigurasi) | Mengelola penutupan penuh hari dan penutupan sebagian jam pada tanggal spesifik | Tutup 2026-12-25 penuh hari "Libur Natal"; blokir 2026-11-28 09:00–10:00 "Acara internal" | Tanggal penuh hari tidak bisa dipilih; blokir jam tertentu hanya menutup slot yang overlap pada tanggal itu. Validasi mencegah overlap dengan blokir harian/tanggal penuh hari/pola berulang. Booking existing tidak otomatis dibatalkan. |
| **Penutupan Berulang** | Pola berulang (mis. hari/minggu tertentu), alasan, aktif/nonaktif | Menutup jadwal berulang tanpa menambah tanggal satu per satu | Tutup setiap hari Senin untuk deep clean | Kalender menampilkan konteks tutup berulang; wizard tidak menerima booking; di Rincian Harian tampil sebagai read-only context |

#### 5.4.2 Subtab: Alur Reservasi

Mengatur bagaimana reservasi disetujui, diubah, dibatalkan, dan diselesaikan.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Alur Persetujuan & Perubahan Jadwal** | Mode persetujuan (Manual/Konfirmasi Otomatis), izin ubah jadwal saat Pending, izin ubah jadwal saat Disetujui | Menentukan status awal booking dan kapan admin boleh reschedule | Gunakan Manual; izinkan ubah jadwal pending dan approved | Booking baru masuk `pending`; admin dapat reschedule sesuai toggle; reschedule approved tetap divalidasi slot/kapasitas |
| **Layanan Mandiri Publik** | Aktifkan self-service, izinkan batal publik, izinkan ubah jadwal publik | Memberi pengunjung kontrol lewat Booking ID + Kode Konfirmasi | Aktifkan self-service, izinkan reschedule, batasi cancel | Tombol Kelola Reservasi muncul di publik; aksi hanya tersedia sesuai toggle/status/kebijakan |
| **Aturan Transisi Status** | Wajib alasan saat menolak, wajib alasan saat membatalkan, izinkan batalkan reservasi disetujui | Menjaga kualitas audit dan kontrol operasional | Wajibkan alasan tolak/batal | Admin tidak bisa menolak/membatalkan tanpa alasan; alasan tersimpan di admin notes/email penolakan sesuai alur |
| **Auto-approve Kondisional** | Aktifkan auto-approve, batas maks pengunjung, batas tujuan kunjungan, batas hari kunjungan | Menyetujui otomatis hanya jika syarat terpenuhi | Auto-approve jika ≤5 orang, tujuan silaturahmi, hanya Selasa-Kamis | Booking yang memenuhi syarat langsung `approved`; yang tidak memenuhi tetap `pending`/alur normal |
| **Penyelesaian Reservasi** | Mode Manual/Otomatis, grace period/otomasi terkait | Menentukan kapan booking approved menjadi completed | Mode otomatis dengan jeda setelah kunjungan selesai | Booking approved otomatis menjadi `completed` setelah waktu berakhir + grace; thank-you mengikuti kebijakan eligibility |

#### 5.4.3 Subtab: Kuota & Batas

Mengatur batas pemesanan dan kapasitas.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Batas Waktu & Kuota** | Lead time minimal, Maks. Pengunjung per Slot, Maks. Pengunjung per Hari, pengecualian admin (lead time/slot/day override + batasan) | Mengendalikan kapasitas dan jendela pemesanan | Lead time 12 jam, 10 orang/slot, 80 orang/hari | Slot dalam 12 jam ke depan tidak bisa dipilih publik; booking melebihi kuota ditolak; admin dapat diberi pengecualian sesuai toggle dengan peringatan |
| **Saran Maks. Pengunjung per Hari** | Perhitungan otomatis dari slot tersedia × maks per slot | Membantu admin mengisi kuota harian realistis | Jam 09:00-17:00, interval 60, blokir 11:00-12:00, 10/slot | Sistem menyarankan 7 slot × 10 = 70; admin tetap bisa override manual |
| **Kode Reservasi & Konfirmasi** | Awalan kode booking (prefix), awalan kode konfirmasi | Menyesuaikan identitas booking ID dan kode konfirmasi self-service | Ubah prefix booking `RANS` menjadi `RAS`, dan kode konfirmasi `KNF` menjadi `RAS` | Booking baru memakai prefix baru; kode konfirmasi baru memakai prefix konfirmasi baru; booking lama tetap dengan ID/kode lama |

#### 5.4.4 Subtab: Formulir & Identitas

Mengatur profil organisasi, kontak, kebijakan field pengunjung, dan tujuan kunjungan.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Profil & Kontak** | Nama organisasi, lokasi/alamat, nomor telepon/WA, email kontak | Sumber identitas organisasi untuk UI publik, email, WhatsApp, footer | Update nomor WA pengurus baru | Info kontak publik, template email, dan pesan WA memakai nilai terbaru |
| **Kebijakan Formulir Pengunjung** | Aturan field organisasi/catatan donasi (opsional/wajib/tersembunyi), kebijakan lain sesuai form | Mengontrol field mana yang tampil/wajib di wizard | Jadikan organisasi wajib, catatan donasi opsional | Wizard Step 1/2 menyesuaikan; validasi on-the-fly mengikuti kebijakan |
| **Tujuan Kunjungan (Visit Purposes)** | Tambah/edit/hapus/nonaktifkan tujuan, label, min/max pengunjung, syarat organisasi/catatan, instruksi tambahan | Menyesuaikan opsi tujuan dan aturan per tujuan | Tambah tujuan "Kunjungan Sekolah" min 10 max 30, wajib organisasi | Tujuan muncul di wizard; aturan jumlah/field wajib mengikuti tujuan terpilih |

#### 5.4.5 Subtab: Notifikasi & Otomasi

Mengatur notifikasi email, otomasi waktu, dan sinkron kalender.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Notifikasi Pengunjung** | Toggle event email pengunjung (pending, approval, schedule change, rejection, reminder, thank you, dll.) | Mengontrol email yang diterima pengunjung | Matikan reminder pengunjung | Reminder tidak dikirim; event lain tetap mengikuti toggle masing-masing |
| **Notifikasi Admin** | Toggle event admin, SLA pending, penerima admin tambahan | Mengontrol alert operasional ke pengurus | Tambah email koordinator; aktifkan SLA 2 jam | Admin utama + penerima tambahan mendapat notifikasi; pending melewati SLA memicu alert sesuai aturan |
| **Perilaku otomatisasi** | Toggle "Kirim pengingat kunjungan", toggle "Kirim ucapan terima kasih", daftar "Jangan kirim email terima kasih untuk status" | Mengontrol perilaku otomasi pengingat/thank-you | Matikan pengingat kunjungan; kecualikan thank-you untuk `no_show` | Saat pengingat dimatikan, "Pengingat Sebelum Kunjungan" otomatis menjadi `0`; saat diaktifkan kembali dan nilai `0`, sistem memulihkan default `24` jam. Thank-you mengikuti toggle, status dikecualikan, dan flag `thankYouSent` (tidak dikirim ulang). |
| **Pengaturan waktu** (di dalam Perilaku otomatisasi) | "Pengingat Sebelum Kunjungan", "Jeda Penyelesaian Otomatis" (interval 15 menit) | Mengatur timing pengingat dan jeda penyelesaian otomatis/thank-you | Set pengingat 1 jam 30 menit; jeda penyelesaian 15 menit | Reminder dikirim dalam jendela lead time oleh trigger otomasi per jam (idempoten). Jeda penyelesaian otomatis dipakai untuk auto-complete setelah slot berakhir dan juga sebagai jeda sebelum thank-you; nilai mendukung kelipatan 15 menit (quarter-hour). |
| **Pengaturan Kalender** | Aktifkan sync, Calendar ID, judul/deskripsi/lokasi event, popup reminder | Mengatur Google Calendar lifecycle | Gunakan calendar khusus operasional RAnS | Event dibuat/update/dihapus sesuai status; test calendar connection memvalidasi ID/akses |

#### 5.4.6 Subtab: Konten Publik

Mengatur konten yang tampil ke pengunjung publik.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Banner & Pesan Publik** | Toggle/banner maintenance, pesan banner, pesan sukses reservasi | Menampilkan pengumuman dan pesan sukses custom | Aktifkan banner "Libur Idul Fitri 1-2 April" | Banner tampil di halaman publik; pesan sukses menggantikan default jika diisi |
| **Judul & Pesan WhatsApp** | Hero title/subtitle publik, template WhatsApp share | Mengatur copy utama halaman dan pesan WA sukses | Ubah hero menjadi "Jadwalkan Kunjungan Anda" | Halaman `/` menampilkan hero baru; tombol WA di layar sukses memakai template baru |
| **Tautan & Informasi Kontak Publik** | URL peta, URL donasi/wishlist, jam kontak/respons, URL booking publik (`{{bookingURL}}`) | Menyediakan tautan/informasi resmi | Isi booking URL produksi | Email template `{{bookingURL}}` memakai URL ini; info publik menampilkan peta/donasi/jam kontak |
| **Konten Panduan (Opsional)** | Panduan kunjungan, FAQ, wishlist donasi, etika kunjungan | Menyimpan konten referensi publik | Update etika kunjungan terbaru | Konten tersimpan di config; tampil di modal/info publik sesuai integrasi UI yang aktif |

#### 5.4.7 Subtab: Keamanan & Tampilan

Mengatur sesi, consent, retensi audit, dan format tampilan.

| Sub-sub modul | Field/kontrol utama | Fungsi | Contoh use case | Apa yang diharapkan |
|---|---|---|---|---|
| **Sesi & Persetujuan** | Batas waktu sesi admin (jam), versi teks persetujuan (consent), retensi log audit (hari) | Keamanan sesi dan kepatuhan data | Set session 8 jam, consent `v2`, retensi 365 hari | Sesi baru mengikuti TTL baru; booking baru mencatat consent version; log lama dipangkas oleh otomasi terjadwal per jam saat `auditRetentionDays > 0` (`0` = simpan selamanya) |
| **Format Tanggal, Jam & Zona Waktu** | Format tanggal, format jam, zona waktu (WIB/WITA/WIT) | Mengubah tampilan tanggal/jam/zona waktu di UI, email, dan ekspor | Ubah ke `DD/MM/YYYY`, `HH:mm`, dan `WITA` | Tampilan berubah di admin/publik; data tanggal/jam tetap `YYYY-MM-DD` dan `HH:mm`. Zona waktu adalah label/offset tampilan (default WIB/GMT+7); logika penjadwalan inti tetap berbasis asumsi operasional saat ini. |

### 5.5 Modul: Log Aktivitas

Modul audit untuk investigasi operasional dan kepatuhan proses.

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Daftar log | Menampilkan aktivitas terbaru | Kolom: **Waktu, Aksi, Aktor, Booking, Status, Detail**. Status menampilkan hasil operasi seperti pengiriman email (`Terkirim`, `Dilewati`, `Gagal`) bila relevan. |
| Filter & pencarian | Mempersempit jejak | Filter action/actor/date/keyword membantu investigasi cepat; pencarian juga mencakup status/detail |
| Paginasi & refresh | Navigasi data besar | Admin dapat pindah halaman dan memuat ulang |
| Ekspor CSV | Ambil data audit | Ekspor hasil filter (dibatasi 200 baris terbaru per ekspor), termasuk kolom Status |

#### Log email otomatisasi siklus hidup

Email otomatis ke pendaftar dicatat ke Log Aktivitas dengan aksi dan status informatif:

| Siklus | Aksi log | Keterangan status |
|---|---|---|
| Registrasi Masuk | `EMAIL_PENDING_REGISTRATION` | `Terkirim` saat email terkirim, `Dilewati` jika dinonaktifkan/email tidak valid, `Gagal` jika pengiriman error |
| Jadwal Disetujui | `EMAIL_APPROVAL` | Sama seperti di atas |
| Perubahan Jadwal | `EMAIL_SCHEDULE_CHANGE` | Sama seperti di atas |
| Jadwal Ditolak | `EMAIL_REJECTION` | Sama seperti di atas |
| Pengingat (Reminder) | `EMAIL_REMINDER` | Sama seperti di atas |
| Terima Kasih (Post-Visit) | `EMAIL_THANK_YOU` | Sama seperti di atas |

#### Contoh use case

- **Investigasi status berubah:** Pengunjung mengaku belum dapat email approval. Admin filter action `STATUS_CHANGE` dan/atau `EMAIL_APPROVAL`, lalu cari Booking ID. Diharapkan: terlihat siapa mengubah status, kapan, status pengiriman email (`Terkirim/Dilewati/Gagal`), dan detail alasan/subjeknya.

### 5.6 Modul: Google Sheets & Script

Modul integrasi dan pemulihan koneksi backend Apps Script.

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| URL Webhook | Atur/test koneksi `/exec` | Test ping menampilkan status; URL valid disimpan untuk mode webhook |
| Spreadsheet ID | Referensi sheet tujuan | Admin dapat memastikan deployment terhubung ke spreadsheet yang benar |
| Kode Apps Script | Salin `Code.gs` yang dihasilkan | Admin menyalin kode hasil generate (bukan edit manual file generated) |
| Panduan troubleshoot | Bantuan deploy/koneksi | Admin mendapat arahan saat ping gagal, versi lama, atau action tidak dikenal |

#### Contoh use case

- **Setelah update kode GAS:** Admin menjalankan `npm run build:gas`, paste `Code.gs`, deploy New version, lalu test ping dari tab ini. Diharapkan: ping sukses, versi deployment sesuai, dan aksi admin seperti `save_config`/`get_logs` berfungsi.

### 5.7 Modul: Akses & Peran

Modul RBAC untuk mengelola akun admin, role, permission, dan revokasi sesi.

#### Sub-modul

| Sub-modul | Fungsi | Apa yang diharapkan |
|---|---|---|
| Akun Admin | Daftar/provisi akun | Super Admin dapat menambah akun Google (email), set display name/username, assign role, suspend/activate, delete, dan cabut sesi |
| Peran & Izin | Kelola role RBAC | Buat/edit/hapus custom role; set permission granular; Super Admin tetap protected |
| Sesi | Kontrol akses aktif | Logout, suspend, role/permission change, atau revoke admin mencabut sesi aktif |
| Audit | Jejak perubahan akses | Perubahan user/role/permission/login/logout/denied access tercatat di Log Aktivitas |

#### Contoh use case

- **Menambah pengurus baru:** Super Admin buka **Akses & Peran** → tambah email Google `petugas@contoh.com` → assign role Booking Manager. Diharapkan: petugas dapat login dengan Google Sign-In dan hanya melihat/menjalankan aksi sesuai permission.
- **Menonaktifkan akun:** Super Admin suspend akun. Diharapkan: sesi aktif dicabut, akun tidak bisa login/mengakses aksi protected.
- **Role custom:** Super Admin membuat role "Koordinator Kalender" dengan permission calendar/emails terbatas. Diharapkan: backend menolak aksi di luar permission meski UI dimanipulasi.

> Catatan: Bootstrap Super Admin default `optikalbahari@gmail.com` diprovinsi idempoten dan tidak dapat dihapus/didemote/suspended jika itu adalah Super Admin aktif terakhir.

---

## 6. Skenario penggunaan umum

### 6.1 Pengunjung mengajukan kunjungan
1. Buka `/`.
2. Isi 4 langkah wizard dengan data valid.
3. Pilih tanggal/slot yang tersedia dan setujui ketentuan.
4. Kirim dan simpan kode booking dari layar sukses.

### 6.2 Pengurus menyetujui permohonan pending
1. Login ke `/buna/`.
2. Buka **Daftar Reservasi** → filter *Menunggu/Pending*.
3. Buka detail bila perlu, lalu klik **Setujui**.
4. Sistem memperbarui status dan menjalankan efek samping yang dikonfigurasi (email/kalender).

### 6.3 Pengurus menolak permohonan dengan alasan
1. Dari reservasi pending, pilih **Tolak**.
2. Isi alasan/catatan admin.
3. Konfirmasi penolakan agar pengunjung menerima informasi yang jelas (sesuai template email).

### 6.4 Pengurus mengubah jadwal reservasi pending
1. Buka reservasi pending → **Ubah jadwal**.
2. Pilih tanggal/slot baru yang valid.
3. Simpan; sistem memvalidasi kapasitas/aturan sebelum menyimpan.

### 6.5 Pengurus membuat reservasi manual
1. Klik aksi **Tambah reservasi** (FAB).
2. Isi data pengunjung dan jadwal pada modal/form.
3. Simpan; gunakan untuk kasus walk-in/koordinasi langsung/offline yang perlu tercatat di sistem.

### 6.6 Pengurus menutup tanggal atau mengubah kuota/jam operasional
1. Buka **Konfigurasi Sistem**.
2. Atur di bagian **Ketersediaan** / **Alur Reservasi** / **Kuota & Batas** sesuai kebutuhan.
3. Untuk menutup tanggal tertentu dengan cepat, admin juga dapat memakai **Kalender & Kepadatan → Rincian Harian → Tutup Jadwal Tanggal Ini**. Ini membuat tanggal tersebut tidak bisa dipilih untuk reservasi baru (blokir eksplisit); reservasi aktif yang sudah ada tidak otomatis dibatalkan.
4. Klik **Simpan** dan pastikan pesan sukses menyatakan tujuan simpan yang benar.
5. Verifikasi dampaknya di wizard publik dan kalender admin.

### 6.7 Pengurus memperbarui template email
1. Buka **Template Email Notifikasi**.
2. Pilih template, ubah subjek/isi/variabel yang didukung.
3. Gunakan **preview** dan **test email**.
4. Simpan konfigurasi (terverifikasi).

---

## 7. FAQ & pemecahan masalah pengguna

FAQ dan pemecahan masalah telah dipindahkan ke dokumen terpisah agar lebih mudah dirawat dan dicari.

➡️ **Buka:** [`FAQ.md`](./FAQ.md)

Dokumen FAQ mencakup: pertanyaan pengunjung, admin/pengurus, konfigurasi/email/kalender/integrasi, keamanan/akses/privasi, serta pencarian global/pintasan/aksesibilitas.

---

## 8. Referensi dokumen terkait

- [`FAQ.md`](./FAQ.md) — FAQ dan pemecahan masalah pengguna (publik & admin)
- [`README.md`](../README.md) — operasi, deployment, konfigurasi, troubleshooting teknis
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arsitektur sistem dan alur data
- [`DIAGRAM.md`](./DIAGRAM.md) — diagram alur/journey publik dan admin
- [`DESIGN.md`](./DESIGN.md) — panduan desain/UI
- [`email-templates.md`](./email-templates.md) — referensi materi template email

### 2.4 Akses & Peran

Tab **Akses & Peran** (terlihat sesuai izin) digunakan untuk:

- Menambah akun admin berdasarkan email Google.
- Mengubah nama tampilan, username, role, dan status aktif/suspended.
- Mencabut sesi aktif pengguna.
- Menghapus akun admin (dengan perlindungan last active Super Admin / self-delete).
- Membuat, mengubah, dan menghapus role custom.
- Menetapkan izin granular per role.

Setiap perubahan akses dicatat di **Log Aktivitas**.
