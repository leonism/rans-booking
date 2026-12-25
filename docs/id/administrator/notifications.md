---
title: Notifikasi
description: Konfigurasikan notifikasi pengunjung/admin, automasi, kalender, dan template email.
---

# Notifikasi

Tab **Notifikasi** memiliki lima bagian konfigurasi yang terlihat.

- **Notifikasi Pengunjung:** email untuk pengunjung. Periksa event yang diaktifkan dan alamat pengunjung pada reservasi.
- **Notifikasi Admin:** penerima administrator dan pengaturan tingkat layanan. Pastikan penerima berwenang menerima informasi operasional.
- **Perilaku Otomatisasi:** pengingat, pesan terima kasih, dan perilaku otomatis lainnya. Tinjau pemicu dan waktu.
- **Pengaturan Kalender:** sinkronisasi Google Calendar dan detail event. Gunakan uji koneksi jika tersedia.
- **Template Email Notifikasi:** pemilihan template, edit subjek/isi, pemformatan, penyisipan variabel, pratinjau, dan reset.

## Mengedit template email

1. Buka Template Email Notifikasi dan pilih jenis pesan.
2. Periksa subjek dan isi.
3. Pertahankan variabel template yang didukung. Jangan menghapus atau mengganti nama variabel tanpa memastikan renderer mendukungnya.
4. Periksa pratinjau jika tersedia.
5. Simpan dan tunggu hasilnya.
6. Kirim email uji hanya jika kontrol tersedia dan akun memiliki permission yang diperlukan.

Reset mengganti template terpilih dengan konten default dan memerlukan konfirmasi. Editor juga dapat menyediakan tindakan salin dan undo.

## Penyimpanan dan permission

Edit konfigurasi umumnya memerlukan `config.edit`; pengiriman email uji memerlukan `emails.send_test`. Keduanya terpisah. Sebagian pengaturan tetap dapat dilihat dalam mode hanya-baca. Gunakan Simpan/Batal dan buka kembali bagian untuk memverifikasi.

Jika email pengunjung hilang, periksa Notifikasi Pengunjung, email reservasi, dan integrasi pengiriman. Jika email admin hilang, periksa penerima. Jika pengingat tidak sesuai, periksa Perilaku Otomatisasi. Jika event kalender hilang, periksa Pengaturan Kalender. Untuk template, pertahankan variabel wajib dan periksa pratinjau. Lihat [Troubleshooting](../TROUBLESHOOTING).
