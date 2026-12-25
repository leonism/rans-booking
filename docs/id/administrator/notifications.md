---
title: Notifikasi & Email
description: Atur notifikasi pengunjung dan admin serta template email.
---

# Notifikasi & Email

Tab Notifikasi (`notifications`) berisi konfigurasi notifikasi, termasuk email pengunjung, penerima email admin, perilaku otomatisasi, pengaturan kalender, dan template email.

## Area konfigurasi

Model konfigurasi saat ini mencakup:

- **Notifikasi pengunjung:** email yang dikirim kepada pengunjung.
- **Notifikasi administrator:** alamat penerima email admin dan pengaturan tingkat layanan.
- **Otomatisasi:** pengingat, ucapan terima kasih, dan perilaku notifikasi otomatis lainnya.
- **Pengaturan kalender:** sinkronisasi dan detail acara Google Calendar.
- **Template email:** template pendaftaran tertunda, persetujuan, perubahan jadwal, pembatalan, penolakan, pengingat kunjungan, dan ucapan terima kasih.

Field dan kontrol yang terlihat bergantung pada bagian notifikasi yang dipilih dan izin akun Anda.

## Mengedit template email

1. Buka **Notifikasi**.
2. Pilih **Template Email**.
3. Pilih jenis pesan yang ingin diubah.
4. Tinjau subjek dan isi pesan.
5. Pertahankan variabel template yang didukung. Jangan mengganti atau menghapus variabel sebelum memastikan renderer mendukung perubahan tersebut.
6. Simpan konfigurasi dan tunggu hasilnya.
7. Tinjau pesan melalui alur notifikasi aplikasi yang didukung.

Perubahan template memerlukan `config.edit`. Mengirim email uji, jika kontrol tersedia, memerlukan `emails.send_test`. Izin mengedit template tidak otomatis memberikan izin mengirim email uji.

## Mengatur penerima administrator

Buka bagian notifikasi admin dan periksa alamat penerima serta kebijakan notifikasinya. Pastikan penerima masih aktif dan berwenang menerima informasi pengunjung atau operasional sebelum menyimpan.

## Pengingat dan pesan otomatis

Tinjau pengaturan otomatisasi sebelum mengaktifkan atau mengubah pengingat dan pesan tindak lanjut. Periksa waktu dan kondisi pemicu, lalu verifikasi perilaku menggunakan booking uji yang terkendali jika memungkinkan.

## Notifikasi kalender

Sinkronisasi kalender dan detail acara diatur pada bagian pengaturan kalender. Jika acara kalender hilang atau keliru, periksa pengaturan integrasi dan status booking sebelum mengubah template email.

## Troubleshooting

- Jika pesan tidak terkirim, periksa aktivasi notifikasi, penerima, isi template, dan integrasi backend.
- Jika template tidak dirender dengan benar, pulihkan variabel yang diperlukan dan uji dengan booking yang mewakili kondisi sebenarnya.
- Jika kontrol email uji tidak tersedia, periksa izin `emails.send_test`.
- Jika perubahan tidak tersimpan, periksa izin `config.edit` dan status penyimpanan konfigurasi.
