# RAnS Booking — Solusi Reservasi Kunjungan yang Rapi, Andal, dan Siap Pakai

**Untuk:** Tim marketing, pimpinan, dewan, dan manajer operasional Rumah Anak Surga (RAnS) Semarang — serta organisasi serupa yang ingin mengelola kunjungan lebih profesional.

**Pesan inti:** RAnS Booking membantu menerima tamu dengan tertib, tanpa kekacauan koordinasi manual, bentrok jadwal, atau infrastruktur server yang rumit.

---

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Kenapa RAnS Booking?](#1-kenapa-rans-booking)
- [2. Masalah umum tanpa sistem reservasi](#2-masalah-umum-tanpa-sistem-reservasi)
- [3. Yang diberikan RAnS Booking](#3-yang-diberikan-rans-booking)
- [4. Pengalaman pengunjung](#4-pengalaman-pengunjung)
- [5. Kontrol penuh untuk admin](#5-kontrol-penuh-untuk-admin)
- [6. Stabil, aman, dan terpercaya](#6-stabil-aman-dan-terpercaya)
- [7. Biaya operasional rendah](#7-biaya-operasional-rendah)
- [8. Mudah tumbuh sesuai kebutuhan](#8-mudah-tumbuh-sesuai-kebutuhan)
- [9. Dampak nyata](#9-dampak-nyata)
- [10. Langkah mulai yang disarankan](#10-langkah-mulai-yang-disarankan)
- [11. Penutup](#11-penutup)

</details>

---

## 1. Kenapa RAnS Booking?

Setiap kunjungan penting. Donatur ingin membantu, komunitas ingin berbagi, tamu ingin terhubung. Di balik niat baik itu, pengelola sering menghadapi pesan menumpuk, jadwal bentrok, konfirmasi tercecer, dan kekhawatiran kapasitas.

**RAnS Booking** membuat proses itu sederhana, tertib, dan profesional.

Bukan sekadar form online. Ini sistem reservasi kunjungan yang membantu organisasi:
- menerima permintaan kunjungan lewat alur jelas,
- menerapkan kapasitas dan aturan kunjungan otomatis,
- memberi pengalaman nyaman bagi pengunjung,
- memberi kontrol operasional yang rapi bagi admin.

Hasilnya: **pengunjung merasa dilayani dengan baik, admin bekerja lebih tenang, operasi berjalan lebih lancar.**

## 2. Masalah umum tanpa sistem reservasi

| Tantangan | Dampak umum |
|---|---|
| Jadwal tercatat di banyak tempat | Bentrok jadwal, miskomunikasi antar staf |
| Konfirmasi manual satu per satu | Waktu tim habis untuk koordinasi berulang |
| Kapasitas tidak terkontrol | Terlalu banyak tamu datang bersamaan |
| Aturan kunjungan tidak konsisten | Rutinitas operasional/anak terganggu |
| Riwayat kunjungan sulit dilacak | Sulit evaluasi, laporan, audit |
| Perubahan jadwal mendadak | Pengunjung bingung, tim kewalahan |

Masalahnya bukan kurang usaha, tapi **proses belum punya sistem yang bekerja untuk tim**.

## 3. Yang diberikan RAnS Booking

### 3.1 Untuk pengunjung
- Pilih jadwal yang tersedia dengan jelas.
- Isi data kunjungan lewat langkah sederhana.
- Dapat konfirmasi rapi (Booking ID, kode konfirmasi, kalender, WhatsApp).
- Kelola booking (cek/batal/reschedule) jika kebijakan mengaktifkan self-service.

### 3.2 Untuk admin
- Dashboard harian: daftar reservasi, kalender/kepadatan, log, config.
- Aksi cepat: approve/decline/reschedule/cancel/complete/no-show.
- Aturan operasional bisa diatur: slot, kapasitas, lead time, hari event, notifikasi.
- Audit trail untuk transparansi.

### 3.3 Untuk organisasi
- Proses lebih profesional dan konsisten.
- Beban koordinasi manual turun.
- Data kunjungan rapi untuk evaluasi.

## 4. Pengalaman pengunjung

### 4.1 Alur booking sederhana
Wizard 4 langkah: **Identitas Diri → Jadwal & Slot → Rencana Kunjungan → Konfirmasi**.

### 4.2 Kejelasan sejak awal
Pengunjung melihat slot tersedia, aturan kapasitas, dan informasi penting sebelum submit.

### 4.3 Konfirmasi rapi
Setelah submit, pengunjung mendapat Booking ID + Kode Konfirmasi, opsi simpan ke kalender, dan pesan WhatsApp siap kirim.

### 4.4 Fleksibilitas saat rencana berubah (opsional)
Jika self-service aktif, pengunjung bisa cek/batal/reschedule dengan Booking ID + Kode Konfirmasi.

## 5. Kontrol penuh untuk admin

### 5.1 Satu dashboard untuk operasi harian
Tab admin mencakup reservasi, kalender/kepadatan, email, log aktivitas, akses & peran, konfigurasi, Google Sheets & Script, dan profil.

### 5.2 Aksi cepat, keputusan jelas
Admin dapat meninjau detail, mengubah status, menjadwalkan ulang, dan melakukan resync kalender (mode webhook).

### 5.3 Aturan operasional yang bisa dikonfigurasi
Jam operasional, break, kapasitas, lead time, blocked dates, hari event khusus, tujuan kunjungan, notifikasi, dan self-service publik.

### 5.4 Transparansi dan akuntabilitas
Activity log mencatat aktor, aksi, target, outcome, dan konteks perubahan.

## 6. Stabil, aman, dan terpercaya

- Login admin via Google Sign-In + RBAC.
- Izin ditegakkan backend (bukan hanya UI).
- Data publik disanitasi; PII hanya untuk admin berizin.
- Mode webhook menjaga data durable di Google Sheets.

## 7. Biaya operasional rendah

### 7.1 Infrastruktur minimal
Frontend statis + Google Sheets/Apps Script sebagai backend durable. Cocok untuk organisasi dengan anggaran terbatas.

### 7.2 Manfaat langsung
- Tanpa server besar yang harus dirawat harian.
- Mudah dioperasikan tim non-teknis.
- Biaya berjalan rendah.

## 8. Mudah tumbuh sesuai kebutuhan

### 8.1 Fleksibel hari ini
Konfigurasi aturan kunjungan, template email, konten publik, dan kebijakan self-service.

### 8.2 Siap besok
Arsitektur modular, mode data bertahap (browser-local/API/webhook), dan dokumentasi operasional.

## 9. Dampak nyata

### 9.1 Operasi lebih tenang
Koordinasi manual berkurang.

### 9.2 Pengalaman pengunjung lebih baik
Alur jelas, konfirmasi rapi.

### 9.3 Citra lebih profesional
Proses kunjungan terasa tertata.

### 9.4 Keputusan lebih baik
Data booking/log tersedia untuk evaluasi.

## 10. Langkah mulai yang disarankan

1. Siapkan Google Sheet + Apps Script (`Code.gs`).
2. Set OAuth Client ID dan bootstrap Super Admin.
3. Deploy frontend (Cloudflare/Vercel).
4. Hubungkan webhook `/exec` dan uji koneksi.
5. Atur konfigurasi operasional dan template.

Lihat [INSTALLATION.md](./INSTALLATION.md).

## 11. Penutup

RAnS Booking membantu Rumah Anak Surga menerima kunjungan dengan tertib, hangat, dan andal — melindungi rutinitas anak sekaligus memudahkan pengunjung dan pengurus.
