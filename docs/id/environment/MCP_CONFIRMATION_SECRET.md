# MCP_CONFIRMATION_SECRET

**Fungsi:** Secret Worker terpisah untuk menandatangani token konfirmasi berumur pendek bagi tool MCP yang mengubah data. Melindungi alur preview → persetujuan eksplisit → aksi terkonfirmasi. Bukan secret webhook.

**Generate secara terpisah:**

~~~bash
openssl rand -hex 32
~~~

Pertahankan nilainya selama deployment rutin. Rotasi membatalkan preview aktif. Jangan gunakan ulang `RANS_BOOKING_WEBHOOK_SECRET`.

**Pasang:** Jalankan `cd workers/booking-mcp && npx wrangler secret put MCP_CONFIRMATION_SECRET`. Masukkan nilai saat diminta Wrangler. Cloudflare menyimpannya sebagai Worker secret, bukan vars plaintext.

**Verifikasi:** Di environment tes, pastikan tool MCP yang mengubah data mengembalikan preview dan meminta konfirmasi eksplisit. Jangan gunakan booking produksi sebagai tes. Setelah rotasi, buat preview baru.
