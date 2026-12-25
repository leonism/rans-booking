# Instalasi RAnS Booking

Halaman ini menjadi titik awal untuk menyiapkan environment RAnS Booking yang baru. Proses instalasi dibagi menjadi enam fase agar setiap bagian dapat diselesaikan dan diperiksa sebelum melanjutkan ke tahap berikutnya.

> **Penting:** Gunakan resource Google dan Cloudflare milik organisasi. Jangan memakai ulang deployment Apps Script, spreadsheet, OAuth client, webhook secret, Worker, atau kredensial produksi milik organisasi lain. Jangan pernah menyimpan secret di repository. Untuk pengujian, gunakan spreadsheet dan deployment Apps Script staging yang terpisah.

## Pilih jalur instalasi

- **Environment baru:** Mulai dari Fase 1 dan ikuti urutannya. Selesaikan Fase 1 sampai 5 untuk menjalankan sistem booking inti. Fase 6 menambahkan otomatisasi deployment dan serah terima operasional.
- **Deployment yang sudah berjalan atau penggantian komponen:** Buka fase yang membahas komponen terkait saja. Pertahankan kepemilikan resource dan kredensial yang sudah digunakan, lalu verifikasi komponen yang diubah dengan pemeriksaan read-only. Jangan mengulang setup awal atau mengubah resource produksi kecuali memang diperlukan dan sudah mendapat persetujuan.

## Tahapan instalasi

| Fase | Yang dikerjakan | Hasil |
|---|---|---|
| [01. Persiapan environment](/id/installation/01-prepare) | Memeriksa akun dan tools, meng-clone repository, serta menyiapkan environment. | Project lokal dan akun layanan siap digunakan. |
| [02. Konfigurasi layanan Google](/id/installation/02-google-services) | Mengatur Google OAuth, membuat spreadsheet, dan men-deploy Apps Script. | Backend data berbasis Google siap digunakan. |
| [03. Deploy backend](/id/installation/03-backend) | Mengatur dan men-deploy gateway Cloudflare Worker. | Gateway REST dan MCP terhubung ke Apps Script. |
| [04. Deploy frontend](/id/installation/04-frontend) | Membuat project Cloudflare Pages dan mengatur alamat gateway. | Website booking publik dan halaman administrator tersedia. |
| [05. Inisialisasi sistem](/id/installation/05-initialize) | Login sebagai administrator pertama, mengatur sistem, dan melakukan pemeriksaan akhir. | Instalasi inti RAnS Booking sudah diverifikasi. |
| [06. Otomatisasi dan pemeliharaan](/id/installation/06-automation) | Mengatur deployment opsional melalui GitHub Actions dan mendokumentasikan kepemilikan konfigurasi. | Proses deployment lebih konsisten dan operasional siap diserahterimakan. |

## Komponen yang di-deploy

| Komponen | Fungsi | Lokasi berjalan |
|---|---|---|
| Frontend React + Vite | Wizard booking pengunjung dan portal administrator `/buna/` | Cloudflare Pages |
| Pages Functions | Proxy same-origin untuk `/api/*` dan opsional `/mcp` | Cloudflare Pages |
| Booking gateway | REST API, tool MCP remote, validasi, rate limit, dan konfirmasi aksi | Cloudflare Worker di `workers/booking-mcp` |
| Backend utama booking | Aturan booking, penulisan Google Sheets, RBAC admin, audit, notifikasi, dan otomatisasi kalender | Google Apps Script Web App |
| Penyimpanan data | Booking, pengaturan, pengguna, peran, sesi, serta catatan audit/idempotensi | Google Spreadsheet |

Alur request produksi:

~~~text
Browser pengunjung
  -> Frontend Cloudflare Pages
  -> Pages Function /api/*
  -> Cloudflare Worker REST gateway
  -> Apps Script /exec
  -> Google Sheets
  -> Gmail / Google Calendar (jika diaktifkan)
~~~

Worker harus menggunakan Apps Script sebagai upstream produksi. Pages Functions memerlukan runtime variable `RANS_BOOKING_GATEWAY_ORIGIN`. Pengaturan koneksi AI dan aturan wajib konfirmasi aksi tersedia terpisah di [Integrasi AI Agent](/id/AI_AGENT).

## Urutan yang disarankan

1. Untuk instalasi baru, selesaikan setiap fase secara berurutan.
2. Jangan lanjut jika pemeriksaan pada fase saat ini masih gagal.
3. Simpan kredensial di password manager yang disetujui dan atur secret hanya pada layanan yang ditentukan.
4. Gunakan spreadsheet dan deployment Apps Script staging untuk pengujian yang mengubah data. Jangan memakai booking pengunjung sungguhan untuk memeriksa deployment.

## Dokumentasi terkait

- [Environment variables dan secrets](/id/ENVIRONMENT_VARIABLES)
- [Arsitektur](/id/ARCHITECTURE)
- [Autentikasi dan hak akses](/id/AUTHENTICATION)
- [Integrasi AI Agent](/id/AI_AGENT)
- [Panduan Operasional](/id/OPERATION-RUNBOOK)
