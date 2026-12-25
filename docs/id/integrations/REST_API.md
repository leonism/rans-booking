# Integrasi REST API

> **Untuk operator dan mitra integrasi:** panduan ini menjelaskan cara aplikasi eksternal memanggil REST gateway booking yang sudah di-deploy, termasuk tujuan endpoint, format request, batas keamanan, verifikasi, dan troubleshooting. Ini bukan panduan development repository.

Base URL adalah origin Worker yang sudah di-deploy, atau origin server lokal/self-hosted. Untuk Worker lokal, gunakan `wrangler dev`.

Semua respons menggunakan JSON (`application/json; charset=utf-8`). Request ID dikirim melalui header respons `X-Request-Id` dan field JSON `requestId`. Nilai `X-Request-Id` dari client yang valid (`[A-Za-z0-9._-]{1,64}`) akan diteruskan; jika tidak valid atau tidak ada, gateway membuat UUID.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Bentuk respons umum](#bentuk-respons-umum)
  - [Kode error dan status HTTP](#kode-error-dan-status-http)
- [Routing produksi](#routing-produksi)
- [Autentikasi](#autentikasi)
- [CORS](#cors)
- [Endpoint](#endpoint)
  - [`GET /api/health`](#get-apihealth)
  - [`GET /api/config`](#get-apiconfig)
  - [`GET /api/slots?date=YYYY-MM-DD`](#get-apislotsdateyyyy-mm-dd)
  - [`POST /api/bookings`](#post-apibookings)
  - [`POST /api/public/bookings/lookup`](#post-apipublicbookingslookup)
  - [`POST /api/public/bookings/reschedule`](#post-apipublicbookingsreschedule)
  - [`POST /api/public/bookings/cancel`](#post-apipublicbookingscancel)
- [Idempotency](#idempotency)
- [Rate limiting](#rate-limiting)

</details>

## Bentuk respons umum

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Berhasil:

```json
{
  "success": true,
  "requestId": "..."
}
```

Gagal:

```json
{
  "success": false,
  "code": "VALIDATION_ERROR",
  "error": "Pesan kesalahan aman untuk pengguna.",
  "requestId": "..."
}
```

Respons error tidak memuat stack trace, HTML dari upstream, atau teks exception mentah. Error rate limit juga menyertakan `retryAfter` dalam detik dan header `Retry-After`.

### Kode error dan status HTTP

| HTTP | Code | Arti |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Argumen tidak valid/tidak lengkap, tanggal/waktu tidak mungkin, atau payload tidak valid |
| 400 | `INVALID_JSON` | Body JSON tidak valid |
| 400 | `SLOT_UNAVAILABLE` | Slot tidak ditemukan, penuh, atau diblokir |
| 400 | `CAPACITY_EXCEEDED` | Kapasitas slot tersisa lebih kecil dari jumlah pengunjung |
| 400 | `INVALID_STATE` | Status booking tidak mengizinkan perubahan melalui layanan mandiri |
| 403 | `FORBIDDEN` | Aksi dinonaktifkan oleh konfigurasi/kebijakan |
| 404 | `NOT_FOUND` | Route tidak dikenal atau ID booking/kode konfirmasi salah (pesan generik) |
| 405 | `METHOD_NOT_ALLOWED` | HTTP method salah (header `Allow` dikirim) |
| 409 | `IDEMPOTENCY_CONFLICT` | Idempotency key yang sama digunakan dengan payload berbeda |
| 413 | `PAYLOAD_TOO_LARGE` | Body melebihi 32 KB |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | `Content-Type` bukan `application/json` |
| 429 | `RATE_LIMITED` | Batas request terlampaui |
| 500 | `INTERNAL_ERROR` | Kegagalan gateway |
| 502 | `UPSTREAM_ERROR` | Respons upstream tidak valid |
| 503 | `SERVICE_UNAVAILABLE` | Backend tidak dapat dijangkau atau sedang sibuk |

## Routing produksi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Pages Functions meneruskan request same-origin `/api/*` ke Worker menggunakan variable runtime Pages `RANS_BOOKING_GATEWAY_ORIGIN`. Client API langsung menggunakan origin Worker. Worker meneruskan request produksi ke Apps Script `/exec` menggunakan `RANS_BOOKING_WEBHOOK_URL` dan webhook secret server-side yang cocok. Google Sheets tetap menjadi source of truth.

Endpoint REST untuk create/reschedule/cancel mendukung preview `dryRun`, tetapi tidak menggunakan protokol signed confirmation token milik remote MCP. Client REST wajib memperoleh persetujuan eksplisit manusia sebelum mengirim request yang benar-benar mengubah data.

## Autentikasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Endpoint discovery dan create tidak memerlukan akun.
- Lookup, reschedule, dan cancel memerlukan capability berupa `bookingId` dan `confirmationCode`. Perlakukan `confirmationCode` sebagai kredensial bearer rahasia.
- ID yang salah dan kode yang salah sama-sama menghasilkan `NOT_FOUND` generik.
- `confirmationCode` hanya dikembalikan pada respons create yang berhasil. Kode tidak dikembalikan oleh respons lookup atau mutation dan tidak boleh dicatat di log.

## CORS

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Default origin adalah `*` untuk akses publik agent. Atur `RANS_BOOKING_ALLOWED_ORIGINS` dengan daftar origin dipisahkan koma untuk membatasi origin. Preflight `OPTIONS` mengembalikan 204 dengan method/header yang diizinkan dan max-age 86400.

## Endpoint

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



### `GET /api/health`

Mengembalikan status liveness gateway.

```json
{
  "success": true,
  "status": "ok",
  "service": "rans-booking-gateway",
  "mode": "webhook",
  "time": "2026-12-24T00:00:00.000Z",
  "requestId": "..."
}
```

`mode` bernilai `webhook` jika `RANS_BOOKING_WEBHOOK_URL` diatur, selain itu `api`.

### `GET /api/config`

Mengembalikan konfigurasi publik yang sudah disanitasi. Field internal seperti sheet ID, URL webhook, template email, pengaturan notifikasi/otomasi, dan konfigurasi kalender tidak disertakan.

### `GET /api/slots?date=YYYY-MM-DD`

Memvalidasi tanggal kalender yang benar dan mengembalikan slot beserta data kapasitas opsional. Endpoint ini dilindungi read rate limit.

```json
{
  "success": true,
  "date": "2026-12-21",
  "capacity": {},
  "slots": [
    {
      "start": "10:00",
      "end": "11:00",
      "isAvailable": true,
      "currentBookedVisitors": 0,
      "remainingCapacity": 10
    }
  ],
  "requestId": "..."
}
```

### `POST /api/bookings`

Membuat booking. Field wajib: `visitorName`, `whatsapp`, `email`, `visitorCount`, `visitDate`, `timeSlotStart`, `timeSlotEnd`, dan `purpose`. Field opsional: `organization`, `donationNotes`, `source`, `idempotencyKey`, `dryRun`, `_hp` (harus kosong), dan `_formTs` (timestamp milidetik).

- Berhasil: HTTP 201 dengan `booking` yang memuat `id`, `status`, dan `confirmationCode`.
- `dryRun: true`: HTTP 200, `dryRun: true`, `valid: true`.
- Retry idempotent mengembalikan hasil yang sama tanpa membuat booking kedua.
- Header `Idempotency-Key` didukung. Jika header dan body sama-sama mengirim key, nilainya harus sama.
- Batas: 30 create per client per 15 menit dan 5 per email per jam (per Worker isolate).

### `POST /api/public/bookings/lookup`

Body: `bookingId`, `confirmationCode`.

Mengembalikan HTTP 200 dengan booking yang disanitasi dan `permissions: { canCancel, canReschedule }`. Kode konfirmasi dan data pengunjung lain tidak dikembalikan.

### `POST /api/public/bookings/reschedule`

Body: `bookingId`, `confirmationCode`, `visitDate`, `timeSlotStart`, serta opsional `idempotencyKey` dan `dryRun`.

- `dryRun: true`: HTTP 200 preview setelah capability, slot, dan kapasitas divalidasi; tidak ada mutasi.
- Request nyata: HTTP 200 dengan booking terbaru yang disanitasi.
- Ditolak kebijakan: `403 FORBIDDEN`; state tersimpan tidak valid: `400 INVALID_STATE`.

### `POST /api/public/bookings/cancel`

Body: `bookingId`, `confirmationCode`, serta opsional `reason`, `idempotencyKey`, dan `dryRun`.

- `dryRun: true`: HTTP 200 preview; tidak ada mutasi.
- Request nyata: HTTP 200 dengan booking terbaru yang disanitasi.

## Idempotency

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Kirim header `Idempotency-Key` atau field body `idempotencyKey` (maksimal 128 karakter ASCII yang dapat dicetak). Key dan payload yang sama mengembalikan hasil awal; key yang sama dengan payload berbeda menghasilkan `409 IDEMPOTENCY_CONFLICT`. Mutasi yang gagal melepaskan key.

Idempotency gateway disimpan di memori per Worker isolate. Apps Script menggunakan sheet durable `IdempotencyLedger` (TTL 6 jam) di bawah script lock, dengan `CacheService` sebagai jalur cepat. Fingerprint mengabaikan field transport seperti `clientId` dan urutan key. Respons di atas 45.000 karakter hanya disimpan di cache. Lihat [Keamanan Integrasi](./SECURITY.md) untuk batasan tersisa dan kebutuhan redeploy.

## Rate limiting

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Bucket gateway berlaku per IP client (dari header Cloudflare/platform), per email untuk create booking, dan per booking ID untuk aksi pengelolaan. Respons 429 standar menyertakan `retryAfter` dan `Retry-After`.

Batas tersebut disimpan di memori per Worker isolate, bukan kuota global. Tambahkan Cloudflare edge rate limiting untuk kontrol global.


