# Fase 1: Persiapan Environment

Siapkan akun, tools lokal, dan repository sebelum membuat resource cloud.

## Sebelum mulai

Anda tidak perlu memiliki deployment RAnS yang sudah berjalan. Pastikan Anda dapat mengakses akun milik organisasi yang akan digunakan untuk instalasi baru.

## 3. Akun dan persiapan

Siapkan akun yang Anda kendalikan:

- Akses GitHub ke `leonism/rans-booking`.
- Akun Google pemilik Spreadsheet dan deployment Apps Script baru.
- Akses project Google Cloud untuk membuat OAuth 2.0 Web Client ID.
- Akun Cloudflare dengan Pages dan Workers aktif.
- Email akun Google untuk Super Admin pertama. Boleh sama dengan akun deployer.
- Node.js 22 atau lebih baru, npm, Git, dan terminal.

Tentukan hostname Pages produksi sebelum membuat OAuth, misalnya `https://<project>.pages.dev`. Tambahkan setiap origin frontend development dan production ke OAuth client.

## 4. Menyiapkan repository

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
cp .env.example .env
~~~

Jangan gunakan endpoint live atau kredensial yang sudah ada di repository sebagai backend organisasi baru.

Untuk development lokal terisolasi, kosongkan `VITE_WEBHOOK_URL` dan pastikan browser storage tidak menyimpan webhook lama pada `rans-config`. Express lokal memakai data in-memory dan bukan database produksi durable.

## Selesai jika

Semua langkah pada fase ini sudah selesai dan hasilnya sudah diverifikasi.

## Langkah berikutnya

Lanjutkan ke [Fase 2: Konfigurasi Layanan Google](/id/installation/02-google-services).
