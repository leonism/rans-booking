---
title: Pengaturan
description: Mengatur informasi publik, profil organisasi, keamanan, format tampilan, dan integrasi.
---

# Pengaturan

Menu **Pengaturan** memiliki tujuh bagian untuk mengelola informasi yang ditampilkan kepada pengunjung, identitas organisasi, keamanan, format tanggal dan waktu, serta koneksi layanan.

- **Konten Publik:** mengatur banner, pesan setelah pengunjung mengirim formulir, dan informasi lain yang tampil di halaman publik. Setelah menyimpan, periksa kembali halaman pengunjung.
- **WhatsApp:** mengatur template pesan WhatsApp untuk pengunjung. Periksa isi pesan, tautan, dan variabel yang digunakan.
- **Tautan & Kontak Publik:** mengatur peta, informasi donasi, jam respons, dan alamat halaman pemesanan. Pastikan semua tautan dan nomor kontak masih benar.
- **Profil & Kontak:** mengatur profil organisasi dan informasi kontak pengurus.
- **Sesi & Persetujuan:** mengatur sesi administrator, persetujuan penggunaan data, dan masa penyimpanan catatan audit. Ubah bagian ini dengan hati-hati karena berkaitan dengan keamanan dan tata kelola.
- **Format Tampilan:** mengatur format tanggal, jam, dan zona waktu. Pastikan zona waktu yang dipilih sesuai dengan lokasi operasional.
- **Google Sheets & Script:** mengelola koneksi spreadsheet dan Apps Script, pengaturan webhook, identitas spreadsheet, petunjuk penyiapan, serta informasi pemecahan masalah.

## Menjaga keamanan integrasi

Sebelum mengubah koneksi, pastikan spreadsheet dan environment yang dipilih memang sesuai dengan tujuan perubahan. Jangan menampilkan webhook secret atau kredensial dalam screenshot, dokumentasi, maupun pesan bantuan. Jangan mengubah endpoint atau kredensial produksi tanpa persetujuan pihak yang berwenang.

Setelah perubahan disetujui, periksa status koneksi dan sinkronisasi. Jika ada masalah, tinjau log operasional tanpa membagikan informasi rahasia.

## Menyimpan perubahan dan hak akses

Sebagian besar perubahan memerlukan hak akses config.edit. Pengelolaan sesi dapat memerlukan hak akses tambahan. Akun yang hanya boleh melihat pengaturan tetap dapat memeriksanya, tetapi tidak bisa menyimpan perubahan.

Setelah memilih **Simpan**, tunggu sampai aplikasi menampilkan hasilnya. Buka kembali bagian tersebut untuk memastikan perubahan sudah diterapkan. Jika perubahan memengaruhi halaman publik atau integrasi, periksa juga layanan terkait.

Lihat [Troubleshooting](../TROUBLESHOOTING), [Notifikasi](./notifications), dan [Reservasi](./reservation-setup).
