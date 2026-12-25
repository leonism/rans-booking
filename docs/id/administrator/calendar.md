---
title: Kalender & Ketersediaan
description: Tinjau reservasi berdasarkan tanggal dan kelola ketersediaan kalender.
---

# Kalender & Ketersediaan

Tab Kalender (`calendar`) menyediakan tampilan reservasi dan kapasitas berdasarkan tanggal. Tab ini melengkapi daftar Reservasi, bukan menggantikan data reservasi sebagai tempat memeriksa detail booking.

## Tampilan kalender

Gunakan kontrol bulan, minggu, atau agenda yang tersedia untuk mengubah rentang tanggal dan tingkat detail. Pilih tanggal untuk memeriksa reservasi dan informasi kapasitas pada hari tersebut.

Kontrol yang terlihat bergantung pada versi aplikasi dan izin Anda.

## Meninjau satu hari

1. Buka **Kalender**.
2. Navigasikan ke tanggal yang ingin diperiksa.
3. Pilih tanggal atau ringkasan kapasitasnya.
4. Tinjau daftar reservasi dan kapasitas tersisa.
5. Buka reservasi jika perlu memeriksa atau mengelola booking.

## Memblokir atau membuka kembali ketersediaan

Tindakan pemblokiran tanggal mengubah konfigurasi reservasi. Tindakan tulis memerlukan kedua izin `calendar.manage` dan `config.edit`.

1. Pilih tanggal target.
2. Periksa reservasi yang sudah ada dan aturan tanggal yang berlaku.
3. Pilih tindakan blokir atau buka kembali yang tersedia.
4. Periksa konfirmasi dan tanggal yang akan diubah.
5. Simpan/konfirmasi, lalu buka kembali tanggal tersebut untuk memverifikasi hasil.

Sebelum memblokir tanggal, periksa apakah sudah ada reservasi terkonfirmasi. Aturan tanggal dapat memengaruhi ketersediaan booking baru, tetapi tidak berarti reservasi yang sudah ada otomatis dibatalkan atau dijadwalkan ulang.

## Sinkronisasi kalender

Pengaturan terkait kalender dikelola pada pengaturan Reservasi / Notifikasi, bergantung pada kontrolnya. Lihat panduan [Notifikasi & Email](./notifications) dan [Pengaturan Reservasi](./reservation-setup).

## Izin dan troubleshooting

Tab Kalender memerlukan `calendar.view`. Pengelolaan kalender memerlukan `calendar.manage` bersama `config.edit` untuk perubahan tanggal yang tersimpan sebagai konfigurasi.

Jika tanggal tidak tersedia secara tidak terduga, periksa hari/jam operasional, istirahat, tanggal blokir, aturan berulang, acara khusus, dan kapasitas pada [Pengaturan Reservasi](./reservation-setup).
