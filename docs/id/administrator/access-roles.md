---
title: Akses & Peran
description: Kelola akun administrator, penetapan role, permission, dan sesi.
---

# Akses & Peran

Tab Akses (`access`) mengelola siapa yang dapat masuk ke portal administrasi dan tindakan apa yang boleh dilakukan.

## Model akses

RAnS Booking menggunakan akses berbasis permission. Antarmuka dapat menyembunyikan tab dan kontrol yang tidak tersedia untuk akun Anda, dan backend secara terpisah menegakkan izin saat permintaan dilakukan.

Aplikasi memiliki role standar seperti Super Admin, Administrator, Booking Manager, dan Viewer. Permission yang ditetapkan pada role menentukan akses efektifnya.

## Mengelola akun administrator

Bergantung pada izin Anda, bagian pengelolaan akun dapat menyediakan fungsi untuk:

- Meninjau akun administrator.
- Menambahkan atau memprovisikan administrator.
- Mengedit detail akun atau penetapan role.
- Mengaktifkan atau menangguhkan akun.
- Meninjau status akun.

Sebelum mengubah akun, pastikan identitas dan role yang dimaksud. Berikan akses minimum yang diperlukan untuk tanggung jawab orang tersebut.

## Mengelola role dan permission

1. Buka **Akses**.
2. Tinjau role dan penetapan permission yang tersedia.
3. Pilih role yang perlu diubah.
4. Pastikan modul dan tindakan yang boleh diakses role tersebut.
5. Simpan perubahan dan verifikasi akses menggunakan akun yang dimaksud.

Perubahan role dan permission memerlukan izin `roles.*` yang relevan. Operasi akun pengguna memerlukan izin `users.*`. Jangan menyimpulkan akses hanya dari nama role.

## Sesi

Kontrol pengelolaan sesi dibatasi untuk administrator berwenang dan menggunakan izin `system.manage_sessions`. Gunakan pencabutan sesi ketika akses harus dihentikan, misalnya setelah akun ditangguhkan atau perangkat tidak lagi dipercaya.

## Administrasi yang aman

- Jangan berbagi akun Google atau login administrator.
- Hindari memberikan akses Super Admin untuk pekerjaan operasional rutin.
- Periksa permission role sebelum menetapkannya kepada staf baru.
- Periksa kembali akses setelah mengubah role atau status akun.
- Simpan alasan perubahan akses yang signifikan.

## Masalah umum

Jika administrator tidak dapat login, pastikan akun Google sudah diprovisikan dan aktif. Jika tab atau tombol tidak terlihat, periksa permission dan konfigurasi role akun tersebut.
