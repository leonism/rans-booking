# Integrasi ChatGPT

ChatGPT dapat menggunakan RAnS Booking melalui koneksi MCP remote jika fitur konektor MCP tersedia pada akun dan workspace yang digunakan.

## Endpoint

Gunakan URL MCP Worker:

~~~text
https://<worker-host>/mcp
~~~

Pilih koneksi MCP remote dengan transport Streamable HTTP. Setelah terhubung, periksa bahwa tool publik berikut terdeteksi: `get_booking_config`, `get_available_slots`, `create_booking`, `lookup_booking`, `reschedule_booking`, dan `cancel_booking`.

## Batas keamanan

- Mulai dengan membaca konfigurasi dan slot.
- Sebelum create, reschedule, atau cancel, tampilkan ringkasan lengkap kepada pengguna.
- Dapatkan persetujuan eksplisit sebelum mengirim konfirmasi.
- Untuk booking lama, minta Booking ID dan Confirmation Code dari pemilik booking.
- Jangan meminta atau menggunakan kredensial admin melalui MCP publik.

Ketersediaan UI konektor dapat berbeda menurut plan dan kebijakan workspace. Lihat [Server MCP Remote](./MCP_SERVER.md) dan [panduan ChatGPT lengkap berbahasa Inggris](../../integrations/CHATGPT_INTEGRATION.md).
