# RAnS Booking — Panduan Deployment & Operasi

![Rumah Anak Surga (RAnS)](/assets/img/rans-booking.png)

**RAnS Booking** adalah sistem reservasi kunjungan dan operasional untuk [**Rumah Anak Surga (RAnS) Semarang**](https://www.rumahanaksurga.com/?ref=rans-booking-system), rumah pengasuhan bayi dan balita terlantar. Sistem ini memberi cara yang sederhana dan hormat bagi keluarga, komunitas, dan donatur untuk merencanakan kunjungan, sekaligus membantu tim RAnS mengoordinasikan jadwal dengan rutinitas harian anak.

Sistem ini menggabungkan pengalaman booking publik dengan portal admin untuk operasi harian. Pengunjung dapat cek ketersediaan, kirim permintaan reservasi, dan menerima detail konfirmasi yang jelas. Admin dapat meninjau booking, mengelola kapasitas dan pengecualian kalender, mengirim notifikasi, serta menjaga jejak audit aktivitas operasional.

Dibangun sebagai SPA React TypeScript yang ringan, RAnS Booking dirancang dengan overhead operasional rendah: backend Google Sheets + Google Apps Script menyediakan penyimpanan durable, email, dan otomatisasi kalender, dengan mode Express lokal/self-hosted opsional untuk pengembangan.

- [RAnS Booking System Design System](https://www.figma.com/deck/A5koY0Sz5pVCui59ywL2zw/RAnS-Booking-%E2%80%94-Design-System?node-id=0-1&t=sbFU0uQG5TZNGuZB-1)
- [RAnS Booking System Adoption Kit](https://www.figma.com/deck/wef6spHvWPHgQhzPXCjUxI/RAnS-Booking-Management-System?node-id=0-1&t=jTVjSU4quxDqDNID-1)
- [Dokumentasi RAnS Booking](https://rans-booking.pages.dev/docs/)
- [Diagram Alur RAnS Booking](https://www.figma.com/board/QcSlMww5QAONUVjNjflELG/RAnS-Booking---Visitor-to-Thank-You-Workflow?node-id=0-1&p=f&t=NBfd0VayGuRwIYIP-0)

| Entry point | URL |
| --- | --- |
| Wizard booking publik | `/` |
| Portal admin ("Portal Pengurus / Buna") | `/buna/` |
| Backend durable | Google Sheets + Google Apps Script |
| Backend self-hosted opsional | Express 5 (`server.ts`) |

Konvensi desain/UI didokumentasikan terpisah di [`docs/DESIGN.md`](./DESIGN.md).

## Ringkasan fitur

### Publik (`/`)
- Wizard 4 langkah: Identitas Diri → Jadwal & Slot → Rencana Kunjungan → Konfirmasi.
- Validasi langsung, ketersediaan live, layar sukses dengan Booking ID + Kode Konfirmasi, link Google Calendar, unduhan `.ics`, dan pesan WhatsApp siap kirim.
- Self-service publik opsional: cek/batal/reschedule dengan Booking ID + Kode Konfirmasi.

### Admin (`/buna/`)
- **Google Sign-In + RBAC** (tanpa password aplikasi; izin ditegakkan backend). Peran bawaan: Super Admin, Administrator, Booking Manager, Viewer.
- **8 tab admin**: Daftar Reservasi, Kalender & Kepadatan, Template Email Notifikasi, Log Aktivitas, Akses & Peran, Konfigurasi Sistem, Google Sheets & Script, Profil.
- **Akses & Peran**: kelola user/role/izin/sesi. Baris user menampilkan avatar unggahan (fallback inisial). User bisa ubah Nama tampilan, Username, dan avatar sendiri.
- **Operasi booking**: approve/decline/complete/no-show/cancel/reschedule, detail modal, status sync kalender, resync manual (webhook), buat booking manual, undo dengan `skipNotification`.
- **Kalender & kapasitas**: Bulan/Minggu/Agenda, ambang kapasitas, breakdown slot, blokir/buka blokir tanggal.
- **Pencarian global / command palette** (`Ctrl/⌘+K`, `/`, `F`) + pintasan keyboard.
- **Config & template**: simpan config dengan verifikasi baca-ulang, editor/preview/test email, ekspor CSV.
- **Audit trail**: ActivityLogs dengan aktor/target/nilai lama-baru/request/outcome; perubahan status booking dicatat (siapa/kapan/manual/otomatis/publik) dan tampil sebagai riwayat progres status di detail booking.

### Otomasi backend (Apps Script)
- Email konfirmasi/approval/penolakan/perubahan jadwal/pembatalan/pengingat/terima kasih (sesuai konfigurasi).
- Sinkronisasi Google Calendar untuk booking approved.
- Trigger hourly: reminder, auto-complete, thank-you catch-up, SLA pending, digest admin opsional, pruning audit log.

## Mode data

| Urutan | Mode | Dipilih saat | Penyimpanan |
| --- | --- | --- | --- |
| 1 | **Google Sheets** (`webhook`) | `googleSheetWebhookUrl` terisi | Google Sheets, Gmail, Calendar |
| 2 | **Local API** (`api`) | Tanpa webhook URL dan `GET /api/health` merespons | Memori Express (hilang saat restart) |
| 3 | **Browser-local** (`local`) | Tidak ada keduanya | `localStorage` / `sessionStorage` |

## Mulai cepat

```bash
npm install
npm run dev
```

- App: <http://localhost:3000>
- Admin: <http://localhost:3000/buna/>

Untuk deployment, kontrak API, arsitektur, auth, dan troubleshooting lengkap, lihat:
- [Instalasi & Handover](./INSTALLATION.md)
- [Panduan Pengguna](./USERGUIDE.md)
- [Referensi API](./API.md)
- [Arsitektur](./ARCHITECTURE.md)
- [Autentikasi & Akses](./AUTHENTICATION.md)
- [FAQ](./FAQ.md)

> Catatan: halaman ini adalah ringkasan berbahasa Indonesia. Untuk detail teknis/deployment paling lengkap, lihat juga [README (English)](../README.md).
