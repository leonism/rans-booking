# Fase 1: Persiapan Environment

Siapkan akun dan tools yang akan digunakan untuk menerbitkan website RAnS Booking milik organisasi Anda.

**Di halaman ini**

- [Sebelum mulai](#sebelum-mulai)
- [Akun dan persiapan](#akun-dan-persiapan)
- [Menyiapkan repository](#menyiapkan-repository)
- [Periksa hasil Fase 1](#periksa-hasil-fase-1)
- [Langkah berikutnya](#langkah-berikutnya)

## Sebelum mulai

Anda tidak perlu memiliki deployment RAnS yang sudah berjalan. Pastikan Anda dapat mengakses akun milik organisasi yang akan digunakan untuk instalasi baru.

## Akun dan persiapan

Siapkan akun yang Anda kendalikan:

- Akses GitHub ke `leonism/rans-booking`.
- Akun Google pemilik Spreadsheet dan deployment Apps Script baru.
- Akses project Google Cloud untuk membuat OAuth 2.0 Web Client ID.
- Akun Cloudflare dengan Pages dan Workers aktif.
- Email akun Google untuk Super Admin pertama. Boleh sama dengan akun deployer.
- Node.js 22 atau lebih baru, npm, Git, dan terminal (aplikasi untuk mengetik perintah). Jika belum terbiasa menggunakan terminal, minta administrator teknis membantu menjalankan langkah-langkah yang menggunakan perintah.

Tentukan alamat website yang akan digunakan. Jika belum memiliki domain sendiri, Anda dapat memakai alamat gratis dari Cloudflare yang berakhiran `.pages.dev`. Project Pages baru dibuat pada Fase 4. Catat nama project karena alamatnya akan diperlukan saat mengatur Google Sign-In pada Fase 2.

## Menyiapkan repository

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
~~~

Jangan gunakan endpoint live atau kredensial yang sudah ada di repository sebagai backend organisasi baru.


## Periksa hasil Fase 1

Pastikan Anda dapat mengakses akun Google, Cloudflare, dan GitHub yang diperlukan. Tools sudah terpasang dan folder project RAnS Booking sudah tersedia di komputer. Website belum dipublikasikan pada tahap ini.

## Langkah berikutnya

Lanjutkan ke [Fase 2: Konfigurasi Layanan Google](/id/installation/02-google-services).
