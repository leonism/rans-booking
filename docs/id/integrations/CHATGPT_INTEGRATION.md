# Integrasi ChatGPT

> **Untuk operator:** hubungkan ChatGPT atau assistant lain ke layanan RAnS Booking yang sudah di-deploy. Tidak diperlukan pekerjaan Git branch atau pull request. Anda memerlukan endpoint MCP Worker dan akun/workspace ChatGPT yang mendukung koneksi MCP khusus.

Panduan ini menghubungkan ChatGPT atau assistant yang mendukung MCP ke tool publik RAnS Booking yang sudah di-deploy.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Prasyarat](#prasyarat)
- [Endpoint MCP remote](#endpoint-mcp-remote)
- [Tool yang tersedia](#tool-yang-tersedia)
- [Perilaku agent yang wajib](#perilaku-agent-yang-wajib)
- [Verifikasi](#verifikasi)

</details>

## Prasyarat

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- Cloudflare Worker sudah di-deploy dan endpoint MCP remote dapat dijangkau melalui HTTPS.
- Worker variable `RANS_BOOKING_WEBHOOK_URL` menunjuk ke URL Apps Script `/exec` yang benar.
- Worker secret `RANS_BOOKING_WEBHOOK_SECRET` cocok dengan Apps Script Script Property.
- Worker secret `MCP_CONFIRMATION_SECRET` sudah diatur dengan nilai high-entropy yang stabil.
- Apps Script Web App sudah di-deploy dan diotorisasi, dengan Google Sheets sebagai source of truth produksi.

Ikuti [Panduan Instalasi](../INSTALLATION.md) sebelum menghubungkan deployment baru.

## Endpoint MCP remote

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



~~~text
https://<worker-host>/mcp
~~~

Discovery card:

~~~text
https://<worker-host>/.well-known/mcp-server-card
~~~

Untuk deployment Worker RAnS yang saat ini didokumentasikan:

~~~text
https://rans-booking-mcp.gerryleonugroho.workers.dev/mcp
~~~

Konfigurasikan AI client menggunakan remote MCP server dengan transport **Streamable HTTP**. Contoh untuk client yang mendukung Claude CLI:

~~~bash
claude mcp add --transport http rans-booking https://<worker-host>/mcp
claude mcp list
~~~

Untuk ChatGPT, gunakan pengaturan MCP/custom connector yang tersedia pada akun atau workspace Anda, lalu masukkan endpoint Worker. Ketersediaan produk dan tampilan setup dapat berbeda menurut plan/workspace.

## Tool yang tersedia

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



- `get_booking_config`
- `get_available_slots`
- `create_booking`
- `lookup_booking`
- `reschedule_booking`
- `cancel_booking`

Server tidak mengekspos operasi administrator.

## Perilaku agent yang wajib

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



1. Baca konfigurasi publik dan ketersediaan sebelum menyarankan booking.
2. Tampilkan seluruh detail booking kepada manusia sebelum melakukan write.
3. Untuk create, reschedule, dan cancel, panggil tool terlebih dahulu tanpa konfirmasi untuk memperoleh preview.
4. Tampilkan preview dan dapatkan persetujuan eksplisit manusia.
5. Ulangi panggilan yang sama dengan argumen identik, `confirm: true`, dan `confirmationToken` yang dikembalikan.
6. Jangan mengubah field payload antara preview dan konfirmasi. Token kedaluwarsa setelah lima menit.
7. Untuk booking yang sudah ada, minta Booking ID dan Confirmation Code dari manusia. Perlakukan kode tersebut sebagai capability rahasia.
8. Jangan mencatat atau mengulang confirmation code tanpa kebutuhan. Jangan menebak booking ID/kode.

Integrasi REST/OpenAPI juga tersedia melalui endpoint Worker `/api/*` dan `docs/public/openapi.yaml`. Endpoint REST mentah tidak menegakkan alur signed preview-token MCP; client REST harus menegakkan persetujuan manusia sendiri.

## Verifikasi

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Mulai dengan pemeriksaan read-only:

- Worker `GET /api/health` mengembalikan `success: true` dan `mode: "webhook"`.
- MCP server card dapat dimuat.
- MCP `initialize` dan `tools/list` berhasil.
- Tool config dan slot mengembalikan data publik yang disanitasi.
- Mutation preview mengembalikan `requiresConfirmation: true` dan tidak menulis data.
- Respons publik tidak berisi catatan admin, URL/secret webhook, atau PII pengunjung lain yang tidak relevan.

Jangan membuat atau membatalkan booking produksi hanya untuk menguji konektivitas. Gunakan spreadsheet staging dan deployment Apps Script terpisah untuk pengujian write.


