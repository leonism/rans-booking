# Keamanan Integrasi

> **Untuk operator:** pertahankan batas keamanan saat mengonfigurasi integrasi. Simpan kredensial deployment, Worker runtime secret, Apps Script properties, dan konfigurasi browser publik di lokasi masing-masing. Jangan pernah mengekspos nilai secret di source control, browser bundle, screenshot, atau pesan dukungan.

Cakupan: REST publik `/api/*` dan MCP remote `/mcp` di `workers/booking-mcp`, serta penyelarasan Express untuk mode lokal/self-hosted.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Model kepercayaan](#model-kepercayaan)
- [Kontrol yang diterapkan](#kontrol-yang-diterapkan)
  - [Validasi input](#validasi-input)
  - [Batas capability](#batas-capability)
  - [Keamanan MCP](#keamanan-mcp)
  - [Penanganan error dan logging](#penanganan-error-dan-logging)
  - [Rate limiting](#rate-limiting)
  - [CORS dan header](#cors-dan-header)
- [Concurrency dan idempotency](#concurrency-dan-idempotency)
- [Checklist deployment (terverifikasi vs tindakan pemilik)](#checklist-deployment-terverifikasi-vs-tindakan-pemilik)
- [Risiko terbuka dan tindakan operator](#risiko-terbuka-dan-tindakan-operator)
- [Pelaporan](#pelaporan)

</details>

## Model kepercayaan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Pengunjung/agent tidak memerlukan autentikasi untuk discovery dan create booking.
- Pengelolaan booking yang sudah ada menggunakan capability berupa `bookingId` + `confirmationCode`. Perlakukan `confirmationCode` sebagai kredensial bearer rahasia.
- Admin API berada di luar cakupan dan tidak diekspos melalui MCP.
- Data produksi berada di Google Sheets melalui Apps Script. Worker adalah gateway stateless dan tidak menyimpan booking atau secret durable.

## Kontrol yang diterapkan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



### Validasi input

- Body JSON object yang ketat, content type `application/json`, dan batas body 32 KB.
- Validasi tanggal kalender nyata untuk `visitDate`/`date` (`YYYY-MM-DD`), bukan hanya pola string; validasi waktu 24 jam `HH:mm`.
- Panjang string dan jumlah dibatasi; `purpose` diperiksa terhadap konfigurasi publik jika tersedia.
- Karakter kontrol dan tanda kurung sudut HTML pada teks publik ditolak/dihapus.
- Field anti-bot `_hp` harus kosong dan `_formTs` harus masuk akal jika dikirim; aturan yang sama diterapkan pada validasi publik Express.
- Argumen MCP divalidasi oleh skema Zod ketat dan sekali lagi di shared service.

### Batas capability

- `confirmationCode` hanya muncul pada respons create berhasil (dan replay create idempotent yang aman). Kode tidak pernah disertakan pada respons lookup, reschedule, cancel, error body, atau log.
- Booking ID salah dan kode salah menghasilkan `NOT_FOUND` generik yang sama.
- Respons manage menggunakan allowlist field booking publik yang disanitasi. Catatan admin, internal flag, sheet ID, URL webhook, template email, pengaturan notifikasi/otomasi, konfigurasi kalender, dan secret key dikecualikan.
- Konfigurasi publik juga disanitasi menggunakan allowlist.

### Keamanan MCP

- Tepat enam tool publik; tidak ada tool admin atau tool untuk arbitrary URL/action.
- Tool yang mengubah data memerlukan token preview/konfirmasi yang diverifikasi server (HMAC-SHA256, TTL 5 menit, terikat pada tool dan payload persis). Replay pada isolate sama ditolak; cache token terpakai bersifat lokal per isolate, bukan registry one-time-use global.
- Annotation tool hanya petunjuk. Konfirmasi dan autentikasi ditegakkan di kode.
- Error tool terstruktur dan aman; stack trace dan HTML upstream tidak diekspos.

### Penanganan error dan logging

- Error JSON menggunakan `{ success:false, code, error, requestId }`; tidak ada stack trace.
- HTML upstream, JSON tidak valid, atau respons non-JSON dipetakan menjadi `UPSTREAM_ERROR`, tidak diteruskan langsung.
- Respons Apps Script yang selalu HTTP 200 diperiksa dan dipetakan ke HTTP status sebenarnya.
- Gateway hanya mencatat request ID, path, dan pesan error; tidak mencatat capability code atau PII.
- Request ID (`X-Request-Id`) mendukung tracing; client ID dibatasi panjangnya.

### Rate limiting

- Read config/slots: 120 per menit per client.
- Create: 30 per 15 menit per client, 5 per jam per email, 300 per jam global.
- Manage (lookup/reschedule/cancel): 60 per 15 menit per client dan 30 per 15 menit per booking ID.
- Respons 429 menyertakan `retryAfter` dan `Retry-After`.
- Batas disimpan di memori per Worker isolate, bukan kuota global. Gunakan Cloudflare edge/WAF rate limiting untuk enforcement tingkat produksi.

### CORS dan header

- Default `Access-Control-Allow-Origin: *` untuk akses agent publik, dengan `Vary: Origin`. Atur `RANS_BOOKING_ALLOWED_ORIGINS` untuk membatasi origin.
- `Access-Control-Allow-Credentials` hanya ditambahkan (bernilai `false`) untuk origin non-wildcard; cookie/credential tidak digunakan.
- `X-Content-Type-Options: nosniff` dan `Cache-Control: no-store` pada respons API.
- Tidak ada kredensial autentikasi yang diterima melalui CORS dari origin sembarang.

## Concurrency dan idempotency

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Apps Script menahan script lock selama validasi mutasi dan append. Dengan jalur normal Apps Script, create yang berjalan bersamaan tidak akan melampaui kapasitas slot secara normal.
- Idempotency gateway mendeduplikasi request in-flight dan selesai per Worker isolate (TTL 6 jam, jumlah entry dibatasi), menolak payload konflik dengan `409 IDEMPOTENCY_CONFLICT`, dan melepaskan percobaan yang gagal.
- Idempotency Apps Script menggunakan sheet `IdempotencyLedger` yang ditulis di bawah script lock yang sama dengan row booking, dengan `CacheService` sebagai fast path 6 jam. Fingerprint canonical mengabaikan field transport dan urutan key. Perlindungan duplikat produksi memerlukan deploy `Code.gs` terbaru ke Apps Script Web App.
- Tool MCP yang mengubah data memerlukan confirmation token berumur pendek yang terikat pada nama tool dan argumen canonical persis. Replay pada isolate yang sama ditolak oleh used-JTI cache. Replay lintas isolate masih dapat diverifikasi secara kriptografis dengan shared secret; Worker membuat `idempotencyKey=mcp-<jti>` untuk panggilan terkonfirmasi tanpa key eksplisit, sehingga Apps Script ledger menjadi penjaga duplikat setelah redeploy. **Token tidak one-time secara global di edge.**
- **Mode kegagalan yang diketahui (tanpa transaksi Sheets):** append row booking dapat berhasil sementara penulisan ledger gagal (cache mungkin menutupi sampai eviction, lalu retry dapat membuat duplikat dengan booking ID acak baru); respons besar (>45k karakter) hanya disimpan di cache sehingga eviction menghilangkan dedupe; edit spreadsheet langsung melewati ledger; eviction/race sebelum sheet write dapat terlewat. Jangan mengklaim exactly-once.
- **Pemulihan:** retry menggunakan `idempotencyKey` yang sama. Jika dicurigai duplikat, cari di Bookings berdasarkan email/tanggal/slot/kode konfirmasi, pertahankan row valid paling awal, batalkan duplikat secara manual, dan catat di ActivityLogs. Pertahankan row ledger sampai kedaluwarsa.
- Race kapasitas tetap bergantung pada Apps Script script lock, bukan transaksi database global.

## Checklist deployment (terverifikasi vs tindakan pemilik)

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Baseline implementasi yang telah diverifikasi:

- [x] Worker code berhasil build/test secara lokal dan CI (`npm run lint`, unit/integration/component/worker tests, Vite build, Playwright smoke+wizard).
- [x] Playwright CI memasang Chromium + OS dependencies melalui `npx playwright install --with-deps chromium` dan cache `~/.cache/ms-playwright`.
- [x] Playwright webServer menjalankan production build + local Express API (`npx vite build && PORT=4173 NODE_ENV=production npx tsx server.ts`), `reuseExistingServer: !process.env.CI`.
- [x] Test MCP confirmation/idempotency/rate-limit Worker lulus.
- [x] Kode Apps Script idempotency ledger tersedia di template/Code.gs; deterministic build check lulus.

Tindakan pemilik yang wajib untuk setiap instalasi atau environment baru:

- [ ] Deploy Google Apps Script Web App terbaru dari `google-apps-script/Code.gs` (wajib untuk `IdempotencyLedger` dan webhook authentication).
- [ ] Atur Worker variable `RANS_BOOKING_WEBHOOK_URL` ke Apps Script `/exec`; atur Worker secret `RANS_BOOKING_WEBHOOK_SECRET` agar sama dengan Apps Script Script Properties; atur `MCP_CONFIRMATION_SECRET` yang stabil; opsional atur `RANS_BOOKING_API_BASE`/`RANS_BOOKING_ALLOWED_ORIGINS`.
- [ ] Deploy `workers/booking-mcp` (`wrangler deploy`) setelah mendapat persetujuan.
- [ ] Konfigurasikan routing publik/same-origin untuk `/api/*` dan `/mcp` jika diperlukan (origin Pages `https://rans-booking.pages.dev/api/*` saat ini mengembalikan HTML SPA).
- [ ] Konfigurasikan Cloudflare edge/WAF rate limiting untuk `/api/*` dan `/mcp` (limit Worker hanya per isolate).
- [ ] Tinjau CORS allowlist untuk consumer produksi.
- [ ] Aktifkan observability/log/alert Worker di dashboard Cloudflare (di luar kode).
- [ ] Jalankan smoke test produksi setelah deploy: `GET /api/health`, `GET /api/config`, `GET /api/slots?date=...`, MCP `tools/list`, MCP create preview+confirm pada data uji, lalu cancel/cleanup sesuai kebijakan.

## Risiko terbuka dan tindakan operator

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Konfigurasikan Cloudflare Rate Limiting/WAF untuk `/api/*` dan `/mcp` (kuota edge global). Limit Worker hanya best-effort per isolate.
- Atur `MCP_CONFIRMATION_SECRET` yang stabil; rotasi hanya setelah mempertimbangkan token yang sedang aktif. Atur `RANS_BOOKING_WEBHOOK_SECRET` yang sama pada Worker secrets dan Apps Script Script Properties.
- Perhatikan lock dan kuota Apps Script; dedupe gateway mengurangi beban tetapi tidak menghilangkannya.
- Logging PII/secret tidak ditambahkan; tinjau retensi log Cloudflare sebelum produksi.

## Pelaporan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Laporkan dugaan kebocoran kredensial atau penyalahgunaan capability kepada pemilik situs dengan menyertakan `X-Request-Id` dan timestamp. Jangan pernah menyertakan confirmation code lengkap.


