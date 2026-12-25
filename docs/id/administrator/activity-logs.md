---
title: Log Aktivitas
description: Tinjau jejak audit administratif dan selidiki perubahan.
---

# Log Aktivitas

Tab Log Aktivitas (`logs`) merupakan tampilan audit untuk meninjau aktivitas administratif yang tercatat.

## Meninjau daftar aktivitas

1. Buka **Log Aktivitas**.
2. Gunakan filter tanggal, pelaku, tindakan, atau pencarian yang tersedia untuk mempersempit hasil.
3. Buka atau periksa catatan untuk meninjau informasi yang disediakan antarmuka.
4. Bandingkan tindakan yang tercatat dengan reservasi atau konfigurasi terkait saat menyelidiki perubahan.

Filter dan detail catatan yang tersedia bergantung pada implementasi dan izin Anda.

## Hal yang perlu diperiksa

Saat menyelidiki masalah, identifikasi:

- Tindakan yang tercatat.
- Pelaku tindakan, jika tersedia.
- Booking atau area konfigurasi yang terdampak.
- Waktu dan urutan kejadian terkait.
- Apakah tindakan berikutnya mengubah atau membalikkan kondisi awal.

Gunakan data booking dan konfigurasi saat ini sebagai konteks pendukung. Catatan audit merupakan bukti kejadian yang direkam, bukan selalu bukti bahwa email atau operasi kalender eksternal berhasil.

## Ekspor dan izin

Melihat log memerlukan `audit.view`. Ekspor CSV, jika tersedia, memerlukan `audit.export`.

Perlakukan data audit yang diekspor sebagai informasi operasional sensitif. Bagikan hanya kepada pihak yang membutuhkannya untuk pemeriksaan yang sah.

## Troubleshooting

- Jika daftar kosong, hapus filter dan perluas rentang tanggal.
- Jika tindakan tidak ditemukan, periksa rentang waktu dan apakah kejadian tersebut dicatat aplikasi.
- Jika ekspor tidak tersedia, periksa izin `audit.export`.
- Jika kejadian tampak tidak konsisten, bandingkan dengan status booking/konfigurasi saat ini dan catatan terkait.
