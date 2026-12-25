---
title: Reservasi
description: Konfigurasikan ketersediaan, jadwal operasional, pengecualian tanggal, kuota, formulir, dan alur booking.
---

# Reservasi

Tab **Reservasi** memiliki 11 bagian konfigurasi yang terlihat.

## Ketersediaan dan jadwal

- **Ketersediaan:** interval slot default dan ketersediaan dasar jam operasional.
- **Hari/Jam Operasional:** hari buka dan jam khusus per hari.
- **Jam Istirahat:** rentang waktu berulang yang diblokir pada hari buka. Pastikan tidak bertabrakan dengan sesi kunjungan.

## Pengecualian tanggal

- **Acara Khusus:** tanggal acara, pembatasan slot, dan aturan tujuan kunjungan terkait.
- **Blokir Hari/Waktu:** hari libur, pengecualian tanggal, penutupan penuh, serta jam/slot yang diblokir. Periksa reservasi yang sudah ada.
- **Pola Tanggal Berulang:** aturan penutupan berulang. Periksa pola agar tidak memblokir tanggal yang tidak dimaksud.
- **Kebijakan Waktu Blokir:** perilaku override untuk slot yang beririsan dengan waktu blokir. Pahami override yang diizinkan sebelum mengubahnya.

## Perilaku dan batas reservasi

- **Alur Reservasi:** persetujuan, jadwal ulang, layanan mandiri publik, transisi status, auto-approve kondisional, dan penyelesaian.
- **Kuota & Batas:** lead time booking, kapasitas harian/per slot, pengecualian administrator, dan kode reservasi.

## Formulir pengunjung

- **Formulir:** tujuan kunjungan yang ditawarkan kepada pengunjung. Gunakan nama/deskripsi yang jelas.
- **Kebijakan Formulir:** field wajib dan pencegahan reservasi ganda. Uji formulir publik setelah mengubah aturan.

## Urutan yang disarankan

1. Atur Ketersediaan dan Hari/Jam Operasional.
2. Tambahkan Jam Istirahat.
3. Konfigurasikan Acara Khusus, Blokir Hari/Waktu, dan Pola Tanggal Berulang.
4. Tinjau Kebijakan Waktu Blokir.
5. Konfigurasikan Alur Reservasi dan Kuota & Batas.
6. Tinjau Formulir dan Kebijakan Formulir.
7. Uji alur publik dengan tanggal, tujuan, dan data pengunjung yang relevan.

## Simpan dan pengamanan

Pilih bagian, ubah nilai yang diperlukan, periksa pengaturan terkait, lalu pilih **Simpan** dan tunggu hasilnya. Gunakan **Batal** untuk membuang perubahan yang belum disimpan. Akun hanya-baca tidak dapat menyimpan. Status offline/lambat/error dapat muncul; buka kembali bagian untuk memverifikasi.

Periksa reservasi yang ada sebelum mengubah jam, tanggal, atau kuota. Tanggal blokir tidak membatalkan reservasi. Uji perubahan penting melalui alur booking publik.

Source memiliki komponen automasi reservasi, tetapi tidak termasuk sub-navigasi Reservasi yang terlihat sehingga tidak didokumentasikan sebagai tab. Lihat [Kalender](./calendar), [Notifikasi](./notifications), dan [Troubleshooting](../TROUBLESHOOTING).
