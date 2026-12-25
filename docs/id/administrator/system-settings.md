---
title: Pengaturan
description: Kelola konten publik, detail organisasi, keamanan, format tampilan, dan integrasi.
---

# Pengaturan

Tab **Pengaturan** memiliki tujuh bagian konfigurasi yang terlihat.

- **Konten Publik:** banner, pesan sukses, dan teks informasi publik. Periksa hasil pada situs pengunjung setelah menyimpan.
- **WhatsApp:** template pesan WhatsApp publik. Periksa isi, tautan, dan variabel yang didukung.
- **Tautan & Kontak Publik:** peta, informasi donasi, jam respons, dan URL booking publik. Verifikasi URL dan kontak.
- **Profil & Kontak:** profil organisasi dan informasi kontak pengurus.
- **Sesi & Persetujuan:** pengaturan sesi administrator, consent, dan retensi audit. Perlakukan sebagai pengaturan keamanan/tata kelola.
- **Format Tampilan:** format tanggal, jam, dan zona waktu. Pastikan zona waktu sebelum mengubahnya.
- **Google Sheets & Script:** integrasi spreadsheet dan Apps Script, konfigurasi webhook, identitas spreadsheet, panduan setup, dan troubleshooting.

## Pengamanan integrasi

Pastikan spreadsheet dan environment yang dimaksud sebelum mengubah koneksi. Jangan mengungkap secret webhook atau kredensial dalam screenshot, dokumentasi, atau permintaan bantuan. Jangan mengganti endpoint/kredensial produksi tanpa otorisasi. Setelah perubahan yang disetujui, gunakan pemeriksaan koneksi/sinkronisasi dan tinjau log operasional.

## Simpan dan permission

Sebagian besar perubahan memerlukan `config.edit`; operasi sesi dapat memiliki permission tambahan. Akun hanya-baca dapat memeriksa pengaturan tetapi tidak menyimpan. Pilih Simpan, tunggu hasilnya, buka kembali bagian untuk memverifikasi, lalu periksa situs publik atau integrasi terkait.

Lihat [Troubleshooting](../TROUBLESHOOTING), [Notifikasi](./notifications), dan [Reservasi](./reservation-setup).
