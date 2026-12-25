# Keamanan Integrasi

Dokumen ini merangkum batas keamanan yang harus dipertahankan saat menghubungkan aplikasi eksternal, client AI, Cloudflare, dan Apps Script.

## Secret dan kredensial

- Simpan `CLOUDFLARE_API_TOKEN` pada GitHub Actions secret/environment atau gunakan autentikasi Wrangler.
- Simpan `RANS_BOOKING_WEBHOOK_SECRET` sebagai Worker secret dan Apps Script Script Property dengan nilai yang sama.
- Simpan `MCP_CONFIRMATION_SECRET` sebagai Worker secret terpisah dan stabil.
- `RANS_BOOKING_WEBHOOK_URL` adalah variable server-side, bukan nilai untuk bundle browser.
- Jangan masukkan secret ke Git, dokumentasi, screenshot, browser storage, atau variable `VITE_*`.

## Data dan otorisasi

- Feed publik hanya memuat data okupansi/status yang diizinkan, bukan nama, email, nomor telepon, atau confirmation code.
- Lookup/reschedule/cancel booking lama membutuhkan Booking ID dan Confirmation Code.
- Endpoint REST/MCP publik tidak menyediakan operasi admin.
- MCP mutasi memerlukan preview dan persetujuan eksplisit.
- Jangan mencatat confirmation code, token, atau payload pribadi di log.

Untuk panduan lengkap, lihat [Arsitektur Integrasi](./INTEGRATION_ARCHITECTURE.md), [Instalasi & Handover](../INSTALLATION.md), dan [dokumen keamanan lengkap berbahasa Inggris](../../integrations/SECURITY.md).
