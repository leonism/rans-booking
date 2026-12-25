---
title: Akses & Peran
description: Kelola akun administrator, role, permission, dan sesi.
---

# Akses & Peran

Tab ini mengelola akun administrator dan permission role. Backend menegakkan permission secara terpisah dari tampilan antarmuka.

Terdapat dua bagian yang terlihat. Bagian pengelolaan akun menggunakan label **Akses & Peran** pada antarmuka Bahasa Indonesia. Bagian kedua berlabel **Peran & Izin**. Bagian dapat disembunyikan jika akun tidak memiliki izin melihatnya; jika hanya satu bagian tersedia, sub-navigasi mungkin tidak ditampilkan.

## Akses & Peran: akun administrator

Akun ditampilkan sebagai tabel desktop atau kartu mobile. Bergantung pada permission, Anda dapat menambahkan administrator dengan email Google, nama lengkap, username, dan role awal; meninjau identitas, role, status, dan login Google terakhir; mengedit detail atau role; menonaktifkan akun; mencabut sesi; atau menghapus akun.

Pastikan email Google benar dan tetapkan role dengan hak minimum. Pastikan identitas target sebelum menonaktifkan, mencabut sesi, atau menghapus. Tindakan destruktif menggunakan dialog konfirmasi.

## Peran & Izin

Daftar role menampilkan jumlah permission tiap role. Pilih role untuk melihat atau mengedit nama, deskripsi, dan kelompok permission. Bergantung pada permission, Anda dapat membuat role, mengedit detail, menetapkan permission, menyimpan, atau menghapus role.

Role bawaan Super Admin dilindungi dari pengeditan/penghapusan biasa. Role juga dapat dilindungi dari penghapusan selama masih ditetapkan kepada pengguna. Pemeriksaan hanya-baca dapat tersedia tanpa izin edit.

## Administrasi aman

Operasi pengguna dan role menggunakan kelompok permission terpisah: `users.view/create/edit/suspend/delete/assign_roles` dan `roles.view/create/edit/delete/assign_permissions`. Pengelolaan sesi menggunakan `system.manage_sessions`. Melihat, membuat, mengedit, menghapus, menetapkan permission, dan mengelola sesi dapat dibatasi secara independen.

Jangan berbagi akun administrator. Berikan akses minimum, verifikasi target, periksa dampak perubahan role pada tab/tindakan yang terlihat, dan cabut sesi jika akses harus dihentikan.

Manajemen akses tidak tersedia dalam mode demo lokal. Gunakan Google Sign-In dan backend yang dikonfigurasi untuk pengelolaan akun sungguhan. Lihat [Troubleshooting](../TROUBLESHOOTING) dan [Autentikasi & Akses](../AUTHENTICATION).
