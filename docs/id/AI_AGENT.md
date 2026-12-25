# Integrasi AI Agent

RAnS Booking menyediakan tool booking publik untuk asisten AI yang bertindak atas nama pengunjung manusia. Operasi administrator tidak diekspos.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Arsitektur produksi](#arsitektur-produksi)
- [Tool yang tersedia untuk pengunjung](#tool-yang-tersedia-untuk-pengunjung)
- [Alur pemesanan dari awal sampai selesai](#alur-pemesanan-dari-awal-sampai-selesai)
  - [Mengelola pemesanan yang sudah dibuat](#mengelola-pemesanan-yang-sudah-dibuat)
- [Konfirmasi dan pencegahan proses ganda](#konfirmasi-dan-pencegahan-proses-ganda)
- [Autentikasi berbasis capability dan privasi](#autentikasi-berbasis-capability-dan-privasi)
- [Menghubungkan Remote MCP](#menghubungkan-remote-mcp)
- [Alternatif koneksi lokal melalui stdio](#alternatif-koneksi-lokal-melalui-stdio)
- [Endpoint REST](#endpoint-rest)
- [Pengaturan operasional](#pengaturan-operasional)
- [Verifikasi](#verifikasi)

</details>

## Arsitektur produksi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Aplikasi AI terhubung ke Cloudflare Worker di `https://<worker-host>/mcp` menggunakan Streamable HTTP. Pages Functions website mem-proxy request same-origin `/api/*` ke Worker yang sama melalui variable runtime Pages `RANS_BOOKING_GATEWAY_ORIGIN`.

Kedua surface menggunakan `workers/booking-mcp/src/service.ts` dan meneruskan operasi produksi ke Apps Script Web App `/exec`. Apps Script memvalidasi webhook secret, menerapkan aturan booking dan ScriptLock, lalu menulis Google Sheets. Gmail dan Calendar menjadi side effect Apps Script jika diaktifkan.

~~~text
AI client -> Worker /mcp -> BookingService -> Apps Script /exec -> Google Sheets
Browser   -> Pages /api/* -> Worker REST -> BookingService -> Apps Script /exec
~~~

Untuk deployment baru, ikuti [Panduan Instalasi Baru](./INSTALLATION.md). Untuk kepemilikan konfigurasi, lihat [Environment Variables](./ENVIRONMENT_VARIABLES.md).

## Tool yang tersedia untuk pengunjung

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Remote Worker menyediakan tepat enam tool:

| Tool | Input / output |
|---|---|
| `get_booking_config` | Tanpa argumen. Mengembalikan aturan dan config booking publik yang disanitasi. |
| `get_available_slots` | `date: YYYY-MM-DD`. Mengembalikan slot tersedia dan kapasitas. |
| `create_booking` | Detail pengunjung dan booking. Preview dahulu, lalu create setelah konfirmasi. |
| `lookup_booking` | `bookingId` + `confirmationCode`. Mengembalikan booking tersanitasi dan permission. |
| `reschedule_booking` | Capability booking dan tanggal/jam mulai baru. Preview dahulu, lalu reschedule setelah konfirmasi. |
| `cancel_booking` | Capability booking dan reason opsional. Preview dahulu, lalu cancel setelah konfirmasi. |

Tidak ada login admin, data admin, pengelolaan RBAC, edit konfigurasi, atau log internal yang diekspos melalui MCP publik.

## Alur pemesanan dari awal sampai selesai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Panggil `get_booking_config` dan baca tujuan yang diizinkan, tanggal, jam operasional, batas pengunjung, kebijakan, serta flag self-service publik.
2. Minta detail pengunjung yang belum tersedia. Jangan mengarang nama, kontak, organisasi, tujuan, tanggal, atau waktu.
3. Panggil `get_available_slots` untuk tanggal yang diminta. Tawarkan hanya slot yang dilaporkan tersedia dengan kapasitas cukup.
4. Tampilkan ringkasan booking secara lengkap, termasuk jumlah pengunjung, tanggal, jam mulai/selesai, tujuan, dan catatan yang diberikan.
5. Panggil `create_booking` **tanpa** `confirm: true`. Worker memvalidasi request dan mengembalikan preview, `requiresConfirmation: true`, `confirmationToken` bertanda tangan, dan waktu kedaluwarsa.
6. Tampilkan preview kepada manusia dan minta persetujuan eksplisit.
7. Ulangi `create_booking` dengan argumen identik ditambah `confirm: true` dan token yang dikembalikan. Jangan mengubah field antara preview dan konfirmasi.
8. Sampaikan hasil booking dan teruskan Booking ID serta Confirmation Code secara aman. Confirmation code adalah bearer capability dan harus diperlakukan sebagai rahasia.

### Mengelola pemesanan yang sudah dibuat

Untuk lookup, reschedule, atau cancel:

1. Minta Booking ID dan Confirmation Code yang tepat dari manusia.
2. Panggil `lookup_booking` terlebih dahulu dan jelaskan status serta aksi yang diizinkan.
3. Untuk reschedule, baca slot pada tanggal usulan dan pastikan slot baru tersedia.
4. Panggil tool mutasi tanpa konfirmasi untuk memperoleh preview.
5. Tampilkan perubahan yang diusulkan dan minta persetujuan eksplisit.
6. Ulangi pemanggilan yang sama dengan argumen identik, `confirm: true`, dan token dari preview.
7. Laporkan hasil. Jangan tampilkan confirmation code dalam transcript umum atau log.

## Konfirmasi dan pencegahan proses ganda

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Worker mewajibkan preview/konfirmasi untuk `create_booking`, `reschedule_booking`, dan `cancel_booking`.

- Preview memvalidasi request dan tidak melakukan commit mutasi.
- Confirmation token ditandatangani HMAC-SHA256 menggunakan `MCP_CONFIRMATION_SECRET`.
- Token kedaluwarsa setelah lima menit dan terikat pada action serta payload canonical. Argumen berubah menghasilkan `CONFIRMATION_MISMATCH`.
- Worker melacak token ID yang telah digunakan dalam satu isolate. Ini bukan registry one-time-use global lintas semua isolate.
- MCP confirmed call membuat idempotency key jika diperlukan. Apps Script memelihara `IdempotencyLedger` durable untuk perlindungan retry.
- Pertahankan `MCP_CONFIRMATION_SECRET` stabil antar deployment. Rotasi secret membatalkan preview yang masih aktif.

Mutasi berulang dengan idempotency key dan payload sama seharusnya mengembalikan hasil awal. Key yang sama dengan payload berbeda akan ditolak.

## Autentikasi berbasis capability dan privasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Discovery, config, slot, dan create tidak memerlukan akun pengunjung.
- Lookup, reschedule, dan cancel memerlukan `bookingId` dan `confirmationCode`.
- Kombinasi ID/kode yang salah menghasilkan respons not-found generik.
- Hasil publik disanitasi dengan allowlist. Respons tidak mengembalikan PII pengunjung lain, catatan admin, field internal sheet, webhook secret, atau confirmation code dari respons lookup/mutasi.
- API publik bukan API admin. Jangan mengotomasi operasi administrator melalui tool ini.

## Menghubungkan Remote MCP

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Gunakan endpoint remote Streamable HTTP:

~~~text
https://<worker-host>/mcp
~~~

Discovery card tersedia di:

~~~text
https://<worker-host>/.well-known/mcp-server-card
~~~

Untuk deployment RAnS saat ini:

~~~text
https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp
~~~

Contoh untuk client yang mendukung Claude CLI:

~~~bash
claude mcp add --transport http rans-booking https://<worker-host>/mcp
claude mcp list
~~~

Untuk ChatGPT, gunakan setup MCP/custom connector yang tersedia pada akun dan masukkan endpoint remote yang sama. Ketersediaan connector dan UI dapat berbeda menurut plan dan workspace.

## Alternatif koneksi lokal melalui stdio

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Repository memiliki adapter stdio lokal ringan `scripts/mcp-booking-server.mjs`. Ini berguna untuk development lokal dan MCP client yang menjalankan proses lokal:

~~~bash
npm run dev
node --env-file=.env scripts/mcp-booking-server.mjs
~~~

Upstream dipilih melalui `RANS_BOOKING_API_BASE` atau `RANS_BOOKING_WEBHOOK_URL`. Adapter stdio adalah wrapper lokal legacy dan tidak menerapkan signed preview-token flow milik remote Worker. Adapter ini tidak setara dengan remote MCP yang sudah di-deploy.

## Endpoint REST

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Worker menyediakan:

| Method | Path | Fungsi |
|---|---|---|
| GET | `/api/health` | Health gateway dan mode upstream |
| GET | `/api/config` | Config publik tersanitasi |
| GET | `/api/public/bookings` | Feed okupansi/status tersanitasi |
| GET | `/api/slots?date=YYYY-MM-DD` | Ketersediaan slot |
| POST | `/api/bookings` | Create booking publik |
| POST | `/api/public/bookings/lookup` | Lookup dengan capability |
| POST | `/api/public/bookings/reschedule` | Reschedule dengan capability |
| POST | `/api/public/bookings/cancel` | Cancel dengan capability |

Endpoint REST langsung tidak menerapkan protokol signed preview-token MCP. REST client wajib memperoleh persetujuan eksplisit manusia sebelum mengirim request yang mengubah state.

## Pengaturan operasional

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Worker produksi memerlukan:

- `RANS_BOOKING_WEBHOOK_URL`: URL Apps Script `/exec`.
- `RANS_BOOKING_WEBHOOK_SECRET`: Worker secret yang cocok dengan Script Property Apps Script.
- `MCP_CONFIRMATION_SECRET`: Worker secret high-entropy terpisah dan stabil.
- `RANS_BOOKING_API_BASE`: fallback REST opsional.
- `RANS_BOOKING_ALLOWED_ORIGINS`: allowlist CORS opsional.

Pages proxy membutuhkan `RANS_BOOKING_GATEWAY_ORIGIN` sebagai variable runtime Pages. Kredensial deployment GitHub Actions terpisah dari Worker runtime secrets.

## Verifikasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Gunakan pemeriksaan read-only:

- `GET /api/health` melaporkan `success: true` dan `mode: "webhook"`.
- `GET /.well-known/mcp-server-card` mengembalikan server card.
- MCP `initialize` dan `tools/list` berhasil dan mengembalikan enam tool.
- `get_booking_config` dan `get_available_slots` mengembalikan data publik tersanitasi.
- Preview mutasi mengembalikan `requiresConfirmation: true` dan tidak mengubah state.
- Payload yang diubah dengan token preview ditolak.
- Respons publik tidak berisi data admin, webhook secret, atau PII pengunjung lain.

Jangan menggunakan mutasi booking live sebagai health check. Gunakan spreadsheet dan deployment Apps Script staging khusus untuk pengujian write end-to-end.


