# Glosarium — RAnS Booking

Penjelasan istilah teknis yang dipakai di dokumen RAnS Booking, dengan bahasa sederhana untuk staf RAnS, admin, dan kontributor baru.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [A](#a)
- [B](#b)
- [C](#c)
- [D](#d)
- [E](#e)
- [F](#f)
- [G](#g)
- [H](#h)
- [I](#i)
- [J](#j)
- [K](#k)
- [L](#l)
- [M](#m)
- [O](#o)
- [P](#p)
- [Q](#q)
- [R](#r)
- [S](#s)
- [T](#t)
- [U](#u)
- [W](#w)
- [Catatan untuk pengguna RAnS](#catatan-untuk-pengguna-rans)

</details>

---

## A

[↑ Kembali ke Daftar Isi](#daftar-isi)

### API

Cara dua sistem saling bertukar data secara otomatis. Di RAnS Booking, website memakai API untuk mengirim/membaca data booking ke backend.

### Apps Script (GAS)

Program kecil Google yang menjalankan logika booking RAnS di server Google (email, kalender, Sheets).

### Audit trail / Audit log

Catatan riwayat siapa melakukan apa dan kapan, agar perubahan bisa ditelusuri.

---

## B

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Backend

Bagian belakang sistem yang menyimpan data dan menerapkan aturan. Pengunjung/admin memakai frontend; backend yang memproses.

### Bearer token

Tanda akses sementara yang dikirim bersama permintaan untuk membuktikan admin sudah login. Mirip gelang masuk setelah check-in.

### Booking ID

Nomor referensi reservasi (mis. untuk mencari atau mengelola booking).

### Bootstrap (Super Admin)

Akun admin pertama yang dibuat otomatis oleh sistem agar ada yang bisa login dan menyiapkan user lain.

---

## C

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Cache / CacheService

Memori sementara untuk mempercepat sistem agar data yang sama tidak dibaca berulang-ulang.

### CI / CI pipeline

Pemeriksaan otomatis yang menjalankan test saat ada perubahan kode sebelum diterima.

### Client ID (OAuth)

Identitas publik yang memberi tahu Google aplikasi mana yang meminta login. Ini bukan password.

### Confirmation Code (Kode Konfirmasi)

Kode privat yang diberikan ke pengunjung untuk membuktikan kepemilikan reservasi saat membatalkan/menjadwalkan ulang.

### CORS

Aturan keamanan browser yang mengatur website mana boleh memanggil sistem. Biasanya urusan developer.

### Cron / scheduled trigger

Penjadwal yang menjalankan tugas otomatis pada waktu tertentu (mis. pengingat).

### CSV

File tabel sederhana untuk ekspor data. Bisa dibuka di Excel atau Google Sheets.

---

## D

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Dashboard

Layar utama admin yang menampilkan ringkasan dan angka penting.

### Deploy / Deployment

Menerbitkan versi terbaru agar website/sistem nyata benar-benar memakainya. Menyimpan kode saja belum cukup.

### Draft (draft config bersama)

Perubahan yang belum disimpan. Di admin RAnS, edit Config/Email/Sheets bisa berbagi satu draft sampai disimpan.

---

## E

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Endpoint

Alamat spesifik untuk satu jenis permintaan (seperti loket tertentu di kantor).

### Environment variable (env)

Pengaturan yang disimpan di luar kode (di hosting/server) dan dibaca aplikasi saat berjalan.

---

## F

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Fallback

Opsi cadangan yang dipakai sistem saat opsi utama tidak tersedia.

### FAB (Floating Action Button)

Tombol bulat mengambang (sering di mobile) untuk aksi cepat seperti membuat booking.

### Frontend

Bagian aplikasi yang dilihat dan diklik pengguna di browser (halaman, tombol, formulir).

---

## G

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Grace period

Waktu tunggu tambahan singkat setelah batas waktu sebelum sistem mengambil langkah otomatis berikutnya.

---

## H

[↑ Kembali ke Daftar Isi](#daftar-isi)

### HMR (Hot Module Replacement)

Fitur developer yang memuat ulang perubahan kode secara instan saat development. Bukan kebutuhan staf RAnS.

### HTTP status (200/401/403/404/429)

Kode angka yang menjelaskan hasil permintaan (mis. 401 = belum login, 403 = tidak diizinkan).

---

## I

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Idempotency / Idempotent

Aturan keamanan agar aksi yang sama dilakukan dua kali tidak membuat hasil ganda (mis. tidak ada email/booking duplikat).

### Integration (Integrasi)

Koneksi antara RAnS Booking dan layanan lain, seperti Google Calendar atau Google Sheets.

---

## J

[↑ Kembali ke Daftar Isi](#daftar-isi)

### JSON

Format teks terstruktur yang dipakai komputer untuk mengirim data. Staf biasanya tidak perlu membacanya.

---

## K

[↑ Kembali ke Daftar Isi](#daftar-isi)

### KPI

Angka utama yang menunjukkan performa sekilas (mis. jumlah booking hari ini).

---

## L

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Lead time

Jarak waktu minimum sebelum kunjungan bisa dipesan (mis. pesan minimal 12 jam sebelumnya).

### Local storage / localStorage

Data yang disimpan di satu browser pada satu perangkat. Tidak sinkron ke perangkat/user lain.

### Lockout

Kondisi login diblokir sementara setelah terlalu banyak percobaan gagal, untuk melindungi sistem.

---

## M

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Migration (bridge)

Pengaturan transisi sementara saat pindah dari cara lama ke cara baru (mis. login key lama ke Google login).

### Modal

Jendela pop-up di atas halaman yang meminta Anda melihat atau mengonfirmasi sesuatu.

---

## O

[↑ Kembali ke Daftar Isi](#daftar-isi)

### OAuth / Google Sign-In

Proses "Masuk dengan Google". Google mengonfirmasi identitas Anda tanpa membagikan password Google ke RAnS Booking.

### Origin (authorized JavaScript origin)

Alamat website yang persis (domain) yang diizinkan Google untuk memakai tombol login. Jika tidak cocok, login bisa gagal.

---

## P

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Payload

Paket data yang dikirim dalam permintaan (seperti isi formulir yang dikirim ke sistem).

### Permission (Izin)

Hal spesifik yang boleh dilakukan user (mis. menyetujui booking atau mengedit config).

### PII (Personal data)

Informasi pribadi sensitif seperti nama, nomor telepon, atau email. Sistem membatasi tempat data ini ditampilkan.

### Production (Produksi)

Sistem nyata yang dipakai pengunjung dan staf sungguhan (bukan salinan uji coba).

---

## Q

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Query parameter

Informasi tambahan pada link web setelah `?` untuk memfilter/mengubah tampilan.

---

## R

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Rate limit

Batas aman jumlah permintaan dalam waktu singkat untuk mencegah penyalahgunaan/beban berlebih.

### RBAC (Role-Based Access Control)

Cara memberi akses berdasarkan peran seseorang (mis. Viewer vs Super Admin), bukan satu password bersama.

### Read-back verification

Setelah menyimpan, sistem membaca ulang data tersimpan untuk memastikan benar-benar tersimpan.

### Redirect

Mengalihkan pengguna otomatis dari satu alamat web ke alamat lain.

### Rollback

Kembali ke versi sebelumnya yang stabil saat perubahan menimbulkan masalah.

---

## S

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Sanitized (data)

Data yang dibersihkan/dipangkas agar detail sensitif tidak tampil ke publik.

### Scope (cakupan OAuth/izin)

Akses spesifik yang diizinkan (hanya yang dibutuhkan, bukan semuanya).

### Session (Sesi)

Periode Anda tetap login setelah masuk. Sesi bisa kedaluwarsa atau dicabut admin.

### Session storage / sessionStorage

Penyimpanan browser sementara untuk info login pada tab/sesi saat ini. Lebih mudah terhapus dibanding data tersimpan.

### Slot

Rentang waktu kunjungan yang bisa dipesan (mis. 10:00-11:00) dengan kapasitas terbatas.

### SPA (Single-Page App)

Website yang dimuat sekali lalu memperbarui tampilan tanpa reload halaman penuh.

### Sync / Synchronize (Sinkronisasi)

Membuat tampilan menunjukkan data terbaru dari sumber asli (mis. Google Sheets).

---

## T

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Template variable / placeholder

Penanda `{{sepertiIni}}` di email/pesan yang diganti sistem dengan detail booking asli.

### Token

Kode/tanda digital untuk membuktikan sesuatu (mis. sesi login atau login Google).

### Toast

Pesan kecil sementara yang muncul di layar, sering dengan opsi Undo.

### TTL (Time To Live)

Berapa lama sesuatu disimpan sebelum kedaluwarsa otomatis (mis. sesi atau cache).

---

## U

[↑ Kembali ke Daftar Isi](#daftar-isi)

### UTC / ISO timestamp

Cara standar menulis tanggal-waktu agar komputer tidak bingung soal zona waktu.

---

## W

[↑ Kembali ke Daftar Isi](#daftar-isi)

### Webhook

Alamat web yang menerima data dari sistem lain. Di RAnS, ini URL Apps Script yang dipakai website untuk kirim/baca data booking.

### Web app (/exec URL)

Link Google Apps Script yang dipublish dan berakhiran `/exec`, bertindak sebagai backend booking live.

### Wizard

Formulir bertahap yang memandu pengunjung mengisi booking langkah demi langkah.

### Worktree

Salinan kerja terpisah dari project kode yang sama (untuk developer). Tidak relevan untuk operasi staf RAnS sehari-hari.

---

## Catatan untuk pengguna RAnS

- **Webhook / Web app (`/exec`)**: baca sebagai *alamat koneksi ke Google Spreadsheet/Apps Script* (alamat untuk menyimpan/membaca data booking).
- **RBAC / Permission**: *hak akses berdasarkan peran* — siapa boleh melihat, mengubah, menyetujui, atau mengelola pengaturan.
- **Booking ID / Confirmation Code**: jaga label konsisten dengan app (*ID Reservasi* / *Kode Konfirmasi*).
- **Session expired**: *sesi masuk berakhir, silakan masuk lagi*.
- **Production vs browser-local**: browser-local hanya data demo di satu perangkat, bukan data operasional RAnS.
