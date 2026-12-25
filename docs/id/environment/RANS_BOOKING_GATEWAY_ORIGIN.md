# RANS_BOOKING_GATEWAY_ORIGIN

**Fungsi:** Origin runtime yang digunakan Pages Functions untuk meneruskan request browser `/api/*` ke Booking Worker. Isi hanya scheme dan host, tanpa `/api` atau `/mcp`.

**Cara memperoleh:** Salin URL Worker dari output Wrangler atau Cloudflare Dashboard → Workers & Pages → Worker Anda. Contoh: `https://WORKER_NAME.ACCOUNT_SUBDOMAIN.workers.dev`.

**Konfigurasi Pages:** Cloudflare Dashboard → Workers & Pages → Pages → pilih project → Settings → Variables and Secrets. Tambahkan production runtime variable `RANS_BOOKING_GATEWAY_ORIGIN` dengan origin Worker. Redeploy Pages jika diperlukan.

**Penting:** Ini variable runtime Pages, bukan variable build Vite. Jangan beri prefix `VITE_`. Ini bukan URL Apps Script `/exec`; URL tersebut ada pada variable Worker `RANS_BOOKING_WEBHOOK_URL`.

**Verifikasi:** Buka `https://PAGES_HOST/api/health`. Jika gateway belum dikonfigurasi, periksa nama variable, scope production, origin Worker, dan deployment. Jangan arahkan kembali ke hostname Pages karena akan membuat proxy loop.
