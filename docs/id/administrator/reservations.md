---
title: Beranda
description: Pantau aktivitas booking harian dan kelola reservasi pengunjung.
---

# Beranda

Tab pertama administrator adalah **Beranda**. Kode masih menggunakan ID internal `bookings`, tetapi label yang terlihat adalah Beranda. Halaman ini menggabungkan ringkasan dasbor dan daftar reservasi.

## Dasbor

Empat kartu KPI dapat ditampilkan: **Status** (jumlah berdasarkan status), **Mendatang** (beban reservasi dibanding kapasitas harian), **Tujuan** (rincian tujuan kunjungan), dan **Tren** (tren pendaftaran). Urutan kartu dapat diubah sebagai preferensi pribadi. Memilih ringkasan pending membuka reservasi yang menunggu.

## Menemukan reservasi

1. Buka **Beranda** dan pilih filter status.
2. Cari pengunjung atau reservasi. Di desktop, pencarian global dapat dibuka dengan `Ctrl+K` atau `⌘K`.
3. Ubah urutan hasil jika diperlukan.
4. Buka hasil untuk memeriksa pengunjung, jadwal, tujuan, catatan, status, dan tindakan.

Daftar menyesuaikan ukuran layar, berupa tabel pada layar besar dan kartu pada layar kecil. Hapus pencarian dan filter jika reservasi tidak ditemukan.

## Membuat reservasi manual

1. Pilih tindakan buat reservasi. Pada mobile, tindakan dapat muncul sebagai tombol plus di navigasi bawah; pada desktop gunakan tombol buat mengambang.
2. Lengkapi kontak pengunjung dan detail reservasi.
3. Pilih tanggal dan jam yang tersedia, periksa kembali, lalu kirim.
4. Kembali ke Beranda dan verifikasi reservasi serta statusnya.

Tindakan ini dibatasi permission. Formulir mengikuti aturan ketersediaan, kapasitas, dan kebijakan reservasi.

## Mengelola reservasi

Buka detail terlebih dahulu. Bergantung pada status, kebijakan, dan permission, tindakan dapat mencakup menyetujui, menolak, menjadwalkan ulang, membatalkan, menyelesaikan, atau menandai tidak hadir. Detail dapat menampilkan riwayat status dan sinkronisasi kalender. Sebagian tindakan memerlukan konfirmasi. Perubahan status/jadwal yang didukung dapat menyediakan waktu undo, tetapi efek email atau kalender eksternal belum tentu dapat dibatalkan.

## Ekspor dan permission

**Ekspor CSV** mengekspor hasil yang sedang difilter jika tersedia dan diizinkan. Kontrol dinonaktifkan jika tidak ada hasil. Melihat, membuat, mengekspor, menyetujui, menolak, membatalkan, menyelesaikan, dan menjadwalkan ulang dikontrol permission secara terpisah. Izin melihat tidak otomatis berarti izin mengubah.

Jika hasil tindakan belum jelas, buka kembali data sebelum mencoba lagi agar tidak terjadi operasi ganda. Lihat [Troubleshooting](../TROUBLESHOOTING).
