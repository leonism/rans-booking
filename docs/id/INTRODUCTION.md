# Mengenal RAnS Booking

RAnS Booking adalah sistem reservasi kunjungan dan operasional yang digunakan oleh Rumah Anak Surga Semarang. Sistem ini membantu pengunjung mengajukan kunjungan dengan jelas serta membantu tim RAnS meninjau reservasi dan mengoordinasikan jadwal.

Sistem ini berpegang pada prinsip sederhana: kunjungan perlu mudah diatur sekaligus tetap menghormati rutinitas pengasuhan anak, kapasitas yang tersedia, dan kebutuhan operasional tim.

<details>
<summary>Daftar Isi</summary>

- [Siapa yang menggunakan sistem ini?](#siapa-yang-menggunakan-sistem-ini)
- [Bagaimana proses booking pengunjung?](#bagaimana-proses-booking-pengunjung)
- [Apa langkah selanjutnya?](#apa-langkah-selanjutnya)
- [Catatan akses dan privasi](#catatan-akses-dan-privasi)

</details>

## Table of Contents

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Siapa yang menggunakan sistem ini?](#siapa-yang-menggunakan-sistem-ini)
- [Bagaimana proses booking pengunjung?](#bagaimana-proses-booking-pengunjung)
- [Apa langkah selanjutnya?](#apa-langkah-selanjutnya)
- [Catatan akses dan privasi](#catatan-akses-dan-privasi)

</details>

## Siapa yang menggunakan sistem ini?

[↑ Kembali ke Daftar Isi](#table-of-contents)

- **Pengunjung dan keluarga** menggunakan halaman booking publik untuk mengajukan kunjungan, memeriksa informasi yang ditampilkan RAnS, dan menyimpan nomor referensi booking.
- **Pengurus dan administrator RAnS** menggunakan portal administrasi untuk meninjau permintaan, mengelola jadwal, dan menjalankan tugas operasional sesuai izin akun.
- **Developer dan mitra integrasi** menggunakan dokumentasi teknis untuk memahami aplikasi, menghubungkan layanan yang didukung, dan memelihara sistem.

## Bagaimana proses booking pengunjung?

[↑ Kembali ke Daftar Isi](#table-of-contents)

Formulir booking publik memandu pengunjung melalui empat langkah:

1. **Informasi pribadi**: masukkan informasi kontak dan data pengunjung yang diminta formulir.
2. **Jadwal dan slot waktu**: pilih tanggal dan waktu yang tersedia.
3. **Rencana kunjungan**: masukkan jumlah pengunjung dan tujuan kunjungan, beserta detail opsional yang ditampilkan.
4. **Konfirmasi**: periksa kembali informasi dan kirim permintaan.

Setelah pengiriman berhasil, simpan **ID Booking** dan **Kode Konfirmasi**. Keduanya merupakan informasi referensi untuk mencari atau mengelola booking jika layanan mandiri publik tersedia.

Permintaan yang sudah dikirim belum tentu langsung disetujui. Statusnya bergantung pada kebijakan persetujuan yang dikonfigurasi oleh RAnS. Periksa hasil yang ditampilkan aplikasi dan komunikasi tindak lanjut jika ada.

## Apa langkah selanjutnya?

[↑ Kembali ke Daftar Isi](#table-of-contents)

- [Buat atau kelola kunjungan](./USERGUIDE.md) jika Anda pengunjung.
- [Gunakan portal administrasi](./ADMIN-GUIDE.md) jika Anda pengurus yang memiliki akses.
- [Instalasi dan serah terima sistem](./INSTALLATION.md) jika Anda bertanggung jawab atas deployment.
- [Pahami aplikasi](./ARCHITECTURE.md) jika Anda developer.
- [Hubungkan layanan eksternal](./integrations/INTEGRATION_ARCHITECTURE.md) jika Anda mitra integrasi.

## Catatan akses dan privasi

[↑ Kembali ke Daftar Isi](#table-of-contents)

Pengalaman booking publik dan portal administrasi memiliki batas akses yang berbeda. Pengunjung perlu menjaga kerahasiaan ID Booking dan Kode Konfirmasi. Tindakan administratif hanya tersedia melalui portal yang berwenang dan diatur berdasarkan izin akun.

Untuk petunjuk terperinci, gunakan panduan sesuai peran Anda. Jika deployment aktif berperilaku berbeda dari dokumentasi ini, verifikasi versi dan konfigurasinya sebelum melakukan tindakan operasional.

