# Server MCP Remote

> **Untuk operator:** panduan ini membahas endpoint MCP remote yang sudah di-deploy dan digunakan AI client, termasuk detail koneksi, verifikasi aman, dan troubleshooting. Tidak diperlukan operasi Git branch atau pull request.

Endpoint: `POST https://<worker-host>/mcp` (Streamable HTTP, respons JSON).
Discovery card: `GET /server-card`, `/mcp/server-card`, atau `/.well-known/mcp-server-card` (`application/mcp-server-card+json`).

Server diimplementasikan di `workers/booking-mcp` menggunakan `@modelcontextprotocol/sdk` dan berbagi `src/service.ts` dengan REST API. Server bersifat stateless (`sessionIdGenerator` dinonaktifkan, respons JSON). Tidak ada tool administrator yang diekspos.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Tool yang tersedia (tepat enam)](#tool-yang-tersedia-tepat-enam)
  - [Validasi argumen](#validasi-argumen)
- [Alur konfirmasi untuk tool yang mengubah data](#alur-konfirmasi-untuk-tool-yang-mengubah-data)
- [Capability auth dan privasi](#capability-auth-dan-privasi)
- [Contoh alur JSON-RPC](#contoh-alur-json-rpc)
- [Nama tool lama](#nama-tool-lama)
- [Verifikasi lokal](#verifikasi-lokal)

</details>

## Tool yang tersedia (tepat enam)

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



| Tool | Auth | Annotation | Perilaku |
|---|---|---|---|
| `get_booking_config` | Tidak ada | `readOnlyHint: true` | Konfigurasi publik yang disanitasi |
| `get_available_slots` | Tidak ada | `readOnlyHint: true` | Ketersediaan slot untuk tanggal `YYYY-MM-DD` yang valid |
| `lookup_booking` | Capability | `readOnlyHint: true` | Booking tersanitasi + `permissions` |
| `create_booking` | Tidak ada | `readOnlyHint: false`, `destructiveHint: false` | Preview/konfirmasi create |
| `reschedule_booking` | Capability | `readOnlyHint: false`, `destructiveHint: true` | Preview/konfirmasi jadwal ulang |
| `cancel_booking` | Capability | `readOnlyHint: false`, `destructiveHint: true` | Preview/konfirmasi pembatalan |

Annotation hanya petunjuk UX. Enforcement dilakukan di server.

### Validasi argumen

Setiap tool memiliki skema Zod ketat (`additionalProperties: false`). Argumen divalidasi kembali di shared service layer: tanggal kalender harus nyata, waktu memakai format 24 jam `HH:mm`, panjang/count dibatasi, `_hp` harus kosong, dan `_formTs` harus masuk akal.

Argumen tidak valid menghasilkan MCP `isError: true` dengan payload terstruktur yang aman. Backend tidak dipanggil jika validasi skema gagal.

## Alur konfirmasi untuk tool yang mengubah data

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Tool `create_booking`, `reschedule_booking`, dan `cancel_booking` memerlukan konfirmasi manusia eksplisit yang ditegakkan server-side.

1. **Panggilan preview:** panggil tool tanpa `confirm: true`. Server memvalidasi input, menjalankan dry-run/preview ke backend jika relevan, lalu mengembalikan preview beserta:
   - `requiresConfirmation: true`
   - `confirmationToken`: token opaque yang ditandatangani HMAC-SHA256
   - `confirmationExpiresAt`: waktu ISO dengan TTL 5 menit
   - instruksi agar preview ditampilkan kepada manusia dan hanya dikonfirmasi setelah disetujui.
2. **Panggilan konfirmasi:** panggil tool yang sama dengan argumen identik, ditambah `confirm: true` dan `confirmationToken` dari preview.

Server memverifikasi signature, jenis aksi, hash payload canonical yang persis, expiry, dan pelacakan penggunaan satu kali.

Kode error konfirmasi:

| Code | Penyebab |
|---|---|
| `CONFIRMATION_REQUIRED` | `confirm: true` tanpa token |
| `CONFIRMATION_INVALID` | Token malformed, signature salah, atau sudah digunakan |
| `CONFIRMATION_MISMATCH` | Argumen berbeda dari payload preview |
| `CONFIRMATION_EXPIRED` | Token berusia lebih dari 5 menit |

Preview tidak pernah mengubah state. Mengulang panggilan mutasi nyata dengan `idempotencyKey` yang sama aman dan mengembalikan booking awal.

Penggunaan ulang token: replay pada isolate yang sama ditolak (used-JTI cache, token ditandai terpakai sebelum eksekusi). Dengan shared secret yang stabil, isolate berbeda masih dapat memverifikasi token yang belum kedaluwarsa. Worker membuat `idempotencyKey=mcp-<jti>` untuk panggilan terkonfirmasi tanpa key eksplisit, sehingga Apps Script durable ledger mencegah mutasi duplikat setelah redeploy. Ini bukan registry one-time-use global.

Konfigurasi: atur `MCP_CONFIRMATION_SECRET` sebagai Worker secret high-entropy yang stabil. Atur juga Worker secret `RANS_BOOKING_WEBHOOK_SECRET` dengan nilai yang sama persis seperti Apps Script Script Properties, dan Worker variable `RANS_BOOKING_WEBHOOK_URL` ke URL Apps Script `/exec`. Jika `MCP_CONFIRMATION_SECRET` tidak diatur, secret acak per-isolate digunakan dan verifikasi konfirmasi lintas isolate gagal. Lihat [Environment Variables](../ENVIRONMENT_VARIABLES.md) dan [Panduan Instalasi](../INSTALLATION.md).

## Capability auth dan privasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Tool `lookup_booking`, `reschedule_booking`, dan `cancel_booking` memerlukan `bookingId` dan `confirmationCode`. ID atau kode yang salah menghasilkan `NOT_FOUND` generik.

Respons tidak menyertakan `confirmationCode`, catatan admin, PII pengunjung lain, atau konfigurasi privat.

## Contoh alur JSON-RPC

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Inisialisasi:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-03-26",
    "capabilities": {},
    "clientInfo": { "name": "example-client", "version": "1.0.0" }
  }
}
```

Daftar tool:

```json
{ "jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {} }
```

Preview create:

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "create_booking",
    "arguments": {
      "visitorName": "Budi Santoso",
      "whatsapp": "081234567890",
      "email": "budi@example.com",
      "organization": "Komunitas A",
      "visitorCount": 2,
      "visitDate": "2026-12-21",
      "timeSlotStart": "10:00",
      "timeSlotEnd": "11:00",
      "purpose": "donation",
      "idempotencyKey": "optional-key"
    }
  }
}
```

Konfirmasi menggunakan `confirmationToken` yang dikembalikan, dengan argumen sama ditambah `"confirm": true`.

## Nama tool lama

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Nama lama (`booking_get_rules`, `booking_list_slots`, `booking_create`, `booking_get`, `booking_reschedule`, `booking_cancel`) sudah dihapus. Client wajib menggunakan enam nama tool di atas.

## Verifikasi lokal

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



```bash
cd workers/booking-mcp
npm run typecheck
npx wrangler dev
# hubungkan MCP inspector atau client ke http://localhost:8787/mcp
```


