# RANS_BOOKING_WEBHOOK_SECRET

## English

**Purpose:** Shared high-entropy secret authenticating protected requests from the Worker to Apps Script. Both systems must store the exact same value; missing or mismatched values fail authentication.

**Generate a new value locally:**

~~~bash
openssl rand -hex 32
~~~

Do not reuse MCP_CONFIRMATION_SECRET or another environment's secret.

**Configure both ends:** Apps Script → Project Settings → Script properties → add RANS_BOOKING_WEBHOOK_SECRET. Then run:

~~~bash
cd workers/booking-mcp
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
~~~

Paste the same value at Wrangler's prompt. Never store it in wrangler.jsonc, .env.example, frontend variables, or Git.

**Verify:** Use read-only Worker endpoints such as GET /api/health and GET /api/config. Never mutate a real booking as a health check. Rotate both stored values together if the secret is exposed.

## Bahasa Indonesia

**Fungsi:** Secret acak berkekuatan tinggi untuk mengautentikasi request terlindungi dari Worker ke Apps Script. Kedua sistem harus menyimpan nilai yang identik.

**Generate nilai baru:**

~~~bash
openssl rand -hex 32
~~~

Jangan gunakan ulang MCP_CONFIRMATION_SECRET atau secret environment lain.

**Pasang di kedua sisi:** Apps Script → Project Settings → Script properties → tambahkan RANS_BOOKING_WEBHOOK_SECRET. Lalu jalankan:

~~~bash
cd workers/booking-mcp
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
~~~

Masukkan nilai yang sama saat diminta Wrangler. Jangan simpan di wrangler.jsonc, .env.example, variable frontend, atau Git.

**Verifikasi:** Gunakan endpoint read-only seperti GET /api/health dan GET /api/config. Jangan mengubah booking nyata untuk health check. Jika bocor, rotasi kedua nilai secara bersamaan.
