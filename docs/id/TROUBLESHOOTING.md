# Pemecahan Masalah

Gunakan halaman ini untuk menentukan pemeriksaan berikutnya. Mulailah dari panduan sesuai peran, pastikan status saat ini, dan hindari mengulangi tindakan yang mungkin sudah berhasil.

Jangan membagikan password, kode konfirmasi, API token, URL webhook yang mengandung kredensial, atau nilai secret saat meminta bantuan.

<details>
<summary>Daftar Isi</summary>

- [Sebelum melakukan troubleshooting](#sebelum-melakukan-troubleshooting)
- [Kendala pengunjung](#kendala-pengunjung)
  - [Tidak ada tanggal atau slot kunjungan yang tersedia](#tidak-ada-tanggal-atau-slot-kunjungan-yang-tersedia)
  - [Booking sudah dikirim tetapi masih berstatus pending](#booking-sudah-dikirim-tetapi-masih-berstatus-pending)
  - [Saya tidak dapat menemukan atau mengelola booking](#saya-tidak-dapat-menemukan-atau-mengelola-booking)
  - [Saya tidak menerima email](#saya-tidak-menerima-email)
- [Kendala administrator](#kendala-administrator)
  - [Google Sign-In tidak mengizinkan saya masuk ke portal admin](#google-sign-in-tidak-mengizinkan-saya-masuk-ke-portal-admin)
  - [Tab atau tindakan tidak terlihat](#tab-atau-tindakan-tidak-terlihat)
  - [Tindakan pada booking tidak tersedia](#tindakan-pada-booking-tidak-tersedia)
  - [Perubahan konfigurasi tidak terlihat](#perubahan-konfigurasi-tidak-terlihat)
  - [Email notifikasi atau event kalender tidak muncul](#email-notifikasi-atau-event-kalender-tidak-muncul)
- [Kendala developer dan deployment](#kendala-developer-dan-deployment)
  - [Development lokal terlihat menggunakan data live](#development-lokal-terlihat-menggunakan-data-live)
  - [Pages tidak dapat menjangkau Worker gateway](#pages-tidak-dapat-menjangkau-worker-gateway)
  - [Worker melaporkan error autentikasi webhook](#worker-melaporkan-error-autentikasi-webhook)
  - [Konfirmasi MCP gagal](#konfirmasi-mcp-gagal)
  - [Request API terkena rate limit](#request-api-terkena-rate-limit)
- [Informasi untuk meminta bantuan](#informasi-untuk-meminta-bantuan)

</details>

## Sebelum melakukan troubleshooting

1. Tentukan apakah kendala dialami pengunjung, administrator, developer, atau integrasi.
2. Catat halaman atau endpoint, perkiraan waktu, dan pesan error yang tidak memuat informasi sensitif.
3. Jika respons API menyertakan `X-Request-Id`, simpan nilai tersebut untuk operator sistem.
4. Jangan mengulang create, cancel, atau reschedule berkali-kali jika hasilnya belum jelas. Periksa terlebih dahulu apakah request awal sudah selesai.

## Kendala pengunjung

### Tidak ada tanggal atau slot kunjungan yang tersedia

- Pastikan tanggal yang dipilih masih berada dalam rentang booking yang ditampilkan di halaman publik.
- Ketersediaan dapat dipengaruhi jam operasional, lead time, kapasitas, tanggal yang diblokir, waktu istirahat, dan aturan hari acara khusus.
- Jika tanggal seharusnya tersedia, hubungi pengurus RAnS. Jangan berasumsi slot penuh dapat dilewati.

Lihat [Panduan Pengunjung](./USERGUIDE.md) dan [FAQ](./FAQ.md).

### Booking sudah dikirim tetapi masih berstatus pending

Permintaan yang sudah dikirim belum tentu langsung disetujui. Status mengikuti kebijakan persetujuan yang dikonfigurasi RAnS. Periksa status yang ditampilkan setelah pengiriman dan tunggu komunikasi tindak lanjut yang relevan. Jangan mengirim permintaan yang sama lagi hanya karena statusnya masih pending.

### Saya tidak dapat menemukan atau mengelola booking

- Gunakan ID Booking dan Kode Konfirmasi yang ditampilkan setelah pengiriman awal.
- Pastikan kedua nilai dimasukkan dengan benar.
- Lookup, pembatalan, dan jadwal ulang publik hanya tersedia jika layanan diaktifkan dan status/kebijakan booking mengizinkan tindakan tersebut.
- Jika tindakan tidak tersedia, hubungi pengurus RAnS melalui informasi kontak pada halaman publik.

Jaga kerahasiaan Kode Konfirmasi. Lihat [Panduan Pengguna](./USERGUIDE.md).

### Saya tidak menerima email

Pengiriman email bergantung pada pengaturan notifikasi dan layanan pengiriman yang dikonfigurasi. Periksa alamat email yang digunakan pada booking serta folder spam/junk. Jika email tetap tidak ditemukan, hubungi pengurus RAnS.

## Kendala administrator

### Google Sign-In tidak mengizinkan saya masuk ke portal admin

- Pastikan Anda membuka portal admin di `/buna/`.
- Login menggunakan akun Google yang sudah diprovision oleh Super Admin.
- RAnS Booking tidak menggunakan password internal aplikasi.
- Jika akun belum diprovision atau role tidak aktif, minta Super Admin memeriksa Akses & Peran.

Lihat [Autentikasi & Akses](./AUTHENTICATION.md) dan [Panduan Administrator](./ADMIN-GUIDE.md).

### Tab atau tindakan tidak terlihat

Tab dan tindakan yang tersedia bergantung pada permission akun yang sedang login. Minta Super Admin memeriksa role dan permission. Jangan mencoba melewati kontrol yang tidak tersedia melalui request API langsung.

### Tindakan pada booking tidak tersedia

Tindakan dapat dinonaktifkan karena status booking saat ini, kebijakan sistem, atau permission akun. Buka detail booking dan periksa status yang ditampilkan. Untuk jadwal ulang dan layanan mandiri publik, periksa pengaturan kebijakan terkait.

### Perubahan konfigurasi tidak terlihat

- Pastikan proses simpan selesai dan menampilkan hasil verifikasi/read-back.
- Periksa apakah environment dan mode koneksi yang benar sedang aktif.
- Lakukan refresh hanya setelah penyimpanan terkonfirmasi. Jika nilai tetap berbeda, minta administrator memverifikasi konfigurasi backend dan permission.

### Email notifikasi atau event kalender tidak muncul

- Periksa pengaturan notifikasi atau kalender terkait dan pastikan event diaktifkan.
- Pastikan email kontak atau tujuan kalender sudah benar.
- Untuk deployment Apps Script, operator mungkin perlu memeriksa execution history, otorisasi, trigger, dan versi deployment yang aktif.
- Jangan menempelkan template email yang berisi data pengunjung atau kredensial ke permintaan dukungan.

Lihat [Email & Notifikasi](./EMAIL.md) dan [Panduan Administrator](./ADMIN-GUIDE.md).

## Kendala developer dan deployment

### Development lokal terlihat menggunakan data live

Hentikan proses sebelum membuat atau mengubah booking. Atur `VITE_WEBHOOK_URL=""` pada `.env` lokal, hapus pengaturan koneksi `rans-config` lama dari profil browser lokal, restart server, lalu pastikan `GET /api/health` mengembalikan `mode: "api"`.

Lihat [Panduan Cepat Developer](./DEVELOPMENT.md).

### Pages tidak dapat menjangkau Worker gateway

Periksa apakah variable runtime Pages `RANS_BOOKING_GATEWAY_ORIGIN` menunjuk ke origin Worker, tanpa path `/api` atau `/mcp`. Lalu periksa respons Worker `GET /api/health`. Jangan mengubah variable produksi tanpa persetujuan.

### Worker melaporkan error autentikasi webhook

Worker secret `RANS_BOOKING_WEBHOOK_SECRET` harus sama dengan Apps Script Script Property bernama sama. Pastikan keduanya dikonfigurasi di secret store masing-masing. Jangan mengungkap atau menyalin nilainya ke log, screenshot, source control, atau chat.

### Konfirmasi MCP gagal

- Dapatkan preview baru sebelum mengonfirmasi tool yang mengubah data.
- Konfirmasi menggunakan argumen yang persis sama dan `confirmationToken` yang dikembalikan.
- Token kedaluwarsa setelah lima menit. Payload yang berubah memerlukan preview baru.
- Preview tidak menjalankan mutasi.

Lihat [Server MCP Remote](./integrations/MCP_SERVER.md).

### Request API terkena rate limit

Untuk HTTP 429, ikuti header `Retry-After` atau nilai `retryAfter`. Limit in-memory Worker berlaku per isolate; operator mungkin juga perlu memeriksa aturan Cloudflare edge rate limiting.

Lihat [Integrasi REST API](./integrations/REST_API.md) dan [Keamanan Integrasi](./integrations/SECURITY.md).

## Informasi untuk meminta bantuan

Berikan hanya informasi diagnostik minimum yang tidak sensitif:

- Role dan halaman/endpoint yang terdampak.
- Perkiraan tanggal/waktu dan zona waktu.
- Kode error dan pesan yang sudah disanitasi.
- HTTP status dan `X-Request-Id`, jika tersedia.
- Apakah kendala dialami satu pengguna atau beberapa pengguna.

Jangan sertakan password, kode konfirmasi, data pengunjung lengkap, access token, webhook secret, atau screenshot yang menampilkan data pribadi.


## Referensi administrator

Tab administrator yang terlihat adalah **Beranda**, **Kalender**, **Reservasi**, **Notifikasi**, **Log Aktivitas**, **Akses & Peran**, **Profil**, dan **Pengaturan**. Tab/tindakan bergantung pada permission akun.

| Permission | Tujuan |
|---|---|
| `bookings.view` | Visibilitas tab Beranda dan melihat reservasi |
| `bookings.create`, `bookings.edit`, `bookings.approve`, `bookings.decline`, `bookings.cancel`, `bookings.complete`, `bookings.reschedule`, `bookings.export` | Membuat, mengubah, menjalankan tindakan siklus, dan mengekspor reservasi |
| `calendar.view`, `calendar.manage` | Visibilitas dan pengelolaan kalender |
| `config.view`, `config.edit`, `config.manage_integrations` | Melihat konfigurasi, mengedit, dan mengelola integrasi |
| `emails.view`, `emails.send_test` | Melihat pengaturan notifikasi dan mengirim email uji |
| `audit.view`, `audit.export` | Melihat dan mengekspor log aktivitas |
| `users.view`, `users.create`, `users.edit`, `users.suspend`, `users.delete`, `users.assign_roles` | Operasi akun administrator |
| `roles.view`, `roles.create`, `roles.edit`, `roles.delete`, `roles.assign_permissions` | Operasi role dan permission |
| `system.view`, `system.manage_sessions` | Pengaturan sistem dan pengelolaan sesi |

Akses efektif bergantung pada permission yang ditetapkan, bukan hanya label role. Melihat, membuat, mengedit, menghapus, menetapkan permission, dan mengekspor dapat diperiksa secara terpisah. Periksa reservasi sebelum mengubah ketersediaan, kuota, atau kebijakan. Penutupan tanggal tidak membatalkan reservasi yang ada. Perlakukan detail pengunjung, ekspor audit, dan pengaturan integrasi sebagai informasi sensitif. Jangan membagikan password, kode konfirmasi, API token, secret webhook, atau URL yang memuat kredensial.

### Pemeriksaan administrator tambahan

| Gejala | Pemeriksaan |
|---|---|
| Simpan menampilkan offline atau error | Periksa koneksi/mode data dan indikator sinkronisasi. Buka kembali bagian dan verifikasi nilai sebelum mencoba lagi. |
| Reservasi tidak ditemukan | Hapus filter pencarian/status di Beranda, segarkan data, lalu periksa tanggal atau status yang dipilih. |
| Tanggal atau jam terlihat salah | Periksa zona waktu dan format tampilan, lalu bandingkan dengan tanggal/jam kunjungan pada data booking. |
| Tanggal kalender tidak tersedia tanpa dugaan penyebab | Periksa hari/jam operasional, jam istirahat, tanggal blokir, penutupan berulang, acara khusus, dan kuota/kapasitas. |
| Ekspor audit tidak tersedia | Pastikan catatan audit tersedia dan akun memiliki `audit.export`. |
| Bagian pengguna atau role tidak terlihat | Pastikan ada `users.view` atau `roles.view`; tiap bagian dapat difilter permission secara terpisah. |
| Pengaturan integrasi tidak dapat diubah | Pastikan `config.manage_integrations` dan akses konfigurasi terkait. Jangan melewati antarmuka atau mengungkap kredensial. |

Visibilitas tab utama juga mengikuti permission: Beranda menggunakan `bookings.view`; Kalender menggunakan `calendar.view`; Reservasi dan Pengaturan menggunakan `config.view`; Notifikasi menggunakan `config.view` atau `emails.view`; Log Aktivitas menggunakan `audit.view`; Akses & Peran menggunakan `users.view` atau `roles.view`. Profil tersedia bagi administrator yang sudah login.

Untuk instruksi tugas, lihat [Panduan Administrator](./administrator/).
