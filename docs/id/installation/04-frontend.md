# Fase 4: Deploy Frontend

Publikasikan website booking pengunjung dan halaman masuk administrator melalui Cloudflare Pages.

## Sebelum mulai

Selesaikan Fase 3. Siapkan origin Worker yang sudah di-deploy dan Google OAuth Web Client ID. Jangan memasukkan Worker secret ke build variable frontend.

## 8. Deploy frontend dan Pages Functions

### 8.1 Buat project Pages

1. Di Cloudflare Dashboard, buka **Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Pilih repository dan production branch.
3. Atur build command `npm run build` dan output directory `dist`.
4. Tambahkan build variables:
   - `VITE_GOOGLE_CLIENT_ID`: Client ID dari bagian 6.
   - `VITE_WEBHOOK_URL`: URL Apps Script `/exec` jika ingin mengisi konfigurasi koneksi frontend.
   - Variable analytics opsional.
5. Deploy Pages. Direktori `functions/` menyediakan Pages Functions untuk `/api/*` dan `/mcp`.

`VITE_WEBHOOK_URL` bukan Worker webhook secret.

### 8.2 Atur alamat gateway Pages

Di Cloudflare Dashboard, buka Pages project -> **Settings -> Variables and Secrets**. Tambahkan production runtime variable:

~~~text
RANS_BOOKING_GATEWAY_ORIGIN=https://<your-worker-host>
~~~

Gunakan hanya origin Worker, tanpa `/api`, `/mcp`, atau trailing path. Ini variable runtime Pages, bukan build variable `VITE_*`.

Pages Functions mem-proxy API browser same-origin ke Worker. Proxy Pages `/mcp` meneruskan request MCP ke Worker melalui `functions/mcp.ts`. AI client dapat langsung terhubung ke endpoint Worker.

### 8.3 Pastikan frontend berjalan

- Buka URL Pages dan pastikan wizard booking publik tampil.
- Buka `/api/health` pada origin Pages. Respons harus berasal dari Worker gateway.
- Buka `/api/config` dan `/api/public/bookings`. Pastikan JSON valid dan feed publik tidak berisi PII pengunjung.
- Buka `/buna/` dan pastikan Google Sign-In tampil.

## Selesai jika

Semua langkah pada fase ini sudah selesai dan hasilnya sudah diverifikasi.

## Langkah berikutnya

Lanjutkan ke [Fase 5: Inisialisasi Sistem](/id/installation/05-initialize).
