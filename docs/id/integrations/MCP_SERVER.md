# Server MCP Remote

Server MCP remote berjalan pada Cloudflare Worker dengan transport Streamable HTTP. Endpoint koneksi adalah:

~~~text
https://<worker-host>/mcp
~~~

Server menyediakan enam tool publik: membaca konfigurasi, membaca slot, membuat booking, lookup booking, menjadwal ulang, dan membatalkan booking. Tidak ada tool admin publik.

## Alur konfirmasi mutasi

1. Panggil tool create/reschedule/cancel tanpa konfirmasi untuk memperoleh preview.
2. Tampilkan detail perubahan kepada pengguna.
3. Minta persetujuan eksplisit.
4. Setelah disetujui, ulangi tool dengan argumen identik, `confirm: true`, dan `confirmationToken`.
5. Jangan mengubah argumen setelah token diterbitkan. Token berlaku lima menit.

Lookup, reschedule, dan cancel memerlukan Booking ID serta Confirmation Code. Perlakukan Confirmation Code sebagai rahasia. Secret Worker `MCP_CONFIRMATION_SECRET` harus stabil antar-deployment.

Untuk konfigurasi lengkap, lihat [Instalasi & Handover](../INSTALLATION.md), [Arsitektur Integrasi](./INTEGRATION_ARCHITECTURE.md), dan [panduan MCP lengkap berbahasa Inggris](../../integrations/MCP_SERVER.md).
