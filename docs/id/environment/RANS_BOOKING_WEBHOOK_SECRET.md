# RANS_BOOKING_WEBHOOK_SECRET

**Fungsi:** Secret acak berkekuatan tinggi untuk mengautentikasi request terlindungi dari Worker ke Apps Script. Kedua sistem harus menyimpan nilai yang identik.

**Generate nilai baru:**

~~~bash
openssl rand -hex 32
~~~

Jangan gunakan ulang `MCP_CONFIRMATION_SECRET` atau secret environment lain.

**Pasang di kedua sisi:** Apps Script → Project Settings → Script properties → tambahkan `RANS_BOOKING_WEBHOOK_SECRET`. Lalu jalankan `cd workers/booking-mcp && npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET` dan masukkan nilai yang sama.

Jangan simpan di `wrangler.jsonc`, `.env.example`, variable frontend, atau Git.

**Verifikasi:** Gunakan endpoint read-only seperti GET `/api/health` dan GET `/api/config`. Jangan mengubah booking nyata untuk health check. Jika bocor, rotasi kedua nilai secara bersamaan.
