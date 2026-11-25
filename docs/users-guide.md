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
   - [3.1 Alur pemesanan kunjungan](#31-alur-pemesanan-kunjungan)
   - [3.2 Setelah berhasil mengirim](#32-setelah-berhasil-mengirim)
   - [3.3 Status awal reservasi](#33-status-awal-reservasi)
   - [3.4 Tips untuk pengunjung](#34-tips-untuk-pengunjung)
   - [3.5 Kelola reservasi mandiri (self-service)](#35-kelola-reservasi-mandiri-self-service)
4. [Panduan admin/pengurus (Buna)](#4-panduan-adminpengurus-buna)
5. [Modul & fungsi admin](#5-modul--fungsi-admin)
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
| Pengurus/Buna (admin) | `/buna/` | Portal admin (memerlukan kunci admin) |
| Pengurus baca-saja (viewer) | `/buna/` | Opsional; memakai kunci viewer terpisah bila dikonfigurasi backend |

Catatan:
- Kunci viewer hanya aktif jika backend menyediakan `ADMIN_VIEWER_KEY` (Script Property Apps Script atau variabel lingkungan Express). Tanpa itu, hanya kunci pemilik yang bisa masuk.
- Tampilan dan fitur mengikuti konfigurasi yang aktif (jam operasional, kuota, mode persetujuan, template email, dll.).
- Ketersediaan slot dihitung dari aturan sistem dan data reservasi yang berlaku; sistem backend tetap memvalidasi ulang saat pengajuan.

---

## 3. Panduan pengunjung (publik)

### 3.1 Alur pemesanan kunjungan

Wizard publik terdiri dari 4 langkah:

1. **Identitas Diri**
   - Isi nama lengkap, email, nomor WhatsApp, dan organisasi/komunitas (jika ada).
   - Validasi dilakukan langsung saat mengisi/keluar dari field (on-the-fly) sebelum klik **Selanjutnya**: nama minimal 3 karakter, format email valid, nomor WhatsApp 9–15 digit, dan organisasi bila diwajibkan.
   - Pastikan kontak aktif agar pengurus/pemberitahuan sistem dapat menghubungi Anda.

2. **Rencana Kunjungan**
   - Pilih tujuan kunjungan (sesuai opsi yang tersedia).
   - Isi jumlah pengunjung/rombongan.
   - Tambahkan catatan donasi atau informasi pendukung bila relevan.
   - Field yang diwajibkan/adaptif (mis. catatan donasi, jumlah tamu sesuai aturan tujuan) divalidasi on-the-fly; error hilang saat nilai diperbaiki.

3. **Jadwal & Slot**
   - Pilih tanggal yang tersedia.
   - Pilih slot waktu yang tersedia.
   - Slot dapat tidak tersedia karena: hari/tanggal tutup atau diblokir, kuota slot/harian penuh, waktu istirahat/jeda, aturan lead time (batas waktu pemesanan sebelum kunjungan), atau tanggal sudah lewat.
   - Centang persetujuan/pedoman kunjungan yang diwajibkan. Validasi tanggal/slot/consent ditampilkan sebelum lanjut ke Konfirmasi.

4. **Konfirmasi**
   - Tinjau ringkasan data dan jadwal.
   - Jika perlu, kembali ke langkah sebelumnya untuk mengubah data.
   - Kirim permohonan reservasi.

### 3.2 Setelah berhasil mengirim

Layar sukses akan menampilkan informasi penting, termasuk **Kode Registrasi Kunjungan** (ID booking) dan **Kode Konfirmasi**. Dari layar ini Anda biasanya dapat:

- **Menyalin kode booking** dan **kode konfirmasi** (simpan kode konfirmasi untuk kelola/batalkan/ubah jadwal mandiri, jika fitur aktif).
- **Menambahkan ke Google Calendar** atau **mengunduh file `.ics`**.
- **Mengirim konfirmasi via WhatsApp** (pesan terisi awal ke nomor kontak RAnS; isi pesannya dapat disesuaikan oleh admin).
- **Kelola / Batalkan Reservasi** (jika layanan mandiri publik diaktifkan oleh admin).
- Menerima **email notifikasi** (jika fitur notifikasi email aktif dan alamat email valid). Email registrasi pending juga dapat memuat kode konfirmasi sesuai template.

### 3.3 Status awal reservasi

Status awal tergantung mode persetujuan sistem:
- **Manual**: reservasi masuk sebagai *Menunggu/Pending* hingga ditinjau pengurus.
- **Otomatis (auto-confirm)**: reservasi dapat langsung *Disetujui/Approved* (beserta efek samping seperti email/kalender, sesuai konfigurasi).

### 3.4 Tips untuk pengunjung

- Ajukan jadwal lebih awal (memperhatikan lead time dan ketersediaan kuota).
- Periksa kembali tanggal, jam, dan jumlah rombongan sebelum kirim.
- Simpan **kode booking** dan **kode konfirmasi** untuk memudahkan konfirmasi ulang atau layanan mandiri.
- Jika slot penuh/tidak tersedia, coba tanggal atau jam lain.

### 3.5 Kelola reservasi mandiri (self-service)

Jika admin mengaktifkan **Layanan Mandiri Publik**, pengunjung dapat mengelola reservasi sendiri tanpa login:

1. Buka halaman publik `/` dan klik **“Sudah punya reservasi? Kelola di sini”**, atau dari layar sukses klik **“Kelola / Batalkan Reservasi”**.
2. Masukkan **ID Reservasi** dan **Kode Konfirmasi**.
3. Setelah ditemukan, sistem menampilkan status/jadwal dan aksi yang diizinkan:
   - **Ubah Jadwal**: pilih tanggal dan slot baru yang tersedia (validasi kapasitas/aturan publik tetap berlaku).
   - **Batalkan Reservasi**: batalkan reservasi sesuai kebijakan (mis. pembatalan reservasi disetujui dapat dibatasi oleh kebijakan approval).
   - **Reservasi selesai (`completed`)**: sistem menampilkan pesan/CTA untuk membuat reservasi baru (EN/ID sesuai bahasa aktif).

Catatan:
- Fitur ini hanya muncul jika `approvalWorkflow.publicSelfServiceEnabled` aktif.
- Izin ubah jadwal/batal publik bergantung pada toggle `publicRescheduleEnabled`/`publicCancelEnabled` dan status reservasi.
- Perubahan jadwal/pembatalan publik akan memicu pembaruan terkait (email/log/sinkron kalender) sesuai mode dan konfigurasi backend.

---

## 4. Panduan admin/pengurus (Buna)

### 4.1 Masuk ke portal admin

1. Buka `/buna/`.
2. Masukkan **kunci admin**.
3. Jika koneksi backend (webhook Google Apps Script) belum terpasang atau bermasalah, gunakan panel **Pengaturan Koneksi Google Apps Script** di layar login untuk mengatur/memperbaiki URL webhook (pemulihan akses).
4. Setelah login berhasil, sistem memuat data admin (konfigurasi dan reservasi) sesuai sesi.

Catatan keamanan/perilaku:
- Kunci admin tidak ditampilkan sebagai data yang dapat dibaca kembali dari browser; autentikasi dilakukan ke backend yang sesuai mode data.
- Sesi dapat berakhir; jika sesi kedaluwarsa, lakukan login ulang.
- Data PII reservasi hanya dimuat untuk sesi admin yang valid (atau mode lokal tertentu), bukan pada akses publik.

### 4.2 Navigasi utama dashboard

Setelah login, dashboard menampilkan:
- **Kartu KPI** (mis. permintaan menunggu, terjadwal, pengunjung hari ini, mode persetujuan) yang dapat membantu pemantauan cepat/filter konteks.
- **Status sinkronisasi / mode data** dan indikator pemuatan/refresh.
- **Tab modul admin**:
  - Daftar Reservasi
  - Kalender & Kepadatan
  - Template Email Notifikasi
  - Log Aktivitas
  - Konfigurasi Sistem
  - Google Sheets & Script

Aksi umum di shell admin:
- **Segarkan/Refresh** data dari server/sumber aktif.
- **Keluar/Logout** untuk mengakhiri sesi.
- **Tambah reservasi manual** (FAB/modal) untuk input reservasi oleh pengurus.
- **Pintasan keyboard** (saat fokus tidak di bidang ketik): `/` atau `F` fokus pencarian reservasi, `N` tambah reservasi, `R` muat ulang data, `1`–`6` pindah tab admin, `?` tampilkan/sembunyikan bantuan pintasan, `Esc` tutup dialog pintasan. Tombol/aksi umum juga menampilkan `aria-keyshortcuts`/tooltip yang relevan.

Jika masuk dengan akun **viewer** (baca-saja), dashboard menampilkan banner *Mode hanya-baca*. Data, kalender, dan log tetap dapat dilihat, tetapi tombol simpan, ubah status/jadwal, tambah reservasi, dan email uji dinonaktifkan; server juga menolak perubahan tersebut.

### 4.3 Status reservasi dan tindakan

Status umum: `pending` (Menunggu), `approved` (Disetujui), `declined` (Ditolak), `completed` (Selesai), `cancelled` (Dibatalkan), `no_show` (Tidak Hadir).

Tindakan yang tersedia bergantung status dan konteks:
- **Setujui** (pending → approved)
- **Tolak** (pending → declined, dengan alasan/catatan admin)
- **Tandai Selesai Hadir** (approved → completed, manual atau otomatis sesuai konfigurasi/waktu)
- **Tandai Tidak Hadir** (approved → no_show)
- **Batalkan Kunjungan** (pending/approved → cancelled)
- **Ubah jadwal** (pending, dan approved jika `allowApprovedScheduleEdit` aktif; dengan validasi slot/kapasitas/aturan). Jika tanggal/jam mulai/jam selesai sama dengan jadwal saat ini, UI memblokir simpan dan backend tidak menulis data, tidak mengirim email perubahan jadwal, dan tidak menambah log.
- **Resync Kalender** (di detail reservasi; sinkronisasi manual event Google Calendar, terutama berguna di mode webhook GAS)
- **Lihat detail** reservasi

Efek samping email notifikasi status (tergantung mode/config/event toggle):
- **Disetujui → approved**: mengirim `approvalNotification` (jika diaktifkan).
- **Disetujui → Tandai Selesai Hadir (`completed`)**: mengirim `thankYouNote` hanya jika `thankYouSent` belum true dan kebijakan `shouldSendThankYou_`/automation mengizinkan; jika sudah terkirim/tidak memenuhi syarat, tidak ada email thank-you ulang.
- **Disetujui → Tandai Tidak Hadir (`no_show`)**: tidak ada email notifikasi status.
- **Disetujui → Batalkan Kunjungan (`cancelled`)**: tidak ada email notifikasi status.
- **Ditolak (`declined`)**: mengirim `rejectionNotification` (jika diaktifkan), termasuk `adminNotes` bila ada.
- **Ubah Jadwal**: mengirim notifikasi `scheduleChange` (jika diaktifkan).

**Urungkan (Undo):** saat admin membatalkan aksi melalui toast Urungkan, frontend mengirim `skipNotification=true` dan mengembalikan status serta `adminNotes` sebelumnya. Backend melewati email notifikasi status/perubahan jadwal untuk aksi undo tersebut, tetapi sinkronisasi kalender tetap dijalankan. Pengingat otomatis, pembaruan log/sheet, dan lifecycle kalender tetap mengikuti konfigurasi/mode.

### 4.4 Menyimpan konfigurasi (penting)

Tab **Konfigurasi Sistem**, **Template Email Notifikasi**, dan **Google Sheets & Script** berbagi *draft* konfigurasi yang sama.

Saat menyimpan:
- Sistem mengirim perubahan ke backend dan **memverifikasi hasil simpan (read-back)** sebelum menganggap konfigurasi benar-benar tersimpan.
- Pesan sukses harus menyebut tujuan penyimpanan (mis. Google Spreadsheet/server lokal/browser lokal).
- Jika simpan tidak terverifikasi, jangan anggap perubahan sudah persisten; perbaiki penyebabnya lalu simpan ulang.

> Perubahan pada backend Google Apps Script (kode/script) memerlukan deploy versi web app baru agar `/exec` yang ada memakai versi terbaru. Menempel kode saja tidak otomatis memperbarui deployment aktif.

---

## 5. Modul & fungsi admin

### 5.1 Daftar Reservasi

Fungsi utama:
- Mencari, memfilter status, dan mengurutkan reservasi.
- Melihat daftar dalam tampilan tabel (desktop) atau kartu (mobile).
- Melihat ringkasan **Kapasitas Hari Ini**.
- Melihat **Jadwal Terdekat** (kunjungan yang akan datang, kartu ringkas; dapat di-scroll pada desktop untuk daftar panjang).
- Membuka detail reservasi, menyetujui/menolak/menyelesaikan/membatalkan, dan mengubah jadwal (sesuai status/kebijakan).
- Melihat status sinkron Google Calendar pada detail booking dan menjalankan **Resync Kalender** manual (mode webhook GAS).
- Membuat reservasi manual dari modal/FAB.

### 5.2 Kalender & Kepadatan

Fungsi utama:
- Melihat kalender dalam mode **Bulan / Minggu / Agenda**.
  - **Bulan**: grid bulanan dengan indikator kapasitas/ketersediaan per tanggal.
  - **Minggu**: 7 kartu hari dengan okupansi, bar kapasitas, dan kunjungan aktif berikutnya.
  - **Agenda**: daftar kunjungan mendatang yang dikelompokkan per tanggal (rentang Hari Ini/Besok/7 Hari/30 Hari).
- **Tanggal lampau (hari operasional terbuka)** ditampilkan sebagai data historis/rekaman okupansi (`x/y`) dengan gaya muted, bukan ketersediaan aktif.
- **Rincian Harian** menampilkan ringkasan kapasitas/status untuk tanggal terpilih:
  - metrik terkonfirmasi/menunggu/total, progress kapasitas, dan breakdown slot waktu (untuk tanggal yang belum lewat, saat slot tersedia),
  - untuk tanggal historis: metrik performa/rekaman (mis. tamu tercatat `x/y`, okupansi, breakdown selesai/disetujui/ditolak/dibatalkan),
  - untuk hari ini/mendatang: konteks operasional (sisa slot, pending, kunjungan disetujui berikutnya; nama pengunjung dapat diklik untuk membuka detail jika tersedia).
- Admin dapat **Tutup Jadwal Tanggal Ini / Buka Kembali Tanggal** dari Rincian Harian untuk tanggal yang belum lewat. Menutup tanggal berarti menambahkan *blokir tanggal eksplisit* sehingga tanggal tersebut **tidak bisa dipilih untuk reservasi baru** di wizard publik/admin. Reservasi yang sudah ada tidak otomatis dibatalkan; admin tetap perlu menanganinya secara terpisah. Tanggal yang diblokir dapat dibuka kembali. Pola tutup berulang ditampilkan sebagai konteks read-only (bukan blokir eksplisit satu tanggal).
- **Daftar Reservasi** pada panel harian menampilkan kartu reservasi ringkas (read-only); pada desktop daftar panjang dapat di-scroll.
- Menampilkan konteks tanggal diblokir/tutup bila berlaku.

### 5.3 Template Email Notifikasi

Fungsi utama:
- Memilih dan mengedit template email transaksi (mis. pendaftaran pending, persetujuan, perubahan jadwal, penolakan, pengingat, ucapan terima kasih — sesuai template yang tersedia di sistem).
- Pratinjau (preview) isi email dan variabel.
- Mengirim email uji coba (test send) untuk memastikan format/isi.
- Menyimpan template sebagai bagian dari konfigurasi bersama (dengan verifikasi simpan).

### 5.4 Konfigurasi Sistem

Fungsi utama (disusun dalam sub-bagian/subtab):
- **Ketersediaan**: interval slot, jam operasional, hari operasional, waktu blokir/jeda & kebijakan override, tanggal diblokir.
- **Alur Reservasi**: mode persetujuan, izin ubah jadwal saat pending/disetujui, layanan mandiri publik (aktif/nonaktif, izin batal publik, izin ubah jadwal publik), aturan transisi status (alasan wajib tolak/batal, izin batalkan reservasi disetujui), auto-approve kondisional, dan mode penyelesaian (manual/otomatis).
- **Kuota & Batas**: batas waktu pemesanan minimal, kuota per slot/per hari, pengecualian admin terkait batas/kuota, dan awalan kode reservasi. "Maks. Pengunjung per Hari" dapat dipraisi/saran otomatis dari slot tersedia × "Maks. Pengunjung per Slot" (mengecualikan slot istirahat/blokir), tetapi tetap dapat diubah manual oleh admin.
- **Formulir & Identitas**: profil/kontak organisasi, kebijakan formulir pengunjung, dan tujuan kunjungan (visit purposes).
- **Notifikasi & Otomasi**: toggle notifikasi per acara (pengunjung dan admin), penerima admin tambahan, ambang pengingat SLA reservasi menunggu (jam) di bawah toggle SLA admin, ringkasan harian opsional, pengingat kunjungan, jeda penyelesaian otomatis, perilaku email terima kasih, serta sinkronisasi/template kalender.
- **Konten Publik**: banner pemeliharaan, pesan sukses, tautan donasi, teks pedoman/FAQ/etika kunjungan, peta/kontak, serta **Judul & Pesan WhatsApp**:
  - *Judul/subjudul hero publik*: mengganti teks utama di bagian atas halaman reservasi (`/`). Kosongkan untuk memakai teks bawaan.
  - *Template pesan WhatsApp*: pesan yang otomatis terisi pada layar sukses ketika pengunjung menekan tombol konfirmasi/bagikan via WhatsApp (mengarah ke nomor kontak organisasi). Kosongkan untuk memakai teks bawaan. Token yang dapat dipakai: `{{bookingId}}`, `{{visitorName}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{visitorCount}}`, `{{purpose}}`, `{{orgName}}`, `{{orgPhone}}`.
  Contoh singkat template: `Halo {{orgName}}, saya {{visitorName}} konfirmasi reservasi {{bookingId}} pada {{visitDate}} {{timeSlot}} untuk {{visitorCount}} orang.`
- **Keamanan & Tampilan**: durasi sesi admin, versi teks persetujuan (consent), retensi log audit (0 = simpan selamanya), serta format tampilan tanggal/jam.

Semua perubahan disimpan melalui mekanisme simpan konfigurasi terverifikasi.

### 5.5 Log Aktivitas

Fungsi utama:
- Melihat jejak audit terbaru: login admin, perubahan konfigurasi, pembuatan/perubahan status reservasi, email uji, pengingat SLA, ringkasan harian, dan pembersihan log.
- Memfilter berdasarkan kata kunci, jenis aksi, aktor, serta rentang tanggal.
- Berpindah halaman (paginasi) dan menyegarkan data.
- **Ekspor CSV** dari hasil filter (dibatasi 200 baris terbaru per ekspor).

Catatan:
- Log aktivitas hanya tersedia pada mode **webhook** (Google Apps Script) dan **API** (Express). Pada mode lokal browser tidak ada jejak audit server, sehingga tab menampilkan pesan bahwa log tidak didukung.
- Retensi/pembersihan log diatur di **Konfigurasi Sistem → Keamanan & Tampilan** dan dijalankan oleh otomasi harian.

### 5.6 Google Sheets & Script

Fungsi utama:
- Mengatur/menguji **URL Webhook Apps Script**.
- Mengelola/melihat **Spreadsheet ID** dan informasi koneksi.
- Menyalin kode **Apps Script** yang dihasilkan aplikasi (hasil build/generate dari source kanonik di repo).
- Akses panduan pemecahan masalah koneksi/deploy.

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

### Untuk pengunjung

**Q: Kenapa tanggal/slot tidak bisa dipilih?**  
A: Slot bisa tidak tersedia karena tanggal lewat, hari tutup, tanggal diblokir, kuota slot/harian penuh, waktu jeda/istirahat, atau belum memenuhi batas waktu pemesanan (lead time). Coba tanggal/jam lain.

**Q: Saya sudah kirim formulir, apa artinya status saya?**  
A: Jika mode persetujuan manual, permintaan biasanya berstatus *menunggu* hingga ditinjau pengurus. Jika auto-confirm aktif, bisa langsung disetujui. Cek email/konfirmasi yang ditampilkan setelah submit.

**Q: Saya tidak menerima email.**  
A: Pastikan alamat email benar, cek folder spam/promosi, dan tunggu beberapa saat. Pengiriman email bergantung pada konfigurasi backend/notifikasi yang aktif.

**Q: Bisakah saya mengubah jadwal setelah mengirim?**  
A: Jika **Layanan Mandiri Publik** diaktifkan admin, Anda bisa membuka **Kelola Reservasi** di halaman publik/layar sukses lalu masukkan **ID Reservasi** dan **Kode Konfirmasi** untuk membatalkan atau mengubah jadwal (sesuai kebijakan). Jika tidak aktif atau tidak memenuhi syarat, hubungi pengurus RAnS (WhatsApp/kontak resmi) dengan menyebutkan kode booking.

### Untuk admin/pengurus

**Q: Tidak bisa login / sesi habis terus.**  
A: Pastikan kunci admin benar, koneksi webhook/backend aktif, dan sesi belum kedaluwarsa. Jika URL webhook salah, perbaiki dari layar login lalu coba lagi.

**Q: Data tidak sinkron atau muncul pesan error sinkronisasi.**  
A: Klik **Segarkan**. Jika mode webhook, periksa URL `/exec`, status deployment Apps Script, izin script, dan konektivitas. Mode webhook tidak otomatis jatuh ke mode lokal untuk mencegah data usang.

**Q: Sudah klik simpan konfigurasi tapi perubahan tidak terlihat di perangkat lain.**  
A: Pastikan pesan simpan menyatakan tersimpan ke tujuan yang benar (mis. Google Spreadsheet) dan bukan peringatan "belum terverifikasi". Simpan ulang setelah masalah koneksi/deploy diperbaiki. Perlu diingat, perubahan kode Apps Script mengharuskan deploy versi baru.

**Q: Kalender menampilkan angka pada tanggal lampau, apakah itu kuota tersedia?**  
A: Untuk hari operasional yang sudah lewat, kalender menampilkan **rekaman okupansi historis** (`x/y`) dengan gaya muted untuk evaluasi performa, bukan slot yang masih bisa dipesan.

**Q: Tombol/aksi tertentu tidak muncul pada reservasi.**  
A: Aksi bergantung pada status reservasi (mis. ubah jadwal hanya untuk pending; setujui/tolak sesuai alur status). Buka detail reservasi untuk konteks lengkap.

**Q: Email test gagal.**  
A: Pastikan backend email (Apps Script/Gmail) terkonfigurasi dan memiliki izin yang diperlukan. Pada mode server lokal non-Apps Script, pengiriman email test dapat tidak didukung.

**Q: Mengapa tombol simpan/ubah status tidak bisa ditekan?**  
A: Akun Anda kemungkinan masuk sebagai **viewer** (baca-saja). Hubungi pemilik sistem bila Anda memerlukan akses ubah. Server juga akan menolak permintaan ubah dari sesi viewer.

**Q: Mengapa tab Log Aktivitas kosong atau menyatakan tidak didukung?**  
A: Mode lokal browser tidak menyimpan audit server. Gunakan mode webhook/API. Pada mode tersebut, kosongkan filter atau perluas rentang tanggal bila log lama tidak muncul; log juga dapat dibersihkan otomatis sesuai pengaturan retensi.

---

## 8. Referensi dokumen terkait

- [`README.md`](../README.md) — operasi, deployment, konfigurasi, troubleshooting teknis
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arsitektur sistem dan alur data
- [`DIAGRAM.md`](./DIAGRAM.md) — diagram alur/journey publik dan admin
- [`DESIGN.md`](./DESIGN.md) — panduan desain/UI
- [`email-templates.md`](./email-templates.md) — referensi materi template email
