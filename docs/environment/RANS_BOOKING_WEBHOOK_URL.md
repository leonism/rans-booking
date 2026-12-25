# RANS_BOOKING_WEBHOOK_URL

## English

**Purpose:** Apps Script Web App upstream URL used by the Booking Worker. It must end in /exec. It is an endpoint address, not the authentication secret.

**Get it:** Apps Script → Deploy → Manage deployments → active Web App → copy Web app URL. For a new deployment, use Deploy → New deployment → Web app.

**Configure:** Edit workers/booking-mcp/wrangler.jsonc under vars:

~~~jsonc
{
  "vars": {
    "RANS_BOOKING_WEBHOOK_URL": "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
  }
}
~~~

Deploy the Worker after changing it:

~~~bash
cd workers/booking-mcp
npx wrangler deploy --config wrangler.jsonc
~~~

The Worker also needs RANS_BOOKING_WEBHOOK_SECRET matching the Apps Script Script Property.

**Verify:** Test Apps Script GET and Worker read-only endpoints /api/health, /api/config, or /api/slots. Do not use a booking mutation as a health check.

## Bahasa Indonesia

**Fungsi:** URL upstream Apps Script Web App yang digunakan Booking Worker. URL wajib berakhiran /exec. Ini alamat endpoint, bukan secret autentikasi.

**Cara memperoleh:** Apps Script → Deploy → Manage deployments → Web App aktif → salin Web app URL. Untuk deployment baru, gunakan Deploy → New deployment → Web app.

**Cara memasang:** Edit bagian vars di workers/booking-mcp/wrangler.jsonc:

~~~jsonc
{
  "vars": {
    "RANS_BOOKING_WEBHOOK_URL": "https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"
  }
}
~~~

Setelah mengubahnya, deploy Worker:

~~~bash
cd workers/booking-mcp
npx wrangler deploy --config wrangler.jsonc
~~~

Worker juga memerlukan RANS_BOOKING_WEBHOOK_SECRET yang sama dengan Script Property Apps Script.

**Verifikasi:** Uji GET Apps Script dan endpoint read-only Worker /api/health, /api/config, atau /api/slots. Jangan gunakan mutasi booking sebagai health check.
