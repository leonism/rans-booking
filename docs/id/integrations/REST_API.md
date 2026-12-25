# Integrasi REST API

Dokumen ini menjelaskan cara aplikasi eksternal menggunakan REST gateway RAnS Booking. Base URL adalah origin Cloudflare Worker. Website RAnS menggunakan Pages Functions sebagai proxy same-origin ke Worker.

## Endpoint utama

| Method | Path | Tujuan |
|---|---|---|
| GET | `/api/health` | Status gateway dan mode backend |
| GET | `/api/config` | Konfigurasi publik tersanitasi |
| GET | `/api/slots?date=YYYY-MM-DD` | Ketersediaan slot |
| GET | `/api/public/bookings` | Feed okupansi publik tanpa PII |
| POST | `/api/bookings` | Membuat booking |
| POST | `/api/public/bookings/lookup` | Lookup dengan capability |
| POST | `/api/public/bookings/reschedule` | Jadwal ulang dengan capability |
| POST | `/api/public/bookings/cancel` | Pembatalan dengan capability |

Lookup dan perubahan booking lama memerlukan Booking ID dan Confirmation Code. Endpoint REST tidak menggunakan token konfirmasi MCP. Client REST harus memperoleh persetujuan manusia sebelum mengirim mutasi nyata.

Worker meneruskan request produksi ke Apps Script `/exec` menggunakan URL dan webhook secret yang dikonfigurasi di sisi server. Jangan pernah menaruh secret di browser atau source code.

Lihat [Arsitektur Integrasi](./INTEGRATION_ARCHITECTURE.md), [Keamanan Integrasi](./SECURITY.md), dan [referensi lengkap REST API dalam bahasa Inggris](../../integrations/REST_API.md).
