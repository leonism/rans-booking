# Fase 5: Inisialisasi Sistem

Website sudah online. Sekarang login sebagai administrator pertama, masukkan informasi organisasi, dan pastikan proses booking berjalan sesuai kebutuhan.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Apa yang dilakukan pada fase ini?](#apa-yang-dilakukan-pada-fase-ini)
- [Sebelum mulai](#sebelum-mulai)
- [Login administrator pertama dan amankan instalasi](#login-administrator-pertama-dan-amankan-instalasi)
- [Pemeriksaan sebelum mengundang pengunjung](#pemeriksaan-sebelum-mengundang-pengunjung)
- [Instalasi siap digunakan jika](#instalasi-siap-digunakan-jika)
- [Langkah berikutnya](#langkah-berikutnya)

</details>

## Apa yang dilakukan pada fase ini?

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Website sudah terbit, tetapi belum siap digunakan pengunjung sebelum administrator login dan memeriksa aturan booking organisasi. Fase ini memastikan akun administrator sudah benar dan halaman booking menampilkan informasi yang sesuai.

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Selesaikan Fase 4. Website Pages dan route administrator `/buna/` harus sudah di-deploy. Pastikan properti bootstrap Apps Script sesuai dengan akun Google yang akan digunakan.

## Login administrator pertama dan amankan instalasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Buka route `/buna/` yang sudah deploy.
2. Login dengan akun Google yang sama persis dengan `BOOTSTRAP_SUPERADMIN_EMAIL`.
3. Pastikan akun ter-provision sebagai Super Admin dan dapat membuka **Access & Roles**.
4. Buat minimal satu administrator tepercaya tambahan dengan prinsip least privilege dan dokumentasikan jalur pemulihan Super Admin.
5. Tinjau nama organisasi, kontak, timezone, jam operasional, kapasitas, tujuan kunjungan, approval workflow, template email dan pengaturan Calendar.
6. Pastikan akun yang benar memiliki Spreadsheet, Apps Script project, Cloudflare project dan kredensial deployment.
7. Biarkan `LEGACY_KEY_AUTH_ENABLED=false` dan aktifkan MFA/2FA pada akun Google admin.
8. Backup Spreadsheet dan dokumentasikan kepemilikan akun serta secret.

## Pemeriksaan sebelum mengundang pengunjung

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Lakukan checklist ini bersama administrator teknis. Tujuannya memastikan website, layanan Cloudflare, dan backend Google sudah saling terhubung dengan benar.

- [ ] GET Apps Script `/exec` mengembalikan JSON tersanitasi.
- [ ] Script Properties Apps Script berisi webhook secret yang cocok, OAuth Client ID dan email Super Admin.
- [ ] `initialSetup` selesai dan scope yang diperlukan sudah diotorisasi.
- [ ] Health Worker melaporkan mode webhook.
- [ ] MCP server card Worker dapat diakses dan `tools/list` mengembalikan enam tool.
- [ ] `RANS_BOOKING_GATEWAY_ORIGIN` Pages menunjuk ke origin Worker yang benar.
- [ ] Pages `/api/health` dan `/api/config` mengembalikan JSON valid.
- [ ] Feed publik tidak berisi nama pengunjung, email, nomor telepon, confirmation code atau data admin.
- [ ] Admin dapat login dengan akun Google bootstrap.
- [ ] Backup Spreadsheet dan kepemilikan akun terdokumentasi.

## Instalasi siap digunakan jika

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Administrator dapat login, pengaturan organisasi sudah benar, halaman booking publik dapat dibuka, dan administrator teknis sudah memastikan semua item checklist berhasil. Sebelum mengumumkan website kepada pengunjung, lakukan uji coba terbatas bersama tim terlebih dahulu.

## Langkah berikutnya

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Instalasi inti sudah selesai. Lanjutkan ke [Fase 6: Otomatisasi dan Pemeliharaan](/id/installation/06-automation) untuk mengatur otomatisasi deployment dan kepemilikan operasional.


