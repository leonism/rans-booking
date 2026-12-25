---
title: Akses & Peran
description: Mengelola akun administrator, peran, hak akses, dan sesi login.
---

# Akses & Peran

Menu **Akses & Peran** digunakan untuk mengelola akun administrator dan menentukan tindakan apa saja yang boleh dilakukan setiap peran. Hak akses tetap diperiksa oleh server, bukan hanya oleh tampilan aplikasi.

Ada dua bagian di dalam menu ini. Bagian pertama mengelola akun administrator, sedangkan bagian kedua mengelola peran dan hak akses. Bagian yang terlihat bisa berbeda sesuai hak akses akun Anda. Jika hanya satu bagian yang boleh dibuka, pilihan sub-menu mungkin tidak ditampilkan.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Mengelola akun administrator](#mengelola-akun-administrator)
- [Mengatur peran dan hak akses](#mengatur-peran-dan-hak-akses)
- [Menjaga keamanan akses](#menjaga-keamanan-akses)

</details>

## Mengelola akun administrator

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Di komputer, daftar akun ditampilkan sebagai tabel. Di ponsel, daftar akan menyesuaikan menjadi kartu.

Bergantung pada hak akses, Anda dapat menambahkan administrator baru dengan mengisi email Google, nama tampilan, username, dan peran awal. Anda juga dapat memeriksa identitas, peran, status akun, serta waktu login Google terakhir. Tindakan lain yang mungkin tersedia adalah mengubah detail akun atau perannya, menonaktifkan akun, mencabut sesi login, dan menghapus akun.

Sebelum menambahkan akun, pastikan alamat email Google sudah benar. Berikan peran dengan hak akses secukupnya sesuai tanggung jawab orang tersebut. Sebelum menonaktifkan, mencabut sesi, atau menghapus akun, periksa kembali identitas akun yang dipilih. Tindakan yang berdampak besar akan meminta konfirmasi.

## Mengatur peran dan hak akses

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Daftar peran menampilkan nama peran beserta jumlah hak akses yang dimilikinya. Pilih salah satu peran untuk melihat atau mengubah nama, keterangan, dan daftar hak akses yang dikelompokkan berdasarkan fungsi.

Jika diizinkan, Anda dapat membuat peran baru, mengubah detailnya, memilih hak akses, menyimpan perubahan, atau menghapus peran.

Peran bawaan **Super Admin** dilindungi sehingga tidak bisa diubah atau dihapus melalui pengelolaan biasa. Peran yang masih digunakan oleh akun administrator lain juga bisa ditolak saat akan dihapus. Akun yang hanya memiliki hak untuk melihat tetap dapat memeriksa informasi tanpa mengubahnya.

## Menjaga keamanan akses

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Hak akses untuk akun dan peran diatur secara terpisah. Contohnya, users.view/create/edit/suspend/delete/assign_roles mengatur tindakan terhadap akun administrator, sedangkan roles.view/create/edit/delete/assign_permissions mengatur pengelolaan peran. Pengelolaan sesi menggunakan system.manage_sessions.

Jangan menggunakan satu akun bersama-sama. Berikan hak akses secukupnya, periksa kembali akun sebelum melakukan perubahan, dan pastikan dampak perubahan peran terhadap menu maupun tindakan yang tersedia. Jika akses seseorang harus dihentikan, cabut sesi login sesuai prosedur.

Pengelolaan akun dan peran tidak tersedia dalam mode demo lokal. Untuk mengelola akun sungguhan, gunakan Google Sign-In dan backend yang sudah dikonfigurasi.

Lihat juga [Troubleshooting](../TROUBLESHOOTING) dan [Autentikasi & Hak Akses](../AUTHENTICATION).


