# RAnS Booking — Produk
<!-- impeccable:product-schema 1 -->

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Platform](#1-platform)
- [2. Pengguna](#2-pengguna)
- [3. Tujuan Produk](#3-tujuan-produk)
- [4. Positioning](#4-positioning)
- [5. Konteks Operasional](#5-konteks-operasional)
- [6. Kapabilitas dan Batasan](#6-kapabilitas-dan-batasan)
- [7. Komitmen Brand](#7-komitmen-brand)
- [8. Bukti yang Tersedia](#8-bukti-yang-tersedia)
- [9. Prinsip Produk](#9-prinsip-produk)
- [10. Aksesibilitas & Inklusi](#10-aksesibilitas--inklusi)

</details>

---

## 1. Platform

RAnS Booking adalah platform reservasi kunjungan dan operasional untuk Rumah Anak Surga (RAnS) Semarang. Produk ini berjalan sebagai [SPA](./GLOSSARY.md#spa-single-page-app) web React untuk pengunjung publik dan admin, didukung Google [Apps Script](./GLOSSARY.md#apps-script-gas) dan Google Sheets, dengan integrasi Google Calendar dan email.

## 2. Pengguna

- **Pengunjung publik (utama):** keluarga, komunitas, dan donatur yang ingin memesan kunjungan. Kebutuhan mereka: proses booking jelas, hormat, mudah, tanpa mengganggu rutinitas anak.
- **Staf admin / Pengurus / Buna (utama):** pengasuh dan administrator yang meninjau permintaan, mengelola kapasitas/jadwal, mengomunikasikan keputusan, dan menjaga pengaturan operasional. Kebutuhan mereka: operasi andal dengan friksi rendah.

Kedua audiens sama penting. Pekerjaan ke depan harus menyeimbangkan kemudahan pengunjung dan keandalan operasional admin.

## 3. Tujuan Produk

RAnS Booking ada untuk membuat kunjungan mungkin terjadi dengan cara yang melindungi rutinitas anak, memberi pengalaman booking yang jelas dan hormat, serta memberi staf cara yang dapat diandalkan untuk meninjau, menjadwalkan, dan mengomunikasikan keputusan kunjungan. Sukses berarti kunjungan tercatat akurat, ekspektasi jelas, kapasitas terkendali, dan beban operasional staf minimal.

## 4. Positioning

RAnS Booking adalah **sistem booking pelindung rutinitas** untuk institusi pengasuhan anak yang sensitif. Berbeda dari form booking generik, produk ini memperlakukan ketersediaan, persetujuan, kapasitas, aturan jadwal, dan komunikasi sebagai pengaman rutinitas harian anak dan realitas operasional lembaga.

## 5. Konteks Operasional

- Produk melayani penjadwalan kunjungan rumah anak nyata; istirahat, rutinitas perawatan, dan kapasitas kelompok membatasi waktu kunjungan.
- Admin adalah pengasuh/administrator (Pengurus/Buna) dengan waktu dan pelatihan digital terbatas; UI harus jelas dan rendah friksi.
- Admin bisa bekerja di perangkat bersama antar shift; sesi, handover, login/logout, dan status terlihat harus aman dan jelas.
- Operasional nyata melibatkan kanal luar aplikasi (WhatsApp, email).

## 6. Kapabilitas dan Batasan

**Kapabilitas terkonfirmasi:**
- Wizard booking publik 4 langkah (Identitas → Jadwal & Slot → Rencana Kunjungan → Konfirmasi) dengan ketersediaan live, aturan slot/kapasitas, tanggal diblokir, **hari event khusus**, [lead time](./GLOSSARY.md#lead-time), dan jam istirahat.
- Konfirmasi booking publik dengan Booking ID/Kode Konfirmasi, aksi kalender, dan pesan WhatsApp pra-isi.
- Self-service publik (cek/batal/reschedule) sesuai kebijakan.
- Portal admin: review/aksi booking, kalender/kapasitas, template email, log aktivitas, RBAC/akses, konfigurasi sistem, integrasi Google Sheets/Apps Script.
- Notifikasi dan otomatisasi via [backend](./GLOSSARY.md#backend) terkonfigurasi (email transaksional, sync kalender, otomatisasi terjadwal saat Apps Script).

**Batasan/fakta yang harus dipertahankan:**
- Lindungi rutinitas anak dan aturan operasional lewat batas ketersediaan/kapasitas/persetujuan/jadwal eksplisit.
- Mode data/runtime adalah realitas produk: Google Sheets + Apps Script adalah mode [production](./GLOSSARY.md#production) durable utama; Express lokal dan browser-local ada untuk dev/fallback/self-hosted.
- Admin sering non-teknis; alur harus mudah dipahami dan dipulihkan.
- Penggunaan perangkat bersama antar shift butuh batas [session](./GLOSSARY.md#session) dan handover yang aman.
- Aset/kontak/identitas nyata tidak boleh dipalsukan.
- Tanggal diperlakukan sebagai tanggal kalender lokal (`YYYY-MM-DD`); makna hari kalender tidak boleh bergeser karena konversi timezone.

## 7. Komitmen Brand

- **Nama:** "Rumah Anak Surga" di konteks produk/navigasi; "Rumah Anak Surga Semarang" pada sebutan pertama/formal; "RAnS" hanya untuk konteks ringkas/internal.
- **Suara:** Bahasa Indonesia formal namun hangat. Gunakan "Anda"; hindari "kamu/kalian". Bahasa jelas, hormat, mudah dipahami.
- **Visual:** patuhi token brand di `src/index.css` (`--color-brand-primary: #BD428D`).
- **Aset:** gunakan aset nyata dari `public/assets/img/`; jangan pakai visual stok generik.

## 8. Bukti yang Tersedia

- `docs/DESIGN.md` — bahasa UI, desain visual, sistem komponen.
- `docs/MARKETING.md` — framing produk, audiens, pesan.
- `docs/ARCHITECTURE.md` — arsitektur teknis/operasional.
- `src/index.css`, `src/data/defaultConfig.ts`, `src/components/layout/footerContent.ts`, `src/components/Navbar.tsx` — sumber fakta produk.

## 9. Prinsip Produk

- **Martabat sebelum transaksi.** Anak dan pengasuh bukan "inventori"; desain tidak boleh terasa seperti booking komersial.
- **Rutinitas anak adalah batasan desain.** Kapasitas, jam operasional, lead time, persetujuan, dan pemblokiran adalah perlindungan.
- **Jelas dulu, lalu hangat.** Bahasa harus mudah dipahami dulu.
- **Keandalan operasional lebih penting dari fitur.** Aksi admin harus bisa diprediksi, bisa dipulihkan, dan aman saat handover.
- **Batasan nyata harus jujur.** Jangan menyembunyikan aturan, error, atau limitasi mode data.

## 10. Aksesibilitas & Inklusi

- Target minimal **WCAG 2.2 AA** untuk UI baru/diperbarui.
- Target perangkat nyata: ponsel Android kelas menengah dan browser desktop umum; anggap bandwidth terbatas dan literasi digital beragam.
- Tidak boleh ada gate visual-only: status harus terbaca lewat teks/label, bukan warna saja.
- Navigasi keyboard dan focus yang terlihat wajib.
- Hormati `prefers-reduced-motion`.
- Semua input form butuh label; error harus jelas dan bisa ditindaklanjuti.
- Jaga kontras teks dan kontrol sesuai token/aturan aksesibilitas.
