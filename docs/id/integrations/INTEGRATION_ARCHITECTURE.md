# Arsitektur Integrasi

> **Ruang lingkup:** Panduan operator ini mencakup batas layanan, routing Pages ke Worker, koneksi Apps Script, antarmuka REST/MCP, dan tanggung jawab deployment. Untuk struktur source code, state frontend, aturan domain, dan hubungan modul internal, lihat [Arsitektur Aplikasi](../ARCHITECTURE.md).

> Panduan operator untuk memahami hubungan website, gateway Cloudflare, backend Apps Script, penyimpanan Google Sheets, dan client AI. Dokumen ini menjelaskan arsitektur runtime yang digunakan, bukan rancangan lama.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Topologi runtime](#topologi-runtime)
- [Komponen dan tanggung jawab](#komponen-dan-tanggung-jawab)
- [Konfigurasi Pages](#konfigurasi-pages)
- [Konfigurasi Worker](#konfigurasi-worker)
- [REST dan MCP](#rest-dan-mcp)
- [Keamanan dan privasi](#keamanan-dan-privasi)
- [Urutan operasional deployment](#urutan-operasional-deployment)
- [Dokumentasi terkait](#dokumentasi-terkait)

</details>

## Topologi runtime

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



~~~text
Browser pengunjung
  -> Cloudflare Pages (frontend)
  -> Pages Function /api/*
  -> Cloudflare Worker (rans-booking-mcp)
  -> BookingService
  -> Apps Script Web App (/exec)
  -> Google Sheets dan layanan Gmail/Calendar yang dikonfigurasi

Client AI
  -> Cloudflare Worker /mcp (Streamable HTTP)
  -> BookingService yang sama
  -> Apps Script Web App (/exec)
  -> Google Sheets
~~~

Google Sheets melalui Apps Script adalah sumber data produksi. Worker merupakan gateway publik dan tidak menyimpan record booking sebagai sumber utama. REST dan MCP menggunakan BookingService yang sama. Pages Functions menyediakan proxy same-origin bagi browser.

## Komponen dan tanggung jawab

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



| Komponen | Tanggung jawab |
|---|---|
| Frontend React/Vite | Wizard booking publik dan portal admin |
| Cloudflare Pages Functions | Meneruskan request browser /api/* ke Worker |
| Cloudflare Worker | REST gateway, transport MCP, validasi, rate limit, token konfirmasi, sanitasi respons |
| BookingService | Aturan validasi, idempotensi, pemetaan backend, sanitasi output |
| Apps Script Web App | Aturan bisnis, ScriptLock, ledger idempotensi, Google Sheets, RBAC, audit, email dan kalender |
| Google Sheets | Penyimpanan booking, konfigurasi, user, role dan audit |

## Konfigurasi Pages

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Pages Functions membaca variable runtime `RANS_BOOKING_GATEWAY_ORIGIN`. Isi dengan origin Worker saja, misalnya `https://<worker-host>`, tanpa path `/api`, `/mcp`, atau trailing path.

Jika variable kosong, Pages Functions mengembalikan `SERVICE_UNAVAILABLE`. Jika origin menunjuk kembali ke host Pages, request ditolak untuk mencegah proxy loop.

## Konfigurasi Worker

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Variable non-rahasia:

| Nama | Fungsi |
|---|---|
| `RANS_BOOKING_WEBHOOK_URL` | URL Apps Script Web App yang berakhiran `/exec` |
| `RANS_BOOKING_API_BASE` | Fallback REST untuk mode lokal/self-hosted |
| `RANS_BOOKING_ALLOWED_ORIGINS` | Allowlist CORS opsional |

Worker secrets:

| Nama | Fungsi |
|---|---|
| `RANS_BOOKING_WEBHOOK_SECRET` | Secret server-to-server yang harus sama dengan Script Property Apps Script |
| `MCP_CONFIRMATION_SECRET` | Kunci HMAC untuk token konfirmasi MCP, harus stabil antar-deployment |

Atur secret melalui Wrangler atau Cloudflare Dashboard. Jangan simpan secret di `wrangler.jsonc`, Pages build variables, atau variable `VITE_*`.

## REST dan MCP

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Worker menyediakan REST untuk health, konfigurasi publik, slot, booking publik, serta lookup/reschedule/cancel berbasis capability. Endpoint publik tidak menyediakan operasi admin.

Endpoint MCP adalah `/mcp` dengan transport Streamable HTTP. Enam tool yang tersedia:

- `get_booking_config`
- `get_available_slots`
- `create_booking`
- `lookup_booking`
- `reschedule_booking`
- `cancel_booking`

Aksi create, reschedule, dan cancel harus melalui preview terlebih dahulu. Client harus menampilkan detail kepada manusia dan memperoleh persetujuan eksplisit sebelum mengirim ulang argumen identik dengan `confirm: true` dan token yang diterima. Token berlaku lima menit. Cache token terpakai bersifat per-isolate, bukan registry global. Ledger idempotensi Apps Script melindungi mutasi booking dari retry.

## Keamanan dan privasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Lookup, reschedule, dan cancel booking lama memerlukan Booking ID dan Confirmation Code.
- Feed publik dan respons booking disanitasi dengan allowlist.
- Confirmation Code hanya dikembalikan setelah create/replay berhasil dan tidak boleh dicatat dalam log.
- Endpoint admin dan konfigurasi internal tidak diekspos melalui REST/MCP publik.
- Respons Apps Script dinormalisasi; HTML mentah, stack trace, dan secret tidak diteruskan.
- Client REST wajib meminta persetujuan manusia sebelum melakukan mutasi nyata.

## Urutan operasional deployment

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Buat Spreadsheet dan project Apps Script khusus.
2. Generate dan deploy `google-apps-script/Code.gs`.
3. Atur Script Properties termasuk OAuth Client ID, email Super Admin awal, dan webhook secret.
4. Deploy Apps Script Web App dan salin URL `/exec`.
5. Atur variable dan secret Worker, lalu deploy Worker.
6. Atur `RANS_BOOKING_GATEWAY_ORIGIN` pada Pages ke origin Worker.
7. Build/deploy Pages dengan `VITE_GOOGLE_CLIENT_ID` dan konfigurasi frontend yang diperlukan.
8. Verifikasi health, feed publik tanpa PII, server card, daftar tool, dan Google Sign-In admin.

## Dokumentasi terkait

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- [Instalasi & Handover](../INSTALLATION.md)
- [Integrasi AI Agent](../AI_AGENT.md)
- [Server MCP Remote](./MCP_SERVER.md)
- [Keamanan Integrasi](./SECURITY.md)
- [Versi lengkap Bahasa Inggris](../../integrations/INTEGRATION_ARCHITECTURE.md)


