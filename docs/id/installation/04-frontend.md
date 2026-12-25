# Fase 4: Deploy Frontend

Sekarang terbitkan website. Inilah alamat yang akan dibuka pengunjung untuk membuat booking dan administrator untuk login.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Apa itu Cloudflare Pages dan alamat gateway?](#apa-itu-cloudflare-pages-dan-alamat-gateway)
- [Sebelum mulai](#sebelum-mulai)
- [Deploy frontend dan Pages Functions](#deploy-frontend-dan-pages-functions)
  - [Buat project Pages](#buat-project-pages)
  - [Atur alamat gateway Pages](#atur-alamat-gateway-pages)
  - [Pastikan frontend berjalan](#pastikan-frontend-berjalan)
- [Periksa hasil Fase 4](#periksa-hasil-fase-4)
- [Langkah berikutnya](#langkah-berikutnya)

</details>

## Apa itu Cloudflare Pages dan alamat gateway?

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



**Cloudflare Pages** adalah layanan untuk menayangkan website yang dibuka orang melalui browser. **Worker** dari Fase 3 menangani request yang dikirim website ke sistem booking.

Pengaturan `RANS_BOOKING_GATEWAY_ORIGIN` memberi tahu Pages alamat Worker yang harus dihubungi. Nilai ini adalah alamat, bukan password. Salin alamat Worker dari Fase 3 dan masukkan ke pengaturan ini.

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Selesaikan Fase 3. Siapkan alamat Worker dan Google Sign-In Client ID. Keduanya merupakan informasi koneksi, bukan password. Jangan pernah memasukkan dua password rahasia backend ke pengaturan build website.

## Deploy frontend dan Pages Functions

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



### Buat project Pages

1. Di Cloudflare Dashboard, buka **Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Pilih repository dan production branch.
3. Atur build command `npm run build` dan output directory `dist`.
4. Tambahkan build variables:
   - `VITE_GOOGLE_CLIENT_ID`: masukkan Google Sign-In Client ID yang disimpan pada Fase 2. Nilai ini memberi tahu Google website mana yang meminta proses login.
   - `VITE_WEBHOOK_URL`: opsional. Ini adalah alamat koneksi Apps Script yang berakhiran `/exec`, bukan password. Jika belum yakin, biarkan kosong. Website akan menggunakan koneksi Worker yang diatur di bawah.
   - Variable analytics opsional dapat dibiarkan kosong untuk instalasi pertama.
5. Deploy Pages. Direktori `functions/` menyediakan Pages Functions untuk `/api/*` dan `/mcp`.

`VITE_WEBHOOK_URL` adalah alamat koneksi opsional, bukan webhook secret rahasia. Jangan pernah memasukkan secret privat ke pengaturan yang diawali `VITE_`.

### Atur alamat gateway Pages

Di Cloudflare Dashboard, buka Pages project -> **Settings -> Variables and Secrets**. Tambahkan production runtime variable:

~~~text
RANS_BOOKING_GATEWAY_ORIGIN=https://<your-worker-host>
~~~

Salin alamat Worker dari Fase 3 dan gunakan alamat utamanya saja, misalnya `https://worker-anda.akun-anda.workers.dev`. Jangan tambahkan `/api`, `/mcp`, atau path lain. Pengaturan ini memberi tahu layanan website ke mana request booking harus dikirim.

Pages Functions mem-proxy API browser same-origin ke Worker. Proxy Pages `/mcp` meneruskan request MCP ke Worker melalui `functions/mcp.ts`. AI client dapat langsung terhubung ke endpoint Worker.

### Pastikan frontend berjalan

- Buka URL Pages dan pastikan wizard booking publik tampil.
- Buka `/api/health` pada origin Pages. Respons harus berasal dari Worker gateway.
- Buka `/api/config` dan `/api/public/bookings`. Pastikan JSON valid dan feed publik tidak berisi PII pengunjung.
- Buka `/buna/` dan pastikan Google Sign-In tampil.

## Periksa hasil Fase 4

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Buka alamat Cloudflare Pages melalui browser. Halaman booking publik seharusnya sudah tampil. Alamat `/api/health` harus memberikan respons berhasil, dan `/buna/` harus menampilkan pilihan Google Sign-In. Website sudah terbit, tetapi selesaikan Fase 5 sebelum mengundang pengunjung menggunakannya.

## Langkah berikutnya

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Lanjutkan ke [Fase 5: Inisialisasi Sistem](/id/installation/05-initialize).


