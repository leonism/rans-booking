# Panduan Operasional Produksi RAnS Booking

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Cakupan](#cakupan)
- [Melacak request](#melacak-request)
- [Data yang aman dicatat di log Worker](#data-yang-aman-dicatat-di-log-worker)
- [Pengaturan Cloudflare Workers Logs saat ini](#pengaturan-cloudflare-workers-logs-saat-ini)
  - [Batas penggunaan dan masa simpan paket Free](#batas-penggunaan-dan-masa-simpan-paket-free)
  - [Pemeriksaan setelah deployment](#pemeriksaan-setelah-deployment)
- [Masalah yang sering terjadi](#masalah-yang-sering-terjadi)
- [Pemeriksaan tanpa mengubah data](#pemeriksaan-tanpa-mengubah-data)
- [Menelusuri catatan audit](#menelusuri-catatan-audit)
- [Mencocokkan status notifikasi](#mencocokkan-status-notifikasi)

</details>

## Cakupan

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


Panduan troubleshooting read-only untuk alur produksi Worker + GAS. Structured log Worker tidak menyimpan secret, confirmation code, body request/response, atau PII pengunjung. Detail audit notifikasi di sheet Logs GAS juga diminimalkan; sheet audit terlindungi masih dapat memuat atribusi administrator untuk akuntabilitas.

## Melacak request

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


- Worker selalu membuat UUID server sebagai `requestId` canonical dan mengembalikannya pada body/header response.
- `x-request-id` dari client yang valid hanya disimpan sebagai nilai diagnostik terpisah `clientRequestIdHash` berbentuk SHA-256. Nilai mentah tidak dicatat dan tidak menjadi audit key canonical.
- Worker meneruskan `requestId` canonical ke payload webhook GAS dan header `x-request-id`, termasuk panggilan MCP.
- GAS memakai `requestId` canonical yang masuk jika valid untuk konteks audit; jika tidak, GAS membuat `req-<uuid>`.

Worker menghasilkan event `api_result` untuk hasil REST/proxy, `mcp_result` untuk transport MCP HTTP, dan `mcp_tool_result` untuk hasil tiap tool MCP. Log tool hanya memuat action yang diizinkan dan ringkasan status/warning pasca-commit yang telah disanitasi.

Gunakan `x-request-id` untuk menghubungkan:
1. Request/response client.
2. Log Worker (`api_result` / event error).
3. Baris audit GAS (`Logs.requestId`) / baris error.

## Data yang aman dicatat di log Worker

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


Diizinkan: `ts,level,service,event,requestId,clientRequestIdHash,method,path,action,status,code,ok,errorType,warnings,sideEffects`. `clientRequestIdHash` adalah metadata diagnostik opsional dan bukan identitas authoritative.

Jangan pernah mencatat webhook secret, MCP confirmation token, confirmation code, auth token, body request/response, email, nomor telepon, nama, atau catatan pengunjung.

## Pengaturan Cloudflare Workers Logs saat ini

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Konfigurasi Worker saat ini di `workers/booking-mcp/wrangler.jsonc` mengaktifkan structured log persisten, menonaktifkan invocation log dan trace, serta melakukan redaksi query string. Baseline yang digunakan:

```jsonc
{
  "observability": {
    "enabled": true,
    "redact_query_string": true,
    "logs": {
      "enabled": true,
      "head_sampling_rate": 1,
      "invocation_logs": false,
      "persist": true
    },
    "traces": {
      "enabled": false
    }
  }
}
```

Alasan:
- Menyimpan event `console.log/warn/error` terstruktur dari Worker ke Cloudflare Workers Logs.
- Mempertahankan sampling 100% untuk event aplikasi agar korelasi request dan hasil error tidak hilang secara acak.
- Menonaktifkan invocation log untuk menghindari pengumpulan metadata request/response tambahan yang tidak dibutuhkan.
- Meredaksi query string sebagai defense in depth. Route saat ini menggunakan query tanggal untuk lookup slot, tetapi query string tidak boleh menjadi saluran PII di masa depan.
- Menonaktifkan trace otomatis. Trace tidak diperlukan untuk jalur audit Worker-ke-GAS saat ini dan dapat mengumpulkan metadata outbound tambahan.
- Tidak ada Logpush, tujuan telemetry eksternal, Tail Worker, capture body request, atau service tambahan.

### Batas penggunaan dan masa simpan paket Free
Batas Workers Logs yang dipublikasikan Cloudflare untuk Workers Free:
- Ingestion Observability harian 0,5 GB (500 MB) per akun, dibagi dengan produk Observability lain yang didukung.
- Retensi tujuh hari.
- Ketika kuota ingestion harian Free tercapai, Cloudflare menghentikan ingestion event baru sampai reset harian UTC. Data yang sudah ada tetap dapat dicari sampai masa retensinya berakhir.

Pantau penggunaan ingestion pada level akun setelah aktivasi. Jika mendekati batas, kurangi sampling hanya setelah dampaknya pada cakupan audit dipahami. Jangan beralih ke plan berbayar atau tujuan eksternal tanpa persetujuan terpisah.

### Pemeriksaan setelah deployment
Untuk instalasi baru, selesaikan pemeriksaan berikut setelah deploy. Untuk Worker produksi yang sudah berjalan, ulangi setelah perubahan observability/configuration yang disetujui.

1. Pastikan pengaturan Worker menunjukkan Logs aktif, invocation logs nonaktif, redaksi query string aktif, dan Traces nonaktif.
2. Hasilkan traffic read-only: `GET /api/health`, `GET /api/config`, dan `GET /api/slots?date=YYYY-MM-DD` yang diketahui tersedia.
3. Di Cloudflare Workers & Pages -> `rans-booking-mcp` -> Observability, pastikan event `request_received` dan `api_result` muncul dan dapat dicari.
4. Pastikan setiap event memiliki `requestId` server, method, path, status, dan hanya field event yang dikendalikan.
5. Pastikan tidak ada query string, body request/response, identitas pengunjung, email, telepon, booking confirmation code, webhook secret, admin token, atau MCP confirmation token.
6. Pastikan ID request cocok dengan response client dan konteks audit GAS terkait jika baris audit dibuat.
7. Pastikan ingestion akun masih dalam batas Free dan event tersimpan/dapat dicari.
8. Catat tanggal verifikasi, versi Worker, test request ID, dan hasil pass/fail pada change record operasional. Jangan membuat, membatalkan, atau reschedule booking sebagai uji observability.

Batasi akses Cloudflare Observability hanya untuk operator yang memerlukan akses troubleshooting produksi. Jangan mengekspor atau membagikan log mentah di luar kanal operasional yang disetujui.

## Masalah yang sering terjadi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


- `401/403 AUTH_*` dari proxy: admin token tidak ada/tidak valid; GAS adalah otoritas autentikasi.
- `503 SERVICE_UNAVAILABLE`: konfigurasi webhook URL/secret tidak ada atau upstream tidak dapat dijangkau.
- `502 UPSTREAM_ERROR`: GAS mengembalikan payload non-JSON/tidak sesuai.
- Create/cancel/reschedule booking dapat mengembalikan `sideEffects.committed=true` dengan hasil notification dan calendar terpisah. Create melaporkan notifikasi pengunjung/admin terpisah; cancel/reschedule melaporkan notification sebagai satu kanal. Nilai: `ok`, `failed`, atau `skipped`.
- `warnings[]` memakai kode eksplisit seperti `NOTIFICATION_FAILED` dan `CALENDAR_SYNC_FAILED`. Mutasi booking sudah committed ketika warning ini dikembalikan. Perlakukan sebagai rekonsiliasi pasca-commit, bukan booking gagal.

## Pemeriksaan tanpa mengubah data

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


- `GET /api/health`
- `GET /api/config`
- `GET /api/slots?date=YYYY-MM-DD`
- `POST /api/webhook/proxy` dengan `{"action":"get_booking_config"}` (read-only)
- MCP `initialize`, `tools/list`, `get_booking_config`

## Menelusuri catatan audit

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


- Action GAS `get_logs` memerlukan permission admin terautentikasi `audit.view` (read-only).
- Mengembalikan baris sheet Logs dengan filter dan pagination; gunakan `actionFilter` serta pencarian Booking ID untuk memisahkan hasil notifikasi.
- Action notifikasi lifecycle pengunjung meliputi `EMAIL_PENDING_REGISTRATION`, `EMAIL_APPROVAL`, `EMAIL_SCHEDULE_CHANGE`, `EMAIL_CANCELLATION`, `EMAIL_REJECTION`, `EMAIL_REMINDER`, dan `EMAIL_THANK_YOU`.
- Percobaan notifikasi booking admin menggunakan `EMAIL_ADMIN_BOOKING`.
- Detail audit notifikasi berisi channel, provider, template (channel pengunjung), jumlah attempt/failure (channel admin), dan evidence code yang dikendalikan. Tidak berisi alamat penerima, nama pengunjung, subject email, atau exception mentah provider. Booking ID tetap ada di field target terlindungi untuk rekonsiliasi oleh pihak berizin.
- Status `sent` berarti pemanggilan `GmailApp.sendEmail()` selesai tanpa exception dan Gmail menerima permintaan pengiriman. Ini bukan bukti email masuk inbox, dibaca, atau tidak mengalami bounce.
- Jangan ekspos `get_logs` atau sheet Logs melalui endpoint publik.

## Mencocokkan status notifikasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)


1. Mulai dari warning response Worker dan `requestId` canonical; cari baris audit GAS terkait menggunakan Booking ID dan, jika tersedia, request ID.
2. Periksa action notifikasi pengunjung dan admin secara terpisah. `failed` berarti pemanggilan send melempar exception; `skipped` berarti tidak dicoba karena konfigurasi nonaktif atau tidak memenuhi syarat.
3. Jangan mengirim ulang notifikasi secara manual sebelum memeriksa status booking, log, dan kemungkinan email yang sudah terkirim.
4. Catat hasil rekonsiliasi pada kanal operasional yang disetujui tanpa menyalin PII atau secret ke log umum.


