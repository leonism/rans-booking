# Fase 3: Deploy Backend

Deploy Cloudflare Worker yang menyediakan REST API dan gateway MCP remote.

## Sebelum mulai

Selesaikan Fase 2. Anda harus sudah memiliki URL Web App Apps Script `/exec`, webhook secret yang sudah diatur di Apps Script, dan akses ke akun Cloudflare yang akan digunakan.

## 7. Menyiapkan dan deploy Cloudflare Worker

### 7.1 Siapkan Worker

~~~bash
cd workers/booking-mcp
npm ci
npm run typecheck
~~~

Buka `wrangler.jsonc` dan atur `vars` non-secret untuk environment baru:

- `RANS_BOOKING_WEBHOOK_URL`: URL Web App Apps Script Anda yang berakhiran `/exec`.
- `RANS_BOOKING_API_BASE`: REST fallback opsional. Untuk produksi normal, webhook harus tetap dikonfigurasi agar Google Sheets menjadi source of truth.
- Tinjau pengaturan observability sesuai plan Cloudflare dan kebijakan retensi data.

Jangan letakkan webhook atau MCP confirmation secret di `wrangler.jsonc`.

### 7.2 Login ke Wrangler

~~~bash
npx wrangler login
npx wrangler whoami
~~~

Pilih dan verifikasi akun Cloudflare yang dimaksud.

### 7.3 Tambahkan secret Worker

Jalankan dari `workers/booking-mcp`. Wrangler akan meminta nilainya:

~~~bash
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
openssl rand -hex 32
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

Gunakan `MCP_CONFIRMATION_SECRET` high-entropy yang berbeda dan stabil. Secret ini menandatangani token konfirmasi MCP. Rotasi secret akan membatalkan preview yang masih aktif. Jangan gunakan ulang webhook secret.

Variable Worker opsional: `RANS_BOOKING_ALLOWED_ORIGINS`, daftar origin browser dipisahkan koma jika perlu membatasi CORS.

### 7.4 Deploy dan periksa hasilnya

~~~bash
npx wrangler deploy --dry-run --config wrangler.jsonc
npx wrangler deploy --config wrangler.jsonc
~~~

Gunakan URL Worker dari Wrangler, biasanya `https://<worker-name>.<account-subdomain>.workers.dev`.

Verifikasi endpoint read-only:

- `GET https://<worker-host>/api/health`: `success: true` dan `mode: "webhook"`.
- `GET https://<worker-host>/api/config`: konfigurasi publik tersanitasi.
- `GET https://<worker-host>/api/slots?date=YYYY-MM-DD`: ketersediaan slot tersanitasi.
- `GET https://<worker-host>/.well-known/mcp-server-card`: MCP server card.

Jangan membuat, membatalkan, atau mengubah booking nyata sebagai health check deployment. Gunakan spreadsheet dan deployment Apps Script staging untuk pengujian write.

## Selesai jika

Semua langkah pada fase ini sudah selesai dan hasilnya sudah diverifikasi.

## Langkah berikutnya

Lanjutkan ke [Fase 4: Deploy Frontend](/id/installation/04-frontend).
