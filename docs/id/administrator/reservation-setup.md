---
title: Reservasi
description: Mengatur jadwal operasional, ketersediaan, kuota, formulir, dan aturan pemesanan.
---

# Reservasi

Menu **Reservasi** berisi 11 bagian untuk mengatur kapan kunjungan bisa dipesan dan bagaimana proses pemesanannya berjalan.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Ketersediaan dan jadwal operasional](#ketersediaan-dan-jadwal-operasional)
- [Pengecualian tanggal](#pengecualian-tanggal)
- [Aturan dan batas pemesanan](#aturan-dan-batas-pemesanan)
- [Formulir pengunjung](#formulir-pengunjung)
- [Urutan pengaturan yang disarankan](#urutan-pengaturan-yang-disarankan)
- [Menyimpan perubahan dengan aman](#menyimpan-perubahan-dengan-aman)

</details>

## Ketersediaan dan jadwal operasional

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- **Ketersediaan:** mengatur interval slot dan ketersediaan dasar berdasarkan jam operasional.
- **Hari/Jam Operasional:** menentukan hari buka serta jam layanan untuk masing-masing hari.
- **Jam Istirahat:** menentukan rentang waktu yang tidak bisa dipilih berulang pada hari operasional. Pastikan jam istirahat tidak bertabrakan dengan sesi kunjungan.

## Pengecualian tanggal

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- **Acara Khusus:** mengatur tanggal acara, slot yang tersedia, dan aturan tujuan kunjungan selama acara berlangsung.
- **Blokir Hari/Waktu:** menutup tanggal tertentu atau memblokir jam dan slot tertentu. Periksa reservasi yang sudah ada sebelum menerapkan perubahan.
- **Pola Tanggal Berulang:** mengatur penutupan yang berulang, misalnya pada hari tertentu. Pastikan polanya tidak ikut memblokir tanggal yang seharusnya tetap dibuka.
- **Kebijakan Waktu Blokir:** mengatur bagaimana sistem menangani slot yang bersinggungan dengan waktu yang diblokir. Pahami aturan pengecualiannya sebelum mengubah pengaturan ini.

## Aturan dan batas pemesanan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- **Alur Reservasi:** mengatur persetujuan, penjadwalan ulang, layanan mandiri pengunjung, perubahan status, persetujuan otomatis bersyarat, dan penyelesaian reservasi.
- **Kuota & Batas:** mengatur batas waktu pemesanan, kapasitas harian atau per slot, pengecualian untuk administrator, dan kode reservasi.

## Formulir pengunjung

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- **Formulir:** mengatur pilihan tujuan kunjungan yang akan dilihat pengunjung. Gunakan nama dan keterangan yang mudah dipahami.
- **Kebijakan Formulir:** menentukan kolom yang wajib diisi dan aturan untuk mencegah reservasi ganda. Setelah mengubahnya, coba isi formulir publik untuk memastikan hasilnya sesuai.

## Urutan pengaturan yang disarankan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Atur Ketersediaan dan Hari/Jam Operasional.
2. Tambahkan Jam Istirahat jika diperlukan.
3. Atur Acara Khusus, Blokir Hari/Waktu, dan Pola Tanggal Berulang.
4. Periksa kembali Kebijakan Waktu Blokir.
5. Atur Alur Reservasi serta Kuota & Batas.
6. Tinjau Formulir dan Kebijakan Formulir.
7. Coba proses pemesanan dari halaman publik menggunakan tanggal, tujuan, dan data pengunjung yang relevan.

## Menyimpan perubahan dengan aman

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Pilih bagian yang ingin diubah, sesuaikan nilainya, lalu periksa kembali pengaturan terkait. Klik **Simpan** dan tunggu sampai aplikasi menampilkan hasilnya. Jika ingin membatalkan perubahan yang belum disimpan, pilih **Batal**. Akun yang hanya memiliki hak untuk melihat pengaturan tidak bisa menyimpannya.

Jika aplikasi sedang offline, lambat, atau menampilkan pesan error, buka kembali bagian tersebut untuk memastikan apakah perubahan sudah tersimpan. Jangan langsung mengulang penyimpanan sebelum memeriksa hasilnya.

Periksa reservasi yang sudah ada sebelum mengubah jam operasional, tanggal, atau kuota. Memblokir tanggal tidak otomatis membatalkan reservasi yang sudah terdaftar. Untuk perubahan penting, selalu uji kembali proses pemesanan dari halaman pengunjung.

Ada komponen automasi reservasi di dalam source code, tetapi saat ini belum muncul sebagai bagian menu yang bisa dipilih. Karena itu, bagian tersebut tidak dicantumkan sebagai menu tersendiri di panduan ini.

Lihat juga [Kalender](./calendar), [Notifikasi](./notifications), dan [Troubleshooting](../TROUBLESHOOTING).


