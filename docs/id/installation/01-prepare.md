# Fase 1: Persiapan Environment

Siapkan akun dan tools yang akan digunakan untuk menerbitkan website RAnS Booking milik organisasi Anda.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Sebelum mulai](#sebelum-mulai)
- [Akun dan persiapan](#akun-dan-persiapan)
- [Menyiapkan repository](#menyiapkan-repository)
- [Periksa hasil Fase 1](#periksa-hasil-fase-1)
- [Langkah berikutnya](#langkah-berikutnya)

</details>

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Anda tidak perlu memiliki deployment RAnS yang sudah berjalan. Pastikan Anda dapat mengakses akun milik organisasi yang akan digunakan untuk instalasi baru.

## Akun dan persiapan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Siapkan akun yang Anda kendalikan:

| Akun atau tools | Kegunaannya |
|---|---|
| GitHub | Tempat penyimpanan source code RAnS Booking. |
| Akun Google | Memiliki spreadsheet booking dan backend Apps Script. |
| Google Cloud | Mengatur tombol Google Sign-In yang digunakan administrator. |
| Cloudflare | Menayangkan website dan layanan penghubungnya dengan Google. |
| Node.js dan npm | Tools untuk menyiapkan software sebelum deployment. |
| Git dan terminal | Git mengunduh project; terminal digunakan untuk menjalankan perintah di bawah. |

Anda juga perlu menyiapkan email akun Google untuk Super Admin pertama. Email ini boleh sama dengan akun yang melakukan deployment. Jika belum terbiasa menggunakan terminal, minta administrator teknis mendampingi langkah-langkah yang menggunakan perintah.

Tentukan alamat website yang akan digunakan. Jika belum memiliki domain sendiri, Anda dapat memakai alamat gratis dari Cloudflare yang berakhiran `.pages.dev`. Project Pages baru dibuat pada Fase 4. Catat nama project karena alamatnya akan diperlukan saat mengatur Google Sign-In pada Fase 2.

## Menyiapkan repository

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch main
npm ci
~~~

Fungsi setiap perintah:

- `git clone` mengunduh salinan project software dari GitHub ke komputer.
- `cd` membuka folder project yang baru diunduh melalui terminal.
- `git switch main` memilih branch stabil.
- `npm ci` mengunduh paket software yang diperlukan project. Proses ini mungkin memerlukan beberapa menit.

**Penting:** Pada tahap ini Anda baru mengunduh file software. Website belum dipublikasikan dan belum terhubung ke instalasi RAnS mana pun. Jangan gunakan alamat koneksi atau kredensial milik organisasi lain.

## Periksa hasil Fase 1

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Pastikan Anda dapat mengakses akun Google, Cloudflare, dan GitHub yang diperlukan. Tools sudah terpasang dan folder project RAnS Booking sudah tersedia di komputer. Website belum dipublikasikan pada tahap ini.

## Langkah berikutnya

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Lanjutkan ke [Fase 2: Konfigurasi Layanan Google](/id/installation/02-google-services).


