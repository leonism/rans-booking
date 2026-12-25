# MCP_CONFIRMATION_SECRET

## English

**Purpose:** Separate high-entropy Worker secret that signs short-lived confirmation tokens for state-changing remote MCP tools. It protects the preview → explicit approval → confirmed action flow. It is not the webhook secret.

**Generate independently:**

~~~bash
openssl rand -hex 32
~~~

Keep it stable during routine Worker deployments. Rotating it invalidates outstanding previews. Never reuse RANS_BOOKING_WEBHOOK_SECRET.

**Configure:**

~~~bash
cd workers/booking-mcp
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

Paste the value at Wrangler's prompt. Cloudflare stores it as a Worker secret, not a plaintext vars entry.

**Verify safely:** In a test environment, confirm a state-changing MCP tool returns a preview and requires explicit confirmation. Do not use a real production booking as a setup test. After rotation, require a fresh preview.

## Bahasa Indonesia

**Fungsi:** Secret Worker terpisah untuk menandatangani token konfirmasi berumur pendek bagi tool MCP yang mengubah data. Melindungi alur preview → persetujuan eksplisit → aksi terkonfirmasi. Bukan secret webhook.

**Generate secara terpisah:**

~~~bash
openssl rand -hex 32
~~~

Pertahankan nilainya selama deployment rutin. Rotasi membatalkan preview aktif. Jangan gunakan ulang RANS_BOOKING_WEBHOOK_SECRET.

**Pasang:**

~~~bash
cd workers/booking-mcp
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

Masukkan nilai saat diminta Wrangler. Cloudflare menyimpannya sebagai Worker secret, bukan vars plaintext.

**Verifikasi:** Di environment tes, pastikan tool MCP yang mengubah data mengembalikan preview dan meminta konfirmasi eksplisit. Jangan gunakan booking produksi sebagai tes. Setelah rotasi, buat preview baru.
