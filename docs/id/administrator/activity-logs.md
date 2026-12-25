---
title: Log Aktivitas
description: Filter, tinjau, dan ekspor aktivitas administratif yang tercatat.
---

# Log Aktivitas

Tab **Log Aktivitas** mencatat aktivitas autentikasi, akses, reservasi, konfigurasi, dan automasi.

## Memfilter catatan

Panel filter mendukung pencarian teks, jenis tindakan, aktor, tanggal mulai/akhir, hasil, dan jenis target. Pilih **Terapkan filter** untuk menjalankan query atau **Reset** untuk menghapus filter. Jumlah hasil ditampilkan bersama daftar.

## Meninjau catatan

1. Gunakan filter untuk mempersempit daftar.
2. Perluas baris atau buka detail.
3. Tinjau waktu, tindakan, aktor, target, hasil, dan detail yang tersedia.
4. Bandingkan kejadian dengan reservasi atau konfigurasi saat ini.

Detail dapat memuat identitas/role aktor, target, request ID, IP/user-agent, dan nilai sebelumnya/baru jika direkam. Tidak semua kejadian memiliki seluruh field.

## Refresh, halaman, dan ekspor

Gunakan **Segarkan** untuk memuat ulang query dan **Sebelumnya/Berikutnya** untuk berpindah halaman. **Ekspor CSV** tersedia jika diizinkan dan ada hasil. Mode demo lokal berbasis browser tidak menyediakan riwayat audit server.

Catatan audit mengonfirmasi bahwa kejadian direkam, bukan bahwa email downstream atau operasi kalender eksternal berhasil. Melihat log memerlukan permission audit-view; ekspor memerlukan `audit.export`. Perlakukan ekspor sebagai informasi sensitif. Lihat [Troubleshooting](../TROUBLESHOOTING).
