# FAQ & Troubleshooting — RAnS Booking

Pertanyaan umum dan panduan troubleshooting untuk pengguna **RAnS Booking** (pengunjung publik dan admin/operator).

> **Terkait:** pengunjung dapat mengikuti [`USERGUIDE.md`](./USERGUIDE.md); staf dan administrator perlu menggunakan [`ADMIN-GUIDE.md`](./ADMIN-GUIDE.md). Lihat [`README.md`](./README) untuk ringkasan proyek dan [`DESIGN.md`](./DESIGN.md) untuk aturan UI/aksesibilitas.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Untuk pengunjung](#1-untuk-pengunjung)
- [2. Untuk admin/operator](#2-untuk-adminoperator)
- [3. Konfigurasi, email, kalender, dan integrasi](#3-konfigurasi-email-kalender-dan-integrasi)
- [4. Keamanan, akses, dan privasi](#4-keamanan-akses-dan-privasi)
- [5. Pencarian global, shortcut, dan aksesibilitas](#5-pencarian-global-shortcut-dan-aksesibilitas)

</details>

---

> **Catatan:** Jawaban di bawah mencerminkan perilaku aplikasi saat ini. Jika berbeda, cek mode [backend](./GLOSSARY.md#backend) (webhook/API/local), konfigurasi aktif, dan versi [Apps Script](./GLOSSARY.md#apps-script-gas) yang di-deploy.

> [!TIP]
> Triage cepat: periksa Pages `GET /api/health`, pastikan `RANS_BOOKING_GATEWAY_ORIGIN` menunjuk ke Worker yang benar, lalu cek mode upstream Worker dan `ping_test`/`version` Apps Script. Banyak masalah berasal dari deployment lama atau variable environment yang salah.

## 1. Untuk pengunjung

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Q: Kenapa saya tidak bisa memilih tanggal atau slot waktu?**  
A: [Slot](./GLOSSARY.md#slot) bisa tidak tersedia karena tanggal sudah lewat, hari tutup, tanggal diblokir (eksplisit/berulang), kapasitas slot/harian penuh, waktu masuk jam istirahat/break/blokir, syarat lead-time belum terpenuhi, atau bentrok dengan aturan **Hari Event Khusus**. Untuk event `full_day`, seluruh tanggal dipakai tujuan event; untuk `time_window`, hanya rentang waktu event yang dipakai dan tujuan normal masih bisa booking di luar rentang itu.

**Q: Slot tadi terlihat tersedia, tapi saat submit jadi tidak bisa?**  
A: Ketersediaan divalidasi ulang saat submit/reschedule. Slot bisa saja baru diambil pengunjung lain, atau aturan/kapasitas berubah. Pilih slot lain; data yang sudah diisi biasanya tetap ada.

**Q: Status booking saya artinya apa?**  
A: Jika mode persetujuan manual aktif, request biasanya masuk `pending` sampai ditinjau admin. Jika auto-confirm aktif atau syarat auto-approve terpenuhi, booking bisa langsung `approved`.

**Q: Kenapa booking saya langsung “Disetujui”?**  
A: Status awal bergantung mode persetujuan dan aturan auto-approve.

**Q: Saya tidak menerima email.**  
A: Pastikan email benar, cek spam/promotions, tunggu sebentar. Pengiriman email bergantung konfigurasi notifikasi backend, izin Gmail/Apps Script, dan mode [deployment](./GLOSSARY.md#deploy--deployment) aktif.

**Q: Bisa ubah jadwal setelah submit?**  
A: Bisa, **jika self-service publik aktif dan kebijakan mengizinkan**. Buka **Kelola Reservasi** di `/` atau layar sukses, lalu masukkan **[Booking ID](./GLOSSARY.md#booking-id)** dan **[Kode Konfirmasi](./GLOSSARY.md#confirmation-code)**. Status `pending`/`approved` bisa reschedule (jika diizinkan). Status final (`completed`/`declined`/`cancelled`/`no_show`) tidak bisa reschedule lewat self-service.

**Q: Reschedule mengubah Booking ID atau Kode Konfirmasi?**  
A: Tidak. Tanggal/slot berubah, tapi Booking ID dan Kode Konfirmasi tetap sama.

**Q: Bedanya Booking ID dan Kode Konfirmasi?**  
A: Booking ID adalah identitas reservasi (untuk referensi/komunikasi). Kode Konfirmasi adalah kode verifikasi untuk self-service publik; keduanya dipakai saat membuka **Kelola Reservasi**.

**Q: Kode Konfirmasi hilang. Bagaimana?**  
A: Cek email konfirmasi, screenshot, atau catatan pribadi dari layar sukses. Jika tidak ada, hubungi operator RAnS dengan Booking ID dan identitas yang sesuai untuk verifikasi manual.

**Q: Kenapa tidak bisa batal/reschedule lewat Kelola Reservasi?**  
A: Penyebab umum: self-service dinonaktifkan; aksi dimatikan kebijakan admin (`publicCancelEnabled` / `publicRescheduleEnabled`); status booking tidak memenuhi syarat; atau kombinasi Booking ID + Kode Konfirmasi tidak cocok. Untuk reschedule, slot tujuan juga harus tersedia dan lolos validasi kapasitas.

**Q: Bisa buat lebih dari satu booking?**  
A: Bisa. Setiap submit membuat reservasi baru dengan Booking ID dan Kode Konfirmasi berbeda.

**Q: Bisa buat reservasi baru dari booking yang sudah selesai?**  
A: Ya. Jika booking `completed` dibuka di Kelola Reservasi (saat self-service aktif), sistem menampilkan CTA buat reservasi baru.

**Q: Salah isi nama/email/WhatsApp/jumlah tamu. Bagaimana?**  
A: Self-service publik saat ini fokus pada cek/batal/reschedule (sesuai kebijakan). Untuk koreksi data yang tidak tersedia di self-service, hubungi operator RAnS dengan Booking ID dan data yang benar.

**Q: Masih boleh datang kalau belum terima email approval?**  
A: Ikuti status resmi reservasi. Jika masih `pending`, tunggu keputusan operator. Cek layar sukses, folder spam, dan hubungi operator dengan Booking ID jika perlu klarifikasi.

**Q: Apa itu Hari Event Khusus?**  
A: Tanggal yang dikonfigurasi untuk tujuan event/festif tertentu (mis. hari jadi RAnS, Maulid Nabi, Idul Fitri). Mode `full_day` menutup tujuan normal sepanjang hari dan mengunci wizard ke tujuan event; mode `time_window` hanya mereservasi rentang waktu event, tujuan normal tetap bisa booking di luar rentang itu.

## 2. Untuk admin/operator

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Q: Tidak bisa login / sesi cepat habis.**  
A: Pastikan login dengan akun Google yang diprovinsi di **Akses & Peran** dan aktif. Cek `VITE_GOOGLE_CLIENT_ID`/`GOOGLE_OAUTH_CLIENT_ID`, authorized JavaScript origins, koneksi webhook/backend, dan versi Apps Script yang di-deploy. Sesi bisa berakhir karena expiry (`securitySettings.sessionTimeoutHours`), logout, suspend, perubahan role/permission, atau pencabutan sesi admin.

**Q: Data tidak sinkron / ada error sinkronisasi.**  
A: Klik **Refresh**. Pada mode webhook, cek URL [`/exec`](./GLOSSARY.md#web-app-exec-url), status deployment Apps Script, izin script, dan konektivitas. Mode [Webhook](./GLOSSARY.md#webhook) tidak otomatis fallback ke local mode agar data tidak stale.

**Q: Config tersimpan tapi tidak muncul di perangkat lain.**  
A: Pastikan pesan simpan mengonfirmasi tersimpan ke tujuan yang benar (mis. Google Spreadsheet), bukan peringatan "belum terverifikasi". Simpan ulang setelah koneksi/deploy diperbaiki. Perubahan kode Apps Script butuh deploy versi baru.

**Q: Kenapa saya tidak bisa approve/ubah booking?**  
A: Cek status booking, izin role Anda, dan validasi slot/kapasitas/aturan. Beberapa aksi hanya valid untuk status tertentu.

**Q: Undo/Urungkan tidak mengirim notifikasi lagi?**  
A: Benar. Undo memulihkan status+catatan admin dan memakai `skipNotification` agar aksi notifikasi tidak terkirim ulang; sinkronisasi kalender tetap berjalan.

**Q: Kalender Google tidak sinkron.**  
A: Cek `calendarSettings.enabled`, izin Calendar pada Apps Script, deployment versi terbaru, dan status sinkron di detail booking. Gunakan **Resync Kalender** (mode webhook) jika tersedia.

### Kenapa `npm run dev` menampilkan/mengubah data Google Sheet asli?

Karena data mode dipilih saat **runtime**, bukan oleh `npm run dev`. Jika `VITE_WEBHOOK_URL` atau webhook URL tersimpan di `rans-config` menunjuk ke Apps Script `/exec` asli, request frontend memakai backend webhook terkonfigurasi. Di produksi, browser memanggil Pages Function same-origin yang mem-proxy ke Worker; Worker mengautentikasi dengan webhook secret Apps Script sebelum meneruskan request ke GAS. Konfigurasi live tetap dapat membaca/menulis Sheet produksi.

Untuk sandbox terisolasi:
- kosongkan `VITE_WEBHOOK_URL` lalu restart dev;
- hapus webhook URL tersimpan di `/buna` (atau hapus `rans-config`);
- pastikan request ke `/api/*` (Local API, in-memory/ephemeral) atau mode browser-local;
- untuk uji webhook aman, pakai deployment Apps Script staging + Sheet uji terpisah.

Lihat Data modes in root `README.md` (section 5) dan [Architecture](./ARCHITECTURE.md#3-runtime-topology-the-three-data-modes).

## 3. Konfigurasi, email, kalender, dan integrasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Q: Email tidak terkirim.**  
A: Cek toggle notifikasi, template event, penerima, alamat email tujuan, izin Gmail/MailApp, kuota, dan log aktivitas/error. Jalankan test email dari tab Email (butuh izin).

**Q: Webhook test gagal / ping tidak cocok.**  
A: Pastikan URL `/exec` benar, deployment web app aktif (**Execute as: Me**, akses sesuai setup), dan versi terbaru. Simpan/paste kode saja tidak memperbarui deployment `/exec`.

**Q: Perbedaan mode webhook / API / local?**  
A: `webhook` = Google Sheets + Apps Script (durable, produksi). `api` = Express lokal/self-hosted in-memory. `local` = browser-local demo.

## 4. Keamanan, akses, dan privasi

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Q: Siapa yang bisa lihat data pengunjung?**  
A: Data sensitif (nama/email/WhatsApp/catatan) hanya untuk admin terautentikasi dengan izin yang sesuai. Feed publik disanitasi (hanya data kapasitas/slot).

**Q: Apakah browser-local aman untuk produksi?**  
A: Tidak. Browser-local hanya demo/lokal, bukan batas keamanan produksi. Gunakan Google Sign-In + Pages/Worker gateway + Apps Script webhook di produksi.

**Q: Bagaimana cara audit perubahan?**  
A: Gunakan **Log Aktivitas** (filter aktor/aksi/outcome/target/tanggal) dan ekspor CSV jika perlu.

**Q: Di mana melihat progres/riwayat status booking?**  
A: Buka detail booking di **Reservasi**. Bagian **Status Progress** menampilkan timeline (registrasi + setiap perubahan status) dengan waktu, aktor, dan cara perubahan (`Manual`, `Otomatis`, atau `Publik`). Event yang sama juga tercatat di **Log Aktivitas**. Data lama sebelum fitur ini bisa memiliki metadata terbatas.

## 5. Pencarian global, shortcut, dan aksesibilitas

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Q: Shortcut admin yang tersedia?**  
A: `Ctrl/⌘+K` buka command palette, `/` atau `F` fokus pencarian, `N` booking baru, `R` refresh, `1`–`7` pindah tab, `?` bantuan shortcut, `Esc` tutup dialog/palette.

**Q: Sintaks pencarian global?**  
A: Teks bebas + filter: `status:`, `name:`/`nama:`, `email:`, `wa:`/`whatsapp:`/`phone:`/`telepon:`, `id:`/`booking:`.

**Q: Aksesibilitas apa yang didukung?**  
A: Dialog punya focus trap + Escape + restore focus, kontrol punya focus ring terlihat, status tidak hanya bergantung warna, dan UI menghormati `prefers-reduced-motion`.
