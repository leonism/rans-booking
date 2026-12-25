# Instalasi RAnS Booking

Panduan ini membantu Anda menerbitkan website RAnS Booking baru untuk organisasi. Ikuti keenam fase secara berurutan. Setiap fase menjelaskan apa yang sedang disiapkan, apa yang perlu tersedia sebelumnya, dan cara memeriksa hasilnya.

> **Penting:** Gunakan resource Google dan Cloudflare milik organisasi. Jangan memakai ulang deployment Apps Script, spreadsheet, OAuth client, webhook secret, Worker, atau kredensial produksi milik organisasi lain. Jangan pernah menyimpan secret di repository. Untuk pengujian, gunakan spreadsheet dan deployment Apps Script staging yang terpisah.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Sebelum mulai](#sebelum-mulai)
- [Pilih jalur instalasi](#pilih-jalur-instalasi)
- [Tahapan instalasi](#tahapan-instalasi)
- [Apa saja yang akan disiapkan?](#apa-saja-yang-akan-disiapkan)
- [Komponen yang di-deploy](#komponen-yang-di-deploy)
- [Urutan yang disarankan](#urutan-yang-disarankan)
- [Dokumentasi terkait](#dokumentasi-terkait)

</details>

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Anda memerlukan seseorang yang memiliki akses ke akun Google, Cloudflare, dan GitHub milik organisasi. Beberapa langkah menggunakan terminal untuk menjalankan perintah. Jika ini pertama kalinya Anda memasang RAnS dan belum terbiasa dengan tools tersebut, minta administrator teknis mendampingi proses instalasi.

**Anda tidak perlu memahami semua istilah teknis sebelum mulai.** Setiap fase akan menjelaskan istilah yang digunakan dan apa yang perlu dilakukan.

## Pilih jalur instalasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- **Environment baru:** Mulai dari Fase 1 dan ikuti urutannya. Selesaikan Fase 1 sampai 5 untuk menjalankan sistem booking inti. Fase 6 menambahkan otomatisasi deployment dan serah terima operasional.
- **Deployment yang sudah berjalan atau penggantian komponen:** Buka fase yang membahas komponen terkait saja. Pertahankan kepemilikan resource dan kredensial yang sudah digunakan, lalu verifikasi komponen yang diubah dengan pemeriksaan read-only. Jangan mengulang setup awal atau mengubah resource produksi kecuali memang diperlukan dan sudah mendapat persetujuan.

## Tahapan instalasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



| Fase | Yang dikerjakan | Hasil |
|---|---|---|
| [1. Persiapan environment](/id/installation/01-prepare) | Memeriksa akun dan tools, meng-clone repository, serta menyiapkan environment. | Project lokal dan akun layanan siap digunakan. |
| [2. Konfigurasi layanan Google](/id/installation/02-google-services) | Mengatur Google OAuth, membuat spreadsheet, dan men-deploy Apps Script. | Backend data berbasis Google siap digunakan. |
| [3. Deploy backend](/id/installation/03-backend) | Mengatur dan men-deploy gateway Cloudflare Worker. | Gateway REST dan MCP terhubung ke Apps Script. |
| [4. Deploy frontend](/id/installation/04-frontend) | Membuat project Cloudflare Pages dan mengatur alamat gateway. | Website booking publik dan halaman administrator tersedia. |
| [5. Inisialisasi sistem](/id/installation/05-initialize) | Login sebagai administrator pertama, mengatur sistem, dan melakukan pemeriksaan akhir. | Instalasi inti RAnS Booking sudah diverifikasi. |
| [6. Otomatisasi dan pemeliharaan](/id/installation/06-automation) | Mengatur deployment opsional melalui GitHub Actions dan mendokumentasikan kepemilikan konfigurasi. | Proses deployment lebih konsisten dan operasional siap diserahterimakan. |

## Apa saja yang akan disiapkan?

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Anda tidak perlu memahami cara kerja internal setiap komponen untuk memasangnya. Langkah-langkah instalasi akan menghubungkan semuanya. Bagian ini menjelaskan fungsi utama setiap komponen dengan bahasa sederhana.

## Komponen yang di-deploy

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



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

Website menggunakan Cloudflare untuk meneruskan request booking ke backend Google. Koneksi antarlayanan ini akan diatur pada Fase 2 sampai 4. Integrasi AI Agent yang bersifat opsional dijelaskan terpisah pada [Integrasi AI Agent](/id/AI_AGENT).

## Urutan yang disarankan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Untuk instalasi baru, selesaikan setiap fase secara berurutan.
2. Jangan lanjut jika pemeriksaan pada fase saat ini masih gagal.
3. Simpan kredensial di password manager yang disetujui dan atur secret hanya pada layanan yang ditentukan.
4. Gunakan spreadsheet dan deployment Apps Script staging untuk pengujian yang mengubah data. Jangan memakai booking pengunjung sungguhan untuk memeriksa deployment.

## Dokumentasi terkait

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- [Environment variables dan secrets](/id/ENVIRONMENT_VARIABLES)
- [Arsitektur](/id/ARCHITECTURE)
- [Autentikasi dan hak akses](/id/AUTHENTICATION)
- [Integrasi AI Agent](/id/AI_AGENT)
- [Panduan Operasional](/id/OPERATION-RUNBOOK)


