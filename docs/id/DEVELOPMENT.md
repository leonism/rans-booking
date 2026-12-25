# Panduan Cepat Developer

Panduan ini membantu kontributor menjalankan RAnS Booking secara lokal, memahami mode pengembangan yang aman, dan menemukan referensi proyek yang tepat. Panduan ini tidak memberi izin atau mewajibkan perubahan pada environment RAnS yang aktif.

<details>
<summary>Daftar Isi</summary>

- [1. Prasyarat](#1-prasyarat)
- [2. Clone dan instalasi](#2-clone-dan-instalasi)
- [3. Amankan akses data lokal sebelum menjalankan aplikasi](#3-amankan-akses-data-lokal-sebelum-menjalankan-aplikasi)
- [4. Jalankan aplikasi](#4-jalankan-aplikasi)
- [5. Kerjakan situs dokumentasi](#5-kerjakan-situs-dokumentasi)
- [6. Perintah proyek yang berguna](#6-perintah-proyek-yang-berguna)
- [7. Mengenal struktur repository](#7-mengenal-struktur-repository)
- [8. Alur kontribusi yang aman](#8-alur-kontribusi-yang-aman)

</details>

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Prasyarat](#1-prasyarat)
- [2. Clone dan instalasi](#2-clone-dan-instalasi)
- [3. Amankan akses data lokal sebelum menjalankan aplikasi](#3-amankan-akses-data-lokal-sebelum-menjalankan-aplikasi)
- [4. Jalankan aplikasi](#4-jalankan-aplikasi)
- [5. Kerjakan situs dokumentasi](#5-kerjakan-situs-dokumentasi)
- [6. Perintah proyek yang berguna](#6-perintah-proyek-yang-berguna)
- [7. Mengenal struktur repository](#7-mengenal-struktur-repository)
- [8. Alur kontribusi yang aman](#8-alur-kontribusi-yang-aman)

</details>

## 1. Prasyarat

[↑ Kembali ke Daftar Isi](#daftar-isi)

- Node.js 22 atau lebih baru dan npm.
- Akses Git ke repository.
- Terminal dan code editor.
- Opsional: OAuth client Google khusus pengujian jika perlu menguji login administrator.

Gunakan environment lokal khusus. Jangan menyalin kredensial produksi, URL Apps Script, Worker secret, atau ID spreadsheet ke file `.env` lokal.

## 2. Clone dan instalasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

~~~bash
git clone https://github.com/leonism/rans-booking.git
cd rans-booking
git switch dev
npm ci
cp .env.example .env
~~~

Gunakan `npm ci` agar dependency mengikuti lockfile yang tersimpan di repository.

## 3. Amankan akses data lokal sebelum menjalankan aplikasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

Development server dapat menggunakan webhook yang dikonfigurasi. Browser lokal juga dapat menyimpan pengaturan koneksi sebelumnya. Jangan berasumsi bahwa `npm run dev` otomatis membuat sandbox terisolasi.

1. Buka `.env` dan atur `VITE_WEBHOOK_URL=""`.
2. Jangan masukkan URL Apps Script `/exec` produksi atau origin gateway produksi.
3. Biarkan `RANS_DEV_AUTH="false"` kecuali pengujian tertentu yang sudah ditinjau membutuhkan legacy local auth bridge.
4. Gunakan profil browser baru untuk pekerjaan lokal, atau hapus entri `rans-config` lama dari browser storage untuk origin lokal tersebut.
5. Jalankan server dan periksa `http://localhost:3000/api/health`. Untuk jalur Express lokal yang terisolasi, respons yang diharapkan adalah `mode: "api"`. Jika menunjukkan `mode: "webhook"`, hentikan sebelum membuat atau mengubah booking, lalu perbaiki konfigurasi koneksi.

Penyimpanan Express lokal menggunakan memori. Data tidak durable dan akan hilang saat proses restart. Jangan menganggapnya sebagai database produksi.

## 4. Jalankan aplikasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

~~~bash
npm run dev
~~~

- Halaman booking publik: `http://localhost:3000/`
- Portal administrator: `http://localhost:3000/buna/`

Portal administrator membutuhkan Google Sign-In dan akun yang sudah diprovision. Gunakan OAuth client dan akun uji khusus jika perlu menguji alur tersebut. Jangan mengaktifkan legacy key authentication sebagai jalan pintas untuk development rutin.

## 5. Kerjakan situs dokumentasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

Di terminal kedua:

~~~bash
npm run docs:dev
~~~

VitePress menjalankan dokumentasi secara lokal. Perintah ini terlebih dahulu menyinkronkan asset dokumentasi yang digunakan situs.

## 6. Perintah proyek yang berguna

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Tujuan | Perintah |
|---|---|
| Type-check TypeScript | `npm run lint` |
| Menjalankan seluruh Node test suite | `npm test` |
| Menjalankan unit test terfokus | `npm run test:unit` |
| Menjalankan server/API integration test | `npm run test:integration` |
| Menjalankan Worker test | `npm run test:worker` |
| Menjalankan component test | `npm run test:component` |
| Menjalankan browser end-to-end test | `npm run test:e2e` |
| Build situs dokumentasi | `npm run docs:build` |
| Memeriksa counterpart dokumentasi Inggris/Indonesia secara rekursif | `npm run docs:check:i18n` |
| Build seluruh aplikasi | `npm run build` |

Untuk cakupan dan prasyarat pengujian, lihat [Testing](./TESTING.md). Untuk kepemilikan environment variable, lihat [Environment Variables](./ENVIRONMENT_VARIABLES.md).

## 7. Mengenal struktur repository

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Area | Fungsi |
|---|---|
| `src/` | Aplikasi React, komponen UI, logika domain booking, dan state client |
| `server.ts`, `server/` | Express server lokal dan implementasi API |
| `src/utils/gas/` | Modul source canonical Apps Script |
| `workers/booking-mcp/` | Cloudflare Worker REST gateway dan layanan MCP remote |
| `functions/` | Route proxy Cloudflare Pages Functions |
| `docs/` | Dokumentasi VitePress, termasuk referensi integrasi dan operasional |
| `tests/` | Node, integration, component, dan browser test |

Baca [Arsitektur Aplikasi](./ARCHITECTURE.md) untuk batas modul dan [Arsitektur Integrasi](./integrations/INTEGRATION_ARCHITECTURE.md) untuk topologi layanan yang di-deploy.

## 8. Alur kontribusi yang aman

[↑ Kembali ke Daftar Isi](#daftar-isi)

- Kerjakan fitur atau dokumentasi pada branch yang terfokus.
- Baca `AGENTS.md` dan panduan arsitektur/desain terkait sebelum mengubah perilaku atau UI.
- Jalankan test paling relevan terlebih dahulu, lalu pemeriksaan lebih luas sesuai perubahan.
- Jangan commit `.env`, secret, data pribadi, export produksi, atau kredensial khusus organisasi hasil generate.
- Jangan gunakan mutasi booking live sebagai pengujian. Gunakan resource uji terisolasi untuk integration test yang menulis data.
- Jangan deploy, mengubah DNS, merotasi secret, atau mem-publish Apps Script dari tugas development lokal kecuali tugas tersebut secara eksplisit mengizinkannya.

