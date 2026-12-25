# Pengujian dan Validasi

Panduan ini menjelaskan pemeriksaan yang tersedia, cakupannya, dan cara menjalankannya sebelum membuka pull request. Jalankan pengujian hanya terhadap resource lokal atau khusus pengujian. Jangan menggunakan mutasi booking aktif sebagai test case.

<details>
<summary>Daftar Isi</summary>

- [1. Urutan validasi cepat](#1-urutan-validasi-cepat)
- [2. Perintah yang tersedia](#2-perintah-yang-tersedia)
- [3. Browser end-to-end test](#3-browser-end-to-end-test)
- [4. Pemeriksaan yang dilakukan CI](#4-pemeriksaan-yang-dilakukan-ci)
- [5. Pemeriksaan yang disarankan berdasarkan jenis perubahan](#5-pemeriksaan-yang-disarankan-berdasarkan-jenis-perubahan)
- [6. Memahami kegagalan](#6-memahami-kegagalan)

</details>

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Urutan validasi cepat](#1-urutan-validasi-cepat)
- [2. Perintah yang tersedia](#2-perintah-yang-tersedia)
- [3. Browser end-to-end test](#3-browser-end-to-end-test)
- [4. Pemeriksaan yang dilakukan CI](#4-pemeriksaan-yang-dilakukan-ci)
- [5. Pemeriksaan yang disarankan berdasarkan jenis perubahan](#5-pemeriksaan-yang-disarankan-berdasarkan-jenis-perubahan)
- [6. Memahami kegagalan](#6-memahami-kegagalan)

</details>

## 1. Urutan validasi cepat

[↑ Kembali ke Daftar Isi](#daftar-isi)

Untuk perubahan dokumentasi:

~~~bash
npm ci
npm run docs:check:i18n
npm run docs:build
~~~

Untuk perubahan aplikasi atau Worker, mulai dari pemeriksaan terfokus yang relevan, lalu jalankan urutan yang setara dengan CI di bawah.

## 2. Perintah yang tersedia

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Perintah | Pemeriksaan |
|---|---|
| `npm run lint` | Type-check TypeScript tanpa emit. |
| `npm run test:unit` | Test domain, validasi, persistence, dan utility yang terfokus. |
| `npm run test:integration` | Integration test Express/API, autentikasi, RBAC, dan public agent API. |
| `npm run test:component` | Test komponen React. |
| `npm run test:worker` | Test Worker REST gateway, MCP, dan concurrency. |
| `npm run test:e2e` | Browser end-to-end test menggunakan Playwright. |
| `npm test` | Seluruh Node test suite pada `tests/*.test.ts` dan `tests/*.test.tsx`. |
| `npm run docs:check:i18n` | Pemeriksaan rekursif bahwa setiap halaman Markdown Inggris memiliki counterpart Bahasa Indonesia. |
| `npm run docs:build` | Build situs dokumentasi VitePress. |
| `npm run build` | Build lengkap: generate Apps Script, docs, frontend, export Markdown, dan kompresi. |

## 3. Browser end-to-end test

[↑ Kembali ke Daftar Isi](#daftar-isi)

Konfigurasi Playwright menggunakan server lokal mirip production pada port 4173 secara default. Konfigurasi membangun frontend dan menjalankan Express lokal selama test.

~~~bash
npx playwright install chromium
npm run test:e2e
~~~

Pada macOS, konfigurasi repository memilih channel Chrome yang terpasang. Pada Linux dan CI, Playwright Chromium digunakan.

Untuk mengarahkan Playwright ke environment test yang sudah berjalan, atur `E2E_BASE_URL`. Jika variable ini diatur, Playwright tidak menjalankan web server sendiri. Gunakan hanya deployment pengujian yang terisolasi, jangan situs booking produksi.

Sebelum menjalankan browser test, ikuti langkah keamanan lokal di [Panduan Cepat Developer](./DEVELOPMENT.md): kosongkan `VITE_WEBHOOK_URL`, hapus pengaturan koneksi `rans-config` yang lama, dan pastikan mode API lokal sebelum test apa pun yang menulis data.

## 4. Pemeriksaan yang dilakukan CI

[↑ Kembali ke Daftar Isi](#daftar-isi)

Workflow validasi repository saat ini:

1. Menginstal dependency dengan `npm ci` pada Node.js 22.
2. Memeriksa bahwa setiap halaman Markdown Inggris memiliki counterpart Bahasa Indonesia, termasuk referensi integrasi dan environment bertingkat.
3. Menginstal Playwright Chromium.
4. Generate ulang output Apps Script dari source canonical dan memastikan `Code.gs` yang di-commit sudah sesuai.
5. Memeriksa sintaks Apps Script hasil generate dan melakukan type-check TypeScript.
6. Menjalankan unit, integration, dan component test.
7. Menginstal dependency Worker, melakukan type-check Worker, memvalidasi bundle Wrangler melalui dry run, dan menjalankan Worker test.
8. Build dokumentasi dan frontend, membuat export Markdown, serta mengompresi asset build.
9. Menjalankan Playwright end-to-end test.

Workflow validasi tidak mem-publish Apps Script atau men-deploy Worker. Pull-request preview Cloudflare Pages adalah build preview terpisah dan tidak boleh dianggap sebagai deployment produksi.

## 5. Pemeriksaan yang disarankan berdasarkan jenis perubahan

[↑ Kembali ke Daftar Isi](#daftar-isi)

| Perubahan | Pemeriksaan terfokus minimum | Pemeriksaan lebih luas |
|---|---|---|
| Teks atau navigasi dokumentasi | `npm run docs:check:i18n`, `npm run docs:build` | Full validation workflow |
| UI React atau perilaku booking | Unit/component test terkait, `npm run lint` | `npm test`, `npm run test:e2e`, `npm run build` |
| Express/API atau source Apps Script | Integration test terkait, `npm run lint`, `npm run build:gas` | Full validation workflow |
| Worker REST/MCP | Worker typecheck dan `npm run test:worker` | Full validation workflow |
| Environment atau konfigurasi deployment | Tinjau kepemilikan variable/secret dan lakukan validasi read-only | Wrangler dry run dan preview terkait |

## 6. Memahami kegagalan

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **Type error:** perbaiki tipe source, jangan menekan error secara luas.
- **Unit atau integration test gagal:** periksa test dan kontrak domain yang terdampak sebelum mengubah hasil yang diharapkan.
- **Output Apps Script stale:** jalankan `npm run build:gas` tanpa override spreadsheet atau email khusus organisasi, lalu commit output canonical hasil generate jika perubahan source memang memerlukannya.
- **Worker dry-run gagal:** periksa package Worker, binding, dan konfigurasi Wrangler. Dry run bukan deployment.
- **Dokumentasi gagal build:** periksa sintaks Markdown, route VitePress, link, frontmatter, dan custom component.
- **Playwright gagal:** periksa trace/log dan pastikan test memakai data terisolasi serta server lokal yang benar.

Jangan menyatakan pull request tervalidasi hanya karena preview Pages berhasil. Pastikan workflow validasi repository dan test yang relevan sudah selesai dengan sukses.

