# Rans Booking — Dokumen Pemasaran & Proposal Implementasi

**Untuk:** Tim Marketing & Dewan/Pimpinan Yayasan Rumah Anak Surga (RAnS) Semarang  
**Tujuan dokumen:** Menjelaskan masalah yang diselesaikan, nilai bisnis/manfaat operasional, modul aplikasi, keunggulan, skalabilitas, biaya pemeliharaan, dan dampak produktivitas dari implementasi **Rans Booking**.

---

## TOC (Table of Contents)

1. [Ringkasan eksekutif](#1-ringkasan-eksekutif)
2. [Latar belakang masalah & pain points](#2-latar-belakang-masalah--pain-points)
3. [Solusi yang ditawarkan Rans Booking](#3-solusi-yang-ditawarkan-rans-booking)
4. [Modul & fitur utama](#4-modul--fitur-utama)
5. [Keunggulan utama (value proposition)](#5-keunggulan-utama-value-proposition)
6. [Dampak produktivitas & operasional](#6-dampak-produktivitas--operasional)
7. [Biaya pemeliharaan rendah & efisiensi implementasi](#7-biaya-pemeliharaan-rendah--efisiensi-implementasi)
8. [Skalabilitas & potensi pengembangan (expandability)](#8-skalabilitas--potensi-pengembangan-expandability)
9. [Kesesuaian untuk Rumah Anak Surga (RAnS)](#9-kesesuaian-untuk-rumah-anak-surga-rans)
10. [Rekomendasi implementasi (untuk dewan/pimpinan)](#10-rekomendasi-implementasi-untuk-dewanpimpinan)
11. [Penutup](#11-penutup)
12. [Lampiran referensi (teknis & operasional)](#lampiran-referensi-teknis--operasional)

---

## 1. Ringkasan eksekutif

**Rans Booking** adalah aplikasi reservasi kunjungan untuk Rumah Anak Surga Semarang yang membantu mengatur jadwal kunjungan tamu/donatur/komunitas secara tertib, transparan, dan ramah terhadap rutinitas adik-adik bayi dan balita.

Aplikasi ini menggantikan proses koordinasi manual yang rawan bentrok jadwal dan miskomunikasi dengan alur digital yang:
- memudahkan pengunjung memesan jadwal,
- menjaga kuota dan aturan kunjungan secara otomatis,
- membantu pengurus mengambil keputusan berbasis data,
- menyimpan data terpusat dan terdokumentasi dengan biaya operasional yang efisien.

---

## 2. Latar belakang masalah & pain points

Dalam operasional harian panti, kunjungan adalah momen penting untuk silaturahmi dan dukungan donasi/komunitas. Namun, tanpa sistem reservasi yang terstruktur, pengelolaan kunjungan sering menghadapi kendala:

### 2.1 Pain points operasional
- **Koordinasi manual memakan waktu** (chat/telepon berulang untuk cek jadwal, konfirmasi, dan perubahan).
- **Risiko bentrok jadwal** karena informasi tersebar di beberapa orang/kanal.
- **Overbooking / kelebihan kapasitas** yang dapat mengganggu kenyamanan dan keamanan lingkungan panti.
- **Gangguan rutinitas anak** (terutama waktu istirahat balita) bila kunjungan tidak diatur dengan aturan yang jelas.
- **Miskomunikasi informasi kunjungan** (jam, jumlah rombongan, tujuan, status persetujuan).
- **Sulit memantau performa kunjungan** (berapa permintaan, berapa disetujui/selesai/ditolak, okupansi harian) secara cepat.

### 2.2 Dampak bagi organisasi
- Beban administrasi pengurus meningkat.
- Pengalaman pengunjung/donatur kurang konsisten.
- Pengambilan keputusan operasional kurang berbasis data.
- Dokumentasi kunjungan tidak selalu rapi dan mudah ditelusuri.

---

## 3. Solusi yang ditawarkan Rans Booking

Rans Booking menyediakan satu alur terpadu untuk **publik (pengunjung)** dan **admin (pengurus/Buna)**:

- **Publik** mengajukan reservasi melalui wizard langkah demi langkah dengan validasi jadwal/kuota.
- **Admin** meninjau dan mengelola permintaan, memantau kapasitas harian/bulanan, mengatur aturan operasional, dan mengelola komunikasi notifikasi.
- **Data** tersimpan terpusat (umumnya Google Sheets via Google Apps Script) sehingga mudah dipantau, diaudit, dan dikembangkan.

> Hasilnya: proses kunjungan lebih tertib, komunikasi lebih jelas, dan beban koordinasi manual berkurang.

---

## 4. Modul & fitur utama

### 4.1 Modul Publik (Pengunjung)
- **Wizard Reservasi 4 Langkah**
  - Identitas diri
  - Rencana kunjungan (tujuan, jumlah rombongan, catatan)
  - Pemilihan jadwal & slot (berdasarkan ketersediaan nyata)
  - Konfirmasi & kirim permohonan
- **Validasi aturan kunjungan otomatis**
  - Hari/jam operasional, tanggal diblokir, jeda istirahat, lead time, kuota slot/harian
- **Layar sukses pasca-submit**
  - Kode booking + kode konfirmasi, salin kode, tambah ke Google Calendar, unduh `.ics`, serta pesan/tautan WhatsApp konfirmasi yang sudah terisi (dapat disesuaikan template-nya)
- **Kelola reservasi mandiri (opsional)**
  - Pengunjung dapat mengecek/mengubah jadwal/membatalkan reservasi dengan **ID Reservasi + Kode Konfirmasi** jika layanan mandiri publik diaktifkan admin
- **Konten publik yang dapat dikelola**
  - Judul/subjudul halaman reservasi, banner informasi/pemeliharaan, pesan sukses, tautan donasi/peta, serta panduan/FAQ/etika kunjungan sesuai kebutuhan
- **Informasi pendukung**
  - Panduan kunjungan, lokasi/kontak, informasi penting untuk pengunjung

### 4.2 Modul Admin (Pengurus/Buna)

Portal admin dilengkapi enam tab operasional: **Daftar Reservasi**, **Kalender & Kepadatan**, **Template Email Notifikasi**, **Log Aktivitas**, **Konfigurasi Sistem**, dan **Google Sheets & Script**. Selain kunci pemilik (penuh), sistem mendukung **kunci akses baca-saja (viewer)** opsional agar staf tertentu dapat memantau data tanpa mengubah pengaturan atau status reservasi.

#### A. Daftar Reservasi
- Pencarian, filter status, pengurutan
- Tampilan tabel (desktop/tablet landscape) dan kartu (mobile/tablet portrait)
- Aksi operasional: setujui, tolak (dengan alasan), tandai selesai hadir, tandai tidak hadir, batalkan kunjungan, ubah jadwal (pending/approved sesuai kebijakan), urungkan (undo) aksi yang baru dilakukan, lihat detail
- Pintasan keyboard admin untuk aksi umum (fokus pencarian, reservasi baru, muat ulang, pindah tab, bantuan pintasan)
- **Resync Kalender** manual dari detail booking (mode webhook GAS) dan indikator status sinkron kalender
- **Reservasi manual** (input oleh pengurus)
- Ekspor CSV dari daftar terfilter
- Panel pendukung: **Kapasitas Hari Ini** dan **Jadwal Terdekat**

#### B. Kalender & Kepadatan
- Kalender **Bulan/Minggu/Agenda** untuk memantau okupansi/ketersediaan dan agenda kunjungan
- Tampilan historis tanggal lampau (rekaman okupansi/performa) untuk evaluasi
- **Rincian Harian**: ringkasan kapasitas, metrik terkonfirmasi/menunggu, breakdown slot waktu, status, performa historis (tanggal lewat), serta aksi blokir/buka tanggal (admin)
- **Daftar Reservasi Harian**: kartu reservasi ringkas pada tanggal terpilih

#### C. Template Email Notifikasi
- Kelola template email (pendaftaran/pending, persetujuan, perubahan jadwal, penolakan, pengingat, ucapan terima kasih)
- Preview dan uji kirim (test email)
- Personalisasi komunikasi sesuai standar RAnS

#### D. Log Aktivitas
- Jejak audit aktivitas penting (login, perubahan konfigurasi, perubahan status/jadwal, email uji, ringkasan harian, pembersihan log, dll.)
- Pencarian, filter aksi/aktor/tanggal, paginasi, dan **ekspor CSV**
- Mendukung transparansi operasional dan penelusuran perubahan
- Retensi log dapat diatur (opsional) sesuai kebutuhan tata kelola

#### E. Konfigurasi Sistem
- **Ketersediaan**: jam operasional, hari operasional, slot interval, jeda/blokir, tanggal diblokir
- **Alur Reservasi**: mode persetujuan, izin ubah jadwal pending/disetujui, layanan mandiri publik (cek/ubah/batal dengan kode konfirmasi), aturan transisi status, auto-approve kondisional, dan mode penyelesaian
- **Kuota & Batas**: batas waktu pemesanan minimal, kuota per slot/hari, pengecualian admin, dan awalan kode reservasi
- **Formulir & Identitas**: profil/kontak organisasi, tujuan kunjungan, kebijakan formulir
- **Notifikasi & Otomasi**: toggle notifikasi per acara, penerima admin tambahan, ambang SLA pending, template kalender, pengingat/jeda otomatis, dan opsi ringkasan harian admin
- **Konten Publik**: banner, pesan sukses, tautan donasi/peta, pedoman/FAQ/etika, judul/subjudul halaman, dan template pesan WhatsApp konfirmasi
- **Keamanan & Tampilan**: durasi sesi admin, versi persetujuan (consent), retensi log audit, dan format tanggal/jam

#### F. Google Sheets & Script
- Pengaturan dan pengujian koneksi webhook Apps Script
- Pengelolaan Spreadsheet ID
- Akses kode Apps Script yang dihasilkan sistem
- Panduan troubleshooting koneksi/deploy

### 4.3 Integrasi & automasi (sesuai mode/config)
- **Google Sheets** sebagai basis data operasional terpusat, termasuk pencatatan versi persetujuan (consent) pada reservasi
- **Gmail** untuk notifikasi email transaksi (per acara, dapat dikonfigurasi) dan opsi ringkasan harian admin
- **Google Calendar** untuk event kunjungan yang disetujui (template/judul/lokasi/pengingat dapat dikonfigurasi), termasuk pembaruan/hapus event saat jadwal/status berubah dan **Resync Kalender** manual dari admin (mode webhook GAS)
- **WhatsApp (tautan/pesan terisi)** untuk mempermudah tindak lanjut konfirmasi, dengan template pesan yang dapat disesuaikan
- **Layanan mandiri publik (opsional)**: pengunjung dapat cek/ubah jadwal/batalkan reservasi dengan ID booking + kode konfirmasi sesuai kebijakan admin
- **Otomasi harian**: pengingat, tindak lanjut/penyelesaian sesuai kebijakan, ringkasan harian opsional, dan pembersihan log audit sesuai retensi (opsional)

---

## 5. Keunggulan utama (value proposition)

### 5.1 Mengurangi beban kerja manual pengurus
- Pengunjung dapat melihat dan memilih jadwal yang tersedia sendiri.
- Banyak pertanyaan berulang (slot tersedia/tidak, konfirmasi dasar) dapat berkurang.
- Pengurus fokus pada verifikasi, keputusan, dan pelayanan, bukan rekap manual.

### 5.2 Menjaga ketertiban kunjungan & rutinitas anak
- Aturan kapasitas, jeda istirahat, hari operasional, dan lead time diterapkan sistem.
- Mengurangi risiko overbooking dan jadwal bentrok.
- Mendukung pengalaman kunjungan yang lebih aman, nyaman, dan terencana.

### 5.3 Komunikasi lebih jelas dan profesional
- Status reservasi dan alur tindak lanjut lebih terstruktur.
- Template email membantu konsistensi pesan dari pihak RAnS.
- Kode booking memudahkan pelacakan dan komunikasi.

### 5.4 Pengelolaan berbasis data (data-driven)
- Dashboard admin menyajikan ringkasan operasional (permintaan, jadwal, kapasitas, histori).
- Kalender & kepadatan memudahkan evaluasi okupansi dan performa kunjungan.
- **Log aktivitas** membantu penelusuran perubahan penting dan dapat diekspor untuk keperluan evaluasi/internal audit.
- Data tersimpan rapi di spreadsheet untuk rekap, analisis, dan pelaporan.

### 5.5 Fleksibel, aman, dan mudah dikonfigurasi
- Pengurus dapat mengubah aturan operasional, kuota, tanggal blokir, template komunikasi, konten publik, dan otomatisasi dari panel admin (tanpa mengubah kode aplikasi untuk kebutuhan harian).
- Dapat menyesuaikan kebijakan persetujuan (manual/otomatis), pengaturan penyelesaian kunjungan, dan notifikasi per acara.
- Mendukung **akses baca-saja** untuk pemantauan tanpa risiko perubahan data, serta pengaturan sesi/retensi yang membantu tata kelola.

---

## 6. Dampak produktivitas & operasional

### 6.1 Produktivitas tim
- Mengurangi waktu koordinasi manual per permohonan kunjungan.
- Mempercepat proses review dan tindak lanjut (approve/decline/reschedule).
- Memusatkan informasi sehingga pengurus tidak perlu mencari data di banyak tempat.

### 6.2 Kualitas layanan & pengalaman pengunjung
- Proses pendaftaran lebih jelas dan mudah diikuti.
- Pengunjung mendapat kepastian jadwal dan informasi konfirmasi lebih cepat.
- Mengurangi potensi kekecewaan akibat jadwal bentrok atau informasi tidak sinkron.

### 6.3 Tata kelola & transparansi data
- Riwayat reservasi dan status terdokumentasi, termasuk versi persetujuan (consent) yang tercatat.
- Jejak audit aktivitas (dengan filter dan ekspor CSV) meningkatkan akuntabilitas perubahan dan memudahkan investigasi.
- Akses baca-saja membantu pembagian visibilitas data tanpa memberikan hak ubah kepada semua pihak.
- Memudahkan evaluasi rutin (mingguan/bulanan) untuk perencanaan kapasitas dan operasional.
- Mendukung pengambilan keputusan berbasis bukti (data kunjungan aktual).

### Contoh indikator yang dapat dipantau
- Jumlah permohonan masuk per periode
- Rasio persetujuan/penolakan/pembatalan
- Tingkat okupansi per hari/slot
- Tren kunjungan selesai (completed) dan pola ramai/sepi
- Kebutuhan penyesuaian kuota/jam operasional

---

## 7. Biaya pemeliharaan rendah & efisiensi implementasi

Rans Booking dirancang agar operasional jangka panjang tetap efisien:

### 7.1 Efisiensi infrastruktur
- Frontend dapat di-host sebagai **situs statis** (biaya hosting rendah, mudah di-scale).
- Backend operasional utama dapat menggunakan ekosistem **Google (Sheets, Apps Script, Gmail, Calendar)** yang sudah familiar bagi banyak organisasi.
- Tidak selalu memerlukan server aplikasi khusus yang selalu aktif untuk mode operasional utama (webhook mode).

### 7.2 Efisiensi operasional harian
- Perubahan aturan kunjungan, kuota, dan template komunikasi dilakukan melalui **panel admin**.
- Pengurus dapat mengelola banyak kebutuhan tanpa intervensi developer harian.
- Data operasional tersimpan dalam format yang mudah diakses (spreadsheet) untuk rekap dan audit.

### 7.3 Pemeliharaan teknis terarah
- Struktur kode modular memudahkan pengembangan dan perbaikan berkelanjutan.
- Dokumentasi teknis dan alur sistem tersedia (`README`, arsitektur, diagram, panduan instalasi/pengguna).
- Proses build/validasi/test membantu menjaga kualitas saat ada pembaruan.

> Catatan: meskipun biaya operasional rendah, tetap diperlukan pengelolaan akses (termasuk kunci pemilik/viewer), backup data berkala, pengaturan retensi log yang sesuai, dan prosedur rilis pembaruan (terutama saat ada perubahan Apps Script backend yang harus dipublikasikan sebagai versi baru).

---

## 8. Skalabilitas & potensi pengembangan (expandability)

Rans Booking memiliki fondasi yang dapat dikembangkan sesuai kebutuhan RAnS ke depan:

### 8.1 Skalabilitas operasional
- Penyesuaian kapasitas, jam operasional, hari buka, dan tanggal blokir dapat dilakukan cepat melalui konfigurasi.
- Mendukung penambahan variasi tujuan kunjungan dan kebijakan operasional melalui pengaturan sistem.

### 8.2 Pengembangan fitur lanjutan (roadmap potensial)
- Laporan/analytics yang lebih mendalam (dashboard tren bulanan, ekspor laporan periodik)
- Integrasi notifikasi tambahan (mis. WhatsApp API resmi, SMS) sesuai kebutuhan dan anggaran
- Alur persetujuan multi-level atau penugasan pengurus
- Formulir pra-kunjungan lanjutan (checklist, dokumen, kebutuhan khusus rombongan)
- Integrasi CRM/donasi atau modul manajemen relasi komunitas
- Multi-lokasi/cabang (jika operasional RAnS berkembang)

### 8.3 Keunggulan arsitektur untuk pengembangan
- Pemisahan modul frontend/admin/data/backend memudahkan penambahan fitur tanpa merombak seluruh sistem.
- Kontrak data dan alur status yang jelas memudahkan integrasi lanjutan.

---

## 9. Kesesuaian untuk Rumah Anak Surga (RAnS)

Rans Booking dirancang dengan konteks RAnS sebagai pusat perhatian:

- **Mengutamakan rutinitas anak**: aturan jadwal/istirahat/kuota membantu menjaga kenyamanan adik-adik.
- **Komunikasi yang hangat dan jelas**: alur reservasi dan template pesan mendukung interaksi yang profesional dan ramah.
- **Mendukung pengurus/Buna**: alat kerja digital yang praktis untuk operasional harian.
- **Meningkatkan kepercayaan pengunjung/donatur**: proses reservasi yang tertib dan transparan mencerminkan tata kelola yang baik.

---

## 10. Rekomendasi implementasi (untuk dewan/pimpinan)

### 10.1 Langkah implementasi yang disarankan
1. **Finalisasi kebijakan operasional kunjungan** (jam, kuota, jeda, lead time, mode persetujuan).
2. **Aktifkan deployment produksi** (frontend + Google Apps Script/Sheets).
3. **Uji coba internal** (pengurus) untuk validasi alur approve/decline/reschedule/notifikasi.
4. **Sosialisasi ke publik** (tautan resmi, panduan singkat cara booking).
5. **Evaluasi berkala** (mingguan/bulanan) menggunakan data kalender/kepadatan dan rekap reservasi.

### 10.2 Keputusan yang perlu disepakati pimpinan/operasional
- Mode persetujuan: manual atau otomatis (dapat diubah kemudian)
- Aturan kuota dan jadwal kunjungan resmi
- PIC admin/pengurus dan prosedur backup akses
- Standar komunikasi (template email/pesan) dan SLA respon

---

## 11. Penutup

**Rans Booking** bukan hanya alat formulir online, tetapi sistem pengelolaan kunjungan yang membantu RAnS:
- mengurangi beban koordinasi manual,
- menjaga kualitas dan ketertiban kunjungan,
- meningkatkan pengalaman pengunjung/donatur,
- dan menjalankan operasional yang lebih rapi, terukur, dan berbasis data.

Dengan biaya pemeliharaan yang relatif rendah, fondasi teknis yang kuat, dan kemampuan konfigurasi yang fleksibel, Rans Booking layak dipertimbangkan sebagai solusi operasional strategis untuk mendukung pelayanan dan tata kelola kunjungan di Rumah Anak Surga Semarang.

---

## Lampiran referensi (teknis & operasional)
- [`README.md`](../README.md) — panduan operasional & deployment
- [`docs/users-guide.md`](./users-guide.md) — panduan penggunaan publik & admin
- [`docs/installation.md`](./installation.md) — panduan instalasi, deployment, dan pemeliharaan
- [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md) — arsitektur sistem
- [`docs/DIAGRAM.md`](./DIAGRAM.md) — diagram alur pengguna dan proses
- [`docs/DESIGN.md`](./DESIGN.md) — referensi desain/UI
