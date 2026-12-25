# RANS_BOOKING_GATEWAY_ORIGIN

## English

**Purpose:** Runtime origin used by Cloudflare Pages Functions to proxy browser /api/* requests to the Booking Worker. Enter only scheme and host, without /api or /mcp.

**Get it:** Copy the deployed Worker URL from Wrangler output or Cloudflare Dashboard → Workers & Pages → your Worker. Example: https://<worker-name>.<account-subdomain>.workers.dev.

**Configure Pages:** Cloudflare Dashboard → Workers & Pages → Pages → select the Pages project → Settings → Variables and Secrets. Add production runtime variable RANS_BOOKING_GATEWAY_ORIGIN with the Worker origin. Redeploy Pages if required.

**Important:** This is a Pages runtime variable, not a Vite build variable. Do not prefix it with VITE_. It is not the Apps Script /exec URL; that belongs in Worker variable RANS_BOOKING_WEBHOOK_URL. A BOOKING_MCP service binding is an alternative only if deliberately configured.

**Verify:** Open https://<pages-host>/api/health. If the gateway is not configured, check the variable name, production scope, Worker origin, and deployment. Never point it back to the Pages hostname because that creates a proxy loop.

## Bahasa Indonesia

**Fungsi:** Origin runtime yang digunakan Pages Functions untuk meneruskan request browser /api/* ke Booking Worker. Isi hanya scheme dan host, tanpa /api atau /mcp.

**Cara memperoleh:** Salin URL Worker dari output Wrangler atau Cloudflare Dashboard → Workers & Pages → Worker Anda. Contoh: https://<worker-name>.<account-subdomain>.workers.dev.

**Konfigurasi Pages:** Cloudflare Dashboard → Workers & Pages → Pages → pilih project → Settings → Variables and Secrets. Tambahkan production runtime variable RANS_BOOKING_GATEWAY_ORIGIN dengan origin Worker. Redeploy Pages jika diperlukan.

**Penting:** Ini variable runtime Pages, bukan variable build Vite. Jangan beri prefix VITE_. Ini bukan URL Apps Script /exec; URL tersebut ada pada variable Worker RANS_BOOKING_WEBHOOK_URL. Service binding BOOKING_MCP hanya alternatif jika sengaja dikonfigurasi.

**Verifikasi:** Buka https://<pages-host>/api/health. Jika gateway belum dikonfigurasi, periksa nama variable, scope production, origin Worker, dan deployment. Jangan arahkan kembali ke hostname Pages karena akan membuat proxy loop.
