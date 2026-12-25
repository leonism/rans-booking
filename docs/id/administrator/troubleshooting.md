---
title: Troubleshooting & Referensi
description: Pemeriksaan bersama, catatan izin, dan referensi operasional untuk administrator.
---

# Troubleshooting & Referensi

Gunakan halaman ini untuk pemeriksaan umum lintas tab administrator.

## Mulai dari pemeriksaan berikut

1. Pastikan Anda login dengan akun Google yang benar.
2. Periksa apakah portal berada dalam mode demo/lokal atau terhubung ke backend yang dikonfigurasi.
3. Periksa indikator sinkronisasi/koneksi sebelum mengulangi tindakan tulis.
4. Hapus filter pencarian dan tanggal jika data yang diharapkan tidak ditemukan.
5. Periksa permission terkait jika tab, tombol, atau ekspor tidak tersedia.
6. Buka kembali data atau bagian konfigurasi setelah menyimpan untuk memverifikasi hasil.

## Gejala umum

| Gejala | Pemeriksaan |
|---|---|
| Tidak dapat login | Pastikan akun Google sudah diprovisikan, aktif, dan diizinkan masuk portal admin. |
| Tab admin tidak terlihat | Periksa permission yang ditetapkan pada akun. Tab difilter berdasarkan izin. |
| Penyimpanan offline/error | Periksa koneksi dan status sinkronisasi. Buka kembali bagian tersebut sebelum mencoba lagi agar tidak membuat perubahan ganda. |
| Reservasi tidak terlihat | Hapus filter, perluas rentang tanggal, lalu segarkan daftar. |
| Tanggal/jam tampak salah | Periksa zona waktu, format tampilan, jam operasional, dan aturan khusus tanggal. |
| Tanggal kalender tidak tersedia | Periksa hari operasional, istirahat, tanggal blokir, aturan berulang, acara khusus, dan kapasitas. |
| Email tidak diterima | Periksa pengaturan notifikasi, penerima, variabel template, dan integrasi email downstream. |
| Ekspor audit tidak tersedia | Periksa izin `audit.export`. |

## Referensi permission

Berikut nama permission utama yang dirujuk oleh antarmuka admin dan panduan:

| Permission | Tujuan |
|---|---|
| `bookings.view` | Melihat reservasi |
| `bookings.create` | Membuat reservasi manual |
| `bookings.export` | Mengekspor reservasi |
| `calendar.view` | Melihat kalender |
| `calendar.manage` | Mengelola tindakan kalender |
| `config.edit` | Menyimpan perubahan konfigurasi |
| `emails.send_test` | Mengirim email uji |
| `audit.view` | Melihat log aktivitas |
| `audit.export` | Mengekspor catatan audit |
| `users.*` | Operasi akun pengguna sesuai permission yang ditetapkan |
| `roles.*` | Operasi role dan permission sesuai permission yang ditetapkan |
| `system.manage_sessions` | Mengelola sesi administrator |

Akses efektif ditentukan oleh permission yang ditetapkan, bukan hanya label role.

## Peringatan operasional

- Periksa reservasi yang sudah ada sebelum mengubah ketersediaan atau memblokir tanggal.
- Jangan menganggap perubahan konfigurasi otomatis mengubah booking yang sudah ada.
- Verifikasi alur booking publik setelah mengubah ketersediaan, kuota, atau kebijakan reservasi.
- Perlakukan ekspor audit, detail pengunjung, dan konfigurasi integrasi sebagai informasi operasional sensitif.
- Jangan mengungkap secret webhook, kredensial API, atau nilai rahasia lainnya.

## Panduan terkait

Kembali ke [ringkasan Administrator](./) dan buka panduan tab sesuai alur kerja yang sedang dilakukan.
