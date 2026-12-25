---
title: Reservasi & Dasbor
description: Pantau aktivitas booking dan kelola reservasi dari dasbor admin.
---

# Reservasi & Dasbor

Tab Reservasi (`bookings`) merupakan ruang kerja utama operasional harian. Tab ini menggabungkan ringkasan dasbor dan daftar reservasi.

## Gambaran antarmuka

Halaman dapat menampilkan kartu ringkasan KPI, filter booking, tabel atau daftar reservasi, dan tampilan detail booking. Kontrol yang tersedia bergantung pada izin akun Anda.

Gunakan kartu KPI untuk melihat ringkasan, lalu gunakan daftar dan filter untuk menemukan reservasi tertentu. Pada perangkat mobile, tindakan membuat booking dapat tampil sebagai tombol plus di tengah navigasi bawah.

## Menemukan dan meninjau reservasi

1. Buka portal admin di `/buna/` dan pilih **Reservasi**.
2. Tinjau kartu ringkasan untuk memahami aktivitas booking.
3. Gunakan pencarian dan filter yang tersedia untuk mempersempit daftar.
4. Buka reservasi terkait untuk memeriksa detail sebelum bertindak.
5. Pastikan pengunjung, tanggal/jam, tujuan kunjungan, dan status saat ini sudah benar.

## Membuat reservasi manual

1. Pilih tindakan buat booking manual jika tersedia untuk role Anda.
2. Isi data pengunjung dan kunjungan yang diwajibkan.
3. Pilih tanggal dan jam yang tersedia.
4. Periksa kembali data, lalu kirim.
5. Pastikan reservasi baru muncul dengan status yang diharapkan.

Pembuatan manual memerlukan izin `bookings.create`. Jika tindakan tidak tersedia, hubungi administrator dengan izin yang sesuai.

## Mengelola reservasi

Bergantung pada status saat ini dan izin Anda, antarmuka dapat menyediakan tindakan menyetujui, menolak, membatalkan, menyelesaikan, atau menjadwalkan ulang reservasi.

1. Buka detail reservasi.
2. Pilih tindakan yang diperlukan.
3. Baca konfirmasi dan periksa kembali detail booking.
4. Konfirmasi hanya jika perubahan sudah benar.
5. Verifikasi status atau jadwal baru pada detail reservasi.

Aplikasi menggunakan alur konfirmasi dan undo untuk tindakan status serta perubahan jadwal yang didukung. Antarmuka admin menyediakan jendela undo selama delapan detik. Undo sebelum finalisasi membatalkan tindakan tertunda; setelah tindakan tersimpan, undo memulihkan kondisi booking sebelumnya melalui pembaruan kompensasi. Jangan menganggap email atau efek eksternal selalu dapat ditarik kembali.

## Ekspor dan izin

Ekspor reservasi dibatasi oleh izin `bookings.export`. Tindakan lain memiliki izin booking masing-masing, termasuk `bookings.view`, `bookings.create`, serta izin perubahan status atau penjadwalan ulang yang relevan. Izin melihat reservasi tidak otomatis memberikan izin untuk mengubahnya.

## Pemeriksaan umum

- Jika reservasi tidak ditemukan, hapus filter yang terlalu ketat dan periksa rentang tanggal.
- Jika tindakan tidak tersedia, periksa role dan status reservasi.
- Jika booking baru belum terlihat, segarkan daftar dan periksa indikator sinkronisasi.
- Jika perubahan tampak tertunda, tunggu hingga tindakan selesai lalu buka kembali reservasi.
