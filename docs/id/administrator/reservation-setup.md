---
title: Pengaturan Reservasi
description: Atur jam operasional, ketersediaan, kuota, dan kebijakan reservasi.
---

# Pengaturan Reservasi

Tab Reservasi (`reservation`) mengelompokkan aturan yang menentukan kapan pengunjung dapat melakukan booking serta informasi dan alur yang berlaku untuk reservasi.

## Area konfigurasi

Antarmuka konfigurasi mengelompokkan pengaturan ke beberapa bagian. Source aplikasi saat ini mendefinisikan bagian berikut:

- **Ketersediaan:** interval slot default dan jam operasional default.
- **Hari operasional:** hari buka dan jam operasional khusus per hari.
- **Istirahat / pemblokir waktu:** rentang waktu yang diblokir berulang pada hari operasional.
- **Acara khusus:** tanggal acara, pembatasan slot, dan tujuan kunjungan terkait.
- **Tanggal blokir:** hari libur, pengecualian, dan jam yang diblokir per tanggal.
- **Tanggal blokir berulang:** aturan penutupan yang berulang.
- **Kebijakan slot terblokir:** perilaku override untuk slot yang beririsan dengan waktu blokir.
- **Alur reservasi:** persetujuan, penjadwalan ulang, layanan mandiri publik, aturan status, auto-approve, dan penyelesaian.
- **Kuota & batas:** lead time booking, batas slot/harian, pengecualian admin, dan pengaturan kode reservasi.
- **Tujuan kunjungan dan kebijakan formulir:** tujuan kunjungan, field wajib, dan pencegahan reservasi ganda.

Sebagian bagian konfigurasi dapat ditampilkan melalui tampilan konfigurasi dengan cakupan tertentu, bukan satu halaman panjang.

## Urutan konfigurasi yang disarankan

1. Atur interval ketersediaan default dan jam operasional.
2. Tentukan hari operasional dan jam khusus per hari.
3. Atur waktu istirahat dan pemblokir berulang.
4. Tambahkan hari libur, tanggal blokir, dan pengecualian acara khusus.
5. Tinjau perilaku override slot yang diblokir.
6. Atur persetujuan, penjadwalan ulang, dan penyelesaian reservasi.
7. Atur lead time booking dan kuota.
8. Tinjau tujuan kunjungan dan persyaratan formulir.

Urutan ini membantu mengurangi aturan yang saling bertentangan dan memudahkan pengujian.

## Menyimpan dan memverifikasi perubahan

1. Buka **Reservasi** dan pilih bagian konfigurasi yang relevan.
2. Ubah hanya nilai yang diperlukan untuk kebijakan operasional yang dimaksud.
3. Periksa seluruh nilai yang diedit sebelum menyimpan.
4. Gunakan kontrol simpan dan tunggu hasilnya.
5. Keberhasilan ditampilkan di antarmuka. Alur simpan juga menangani kondisi offline dan error.
6. Uji alur booking publik menggunakan tanggal dan tujuan kunjungan yang mewakili skenario sebenarnya.

Proses penyimpanan menormalisasi beberapa pengaturan terkait, termasuk pemblokir waktu, kebijakan operasional, notifikasi, kalender, konten publik, otomatisasi, keamanan, dan template email. Jangan menganggap satu field selalu disimpan terpisah dari konfigurasi terkait.

## Pengamanan penting

- Periksa reservasi yang sudah ada sebelum mengubah jam, tanggal blokir, atau kuota.
- Jangan gunakan tanggal blokir sebagai pengganti pembatalan reservasi yang sudah ada.
- Pastikan zona waktu dan format tanggal sebelum mendiagnosis perbedaan tanggal.
- Catat nilai sebelumnya sebelum melakukan perubahan kebijakan berdampak besar.
- Jika penyimpanan menunjukkan offline atau error, jangan menganggap perubahan telah diterapkan. Buka kembali bagian tersebut dan verifikasi.

## Panduan terkait

- [Kalender & Ketersediaan](./calendar)
- [Notifikasi & Email](./notifications)
- [Pengaturan Sistem & Integrasi](./system-settings)
