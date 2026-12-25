---
title: Pengaturan Sistem & Integrasi
description: Kelola detail organisasi, informasi publik, format tampilan, dan integrasi data.
---

# Pengaturan Sistem & Integrasi

Tab Pengaturan (`settings`) mengelompokkan pengaturan organisasi dan konfigurasi integrasi eksternal.

## Area konfigurasi

Model konfigurasi saat ini mencakup:

- **Konten publik:** banner, pesan sukses, tautan, dan informasi publik.
- **WhatsApp:** template pesan WhatsApp publik.
- **Tautan dan kontak publik:** peta, donasi, jam respons, dan URL booking publik.
- **Profil dan kontak organisasi:** detail organisasi dan kontak pengurus.
- **Keamanan dan tampilan:** sesi admin, consent, dan retensi log audit.
- **Format tampilan:** format tanggal, jam, dan zona waktu.
- **Google Sheets & Script:** spreadsheet, webhook Apps Script, dan koneksi integrasi data.

## Memperbarui informasi publik

1. Buka **Pengaturan** dan pilih bagian konten publik atau kontak yang relevan.
2. Tinjau nama organisasi, detail kontak, tautan publik, dan isi pesan.
3. Ubah hanya field yang perlu diperbarui.
4. Periksa URL dan informasi kontak dengan teliti.
5. Simpan dan verifikasi hasilnya pada situs pengunjung.

## Tanggal, jam, dan zona waktu

Tinjau pengaturan format tampilan jika tanggal atau jam terlihat berbeda antara portal admin, alur pengunjung, dan kalender terhubung. Pastikan zona waktu yang dikonfigurasi sebelum mendiagnosis masalah jadwal.

## Google Sheets dan Apps Script

Bagian Sheets/Script berisi konfigurasi integrasi spreadsheet dan webhook Apps Script. Perlakukan nilai ini sebagai pengaturan infrastruktur.

- Jangan menempelkan secret ke dokumentasi, screenshot, chat, atau tiket dukungan.
- Jangan mengubah endpoint webhook atau kredensial tanpa persetujuan pemilik integrasi.
- Setelah perubahan yang disetujui, verifikasi koneksi melalui alur pemeriksaan kesehatan atau sinkronisasi yang didukung.
- Jika sinkronisasi gagal, periksa status integrasi dan log operasional sebelum mengubah data booking.

## Izin dan pengamanan

Perubahan Settings umumnya memerlukan `config.edit`; operasi sesi sensitif memerlukan `system.manage_sessions`. Gate izin yang tepat bergantung pada kontrolnya.

Jangan mengubah endpoint integrasi produksi, kredensial, atau koneksi data sebagai bagian dari pemeliharaan konten atau profil rutin.
