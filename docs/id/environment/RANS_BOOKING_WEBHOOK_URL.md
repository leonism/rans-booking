# RANS_BOOKING_WEBHOOK_URL

**Fungsi:** URL upstream Apps Script Web App yang digunakan Booking Worker. URL wajib berakhiran `/exec`. Ini alamat endpoint, bukan secret autentikasi.

**Cara memperoleh:** Apps Script → Deploy → Manage deployments → Web App aktif → salin Web app URL. Untuk deployment baru, gunakan Deploy → New deployment → Web app.

**Cara memasang:** Edit bagian `vars` di `workers/booking-mcp/wrangler.jsonc`:

~~~jsonc
{ "vars": { "RANS_BOOKING_WEBHOOK_URL": "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec" } }
~~~

Setelah mengubahnya, deploy Worker dengan `cd workers/booking-mcp && npx wrangler deploy --config wrangler.jsonc`.

Worker juga memerlukan `RANS_BOOKING_WEBHOOK_SECRET` yang sama dengan Script Property Apps Script.

**Verifikasi:** Uji GET Apps Script dan endpoint read-only Worker `/api/health`, `/api/config`, atau `/api/slots`. Jangan gunakan mutasi booking sebagai health check.
