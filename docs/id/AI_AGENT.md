# Integrasi Agen AI — RAnS Booking

Gunakan ini saat asisten AI bertindak atas nama pengunjung (tanpa akun pengguna, tanpa UI browser).

## Model keamanan (baca dulu)

- **Tidak ada aksi admin** lewat API publik/agen.
- **Tidak perlu akun pengguna** untuk membuat reservasi pengunjung.
- **Bukan "tanpa auth" untuk mutasi booking yang sudah ada**: lookup/reschedule/cancel butuh auth kapabilitas: `bookingId` + `confirmationCode`.
- Perlakukan `confirmationCode` sebagai rahasia. Jangan log, jangan bocorkan, jangan tebak ID/kode.
- Agen harus konfirmasi ke manusia sebelum create/reschedule/cancel.

## Kontrak mesin

- OpenAPI (REST lokal): [`/openapi.yaml`](/openapi.yaml) (juga di `docs/public/openapi.yaml`)
- MCP stdio server (Phase 2, tanpa dependency): `scripts/mcp-booking-server.mjs`
- Tanggal: `YYYY-MM-DD` (Asia/Jakarta)
- Jam: `HH:mm` 24 jam

## REST API lokal (same origin)

Base: `https://<host>`

### 1) Ambil aturan/config
```bash
curl -s https://<host>/api/config
```

### 2) Cek slot
```bash
curl -s "https://<host>/api/slots?date=2026-12-21"
```

### 3) Buat reservasi
```bash
curl -s -X POST https://<host>/api/bookings \
  -H 'content-type: application/json' \
  -d '{
    "visitorName":"Budi Santoso",
    "whatsapp":"081234567890",
    "email":"budi@example.com",
    "organization":"Komunitas A",
    "visitorCount":2,
    "visitDate":"2026-12-21",
    "timeSlotStart":"10:00",
    "timeSlotEnd":"11:00",
    "purpose":"donation",
    "donationNotes":"Buku anak"
  }'
```
Respons berisi `booking.id` dan `booking.confirmationCode` (jika tersedia). Simpan keduanya.

### 4) Lookup reservasi (auth kapabilitas)
```bash
curl -s -X POST https://<host>/api/public/bookings/lookup \
  -H 'content-type: application/json' \
  -d '{"bookingId":"RANS-...","confirmationCode":"KNF-..."}'
```

### 5) Reschedule
```bash
curl -s -X POST https://<host>/api/public/bookings/reschedule \
  -H 'content-type: application/json' \
  -d '{"bookingId":"RANS-...","confirmationCode":"KNF-...","visitDate":"2026-12-22","timeSlotStart":"11:00"}'
```

### 6) Batalkan
```bash
curl -s -X POST https://<host>/api/public/bookings/cancel \
  -H 'content-type: application/json' \
  -d '{"bookingId":"RANS-...","confirmationCode":"KNF-...","reason":"Perubahan rencana"}'
```

## Mode Webhook / Google Apps Script

Saat frontend memakai `googleSheetWebhookUrl`, perilaku domain yang sama tersedia lewat aksi `POST /exec` Apps Script:

- `create_booking` body `{ "action":"create_booking", "booking": { ... } }`
- `lookup_public_booking` body `{ "action":"lookup_public_booking", "bookingId":"...", "confirmationCode":"..." }`
- `public_reschedule_booking` body `{ "action":"public_reschedule_booking", "bookingId":"...", "confirmationCode":"...", "visitDate":"YYYY-MM-DD", "timeSlotStart":"HH:mm" }`
- `public_cancel_booking` body `{ "action":"public_cancel_booking", "bookingId":"...", "confirmationCode":"...", "reason":"..." }`

Read publik: `GET <WEB_APP_EXEC_URL>` mengembalikan config/slot context tersanitasi (lihat docs API).

## MCP server (Phase 2)

Server MCP stdio minimal (tanpa dependency tambahan). Tools: `get_booking_config`, `get_available_slots`, `create_booking`, `lookup_booking`, `reschedule_booking`, `cancel_booking`.

```bash
# Backend REST lokal
RANS_BOOKING_API_BASE=http://localhost:3000 node scripts/mcp-booking-server.mjs

# Atau backend GAS webhook
RANS_BOOKING_WEBHOOK_URL="https://script.google.com/macros/s/.../exec" node scripts/mcp-booking-server.mjs
```

Contoh config client MCP (stdio):

```json
{
  "mcpServers": {
    "rans-booking": {
      "command": "node",
      "args": ["/absolute/path/to/scripts/mcp-booking-server.mjs"],
      "env": { "RANS_BOOKING_API_BASE": "https://your-host" }
    }
  }
}
```

Keamanan: tool mutasi tetap butuh konfirmasi manusia di perilaku agen; mutasi booking yang sudah ada butuh `confirmationCode`.

## Alur agen yang disarankan

1. Baca config/aturan.
2. Minta data yang kurang ke manusia (nama, WA, tanggal/slot, tujuan).
3. Ambil slot untuk tanggal pilihan; pilih slot tersedia.
4. Konfirmasi ringkasan ke manusia.
5. Buat booking; laporkan ID/status booking.
6. Untuk ubah/batal: minta ID booking + kode konfirmasi, lookup dulu, konfirmasi, lalu mutasi.

## Batasan / catatan

- `idempotencyKey` didukung untuk retry aman (local REST + GAS webhook + tool MCP); key sama + payload beda mengembalikan 409.
- `dryRun:true` didukung pada create/cancel/reschedule (local REST + GAS create/cancel; local reschedule) untuk validasi/preview tanpa mutasi.


- Ada rate limit; tangani 429 dengan retry.
- Mode Express lokal in-memory (tidak durable). Mode stateful produksi: GAS + Google Sheets.
- Jangan otomatisasi endpoint admin.
- MCP server hanya wrapper tipis; backend tetap source of truth.
