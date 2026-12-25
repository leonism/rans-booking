# FAQ & Troubleshooting — RAnS Booking

Pertanyaan umum dan panduan troubleshooting untuk pengguna **RAnS Booking** (pengunjung publik dan admin/operator).

> [English version](../FAQ.md)

> **Terkait:** pengunjung dapat mengikuti [`USERGUIDE.md`](./USERGUIDE.md); staf dan administrator perlu menggunakan [`ADMIN-GUIDE.md`](./ADMIN-GUIDE.md). Lihat [beranda dokumentasi](./index.md), [Pemecahan Masalah](./TROUBLESHOOTING.md), dan [`DESIGN.md`](./DESIGN.md) untuk aturan UI/aksesibilitas.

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


**Q: Kalender menampilkan angka pada tanggal yang sudah lewat. Apakah itu kuota yang masih tersedia?**  
A: Untuk hari operasional yang sudah lewat, kalender menampilkan **catatan okupansi historis** (x/y) dengan tampilan redup untuk evaluasi, bukan slot yang masih dapat dipesan.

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
A: Tidak. Aksi perubahan status/jadwal admin meminta konfirmasi terlebih dahulu, lalu menyediakan jendela Undo selama 8 detik. Selama jendela ini status, jadwal, dan email belum difinalisasi. Jika Undo dipilih sebelum finalisasi, tidak ada notifikasi yang dikirim. Jika timer habis atau toast ditutup, aksi difinalisasi dan efek email/kalender terkait berjalan satu kali jika diaktifkan dan memenuhi syarat. Jika Undo dilakukan setelah commit dimulai/selesai, sistem memulihkan status/catatan/jadwal sebelumnya dengan `skipNotification` sehingga email tidak dikirim ulang. Sinkronisasi kalender tetap berjalan agar event sesuai dengan booking yang dipulihkan.

**Q: Kalender Google tidak sinkron.**  
A: Cek `calendarSettings.enabled`, izin Calendar pada Apps Script, deployment versi terbaru, dan status sinkron di detail booking. Gunakan **Resync Kalender** (mode webhook) jika tersedia.


**Q: Apakah admin dapat menjadwalkan ulang booking yang sudah berstatus approved?**  
A: Bisa jika toggle **Allow reschedule when Approved** (allowApprovedScheduleEdit) aktif di **System Configuration → Reservation Flow**. Default-nya nonaktif. Sistem tetap memvalidasi slot dan kapasitas. Jika tanggal/waktu tidak berubah, hasilnya unchanged tanpa menulis ulang data, mengirim email, atau membuat log baru. Jika berubah, email perubahan jadwal dan sinkronisasi kalender dapat berjalan sesuai konfigurasi.

**Q: Mengapa reschedule booking pending atau approved gagal?**  
A: Periksa toggle allowPendingScheduleEdit atau allowApprovedScheduleEdit, role/permission, status booking, serta validasi slot tujuan (kapasitas slot/harian, lead time, hari tutup, tanggal blokir, time blocker, atau aturan kebijakan). Jika tanggal dan waktu tidak berubah, sistem dapat menganggapnya unchanged.

**Q: Apakah reschedule mengubah status booking?**  
A: Tidak. Reschedule mengubah tanggal/slot dan mungkin memicu email perubahan jadwal atau sinkronisasi kalender. Status booking tetap sama selama tindakan tersebut valid.

**Q: Apa perbedaan status declined, cancelled, dan no_show?**  
A: declined berarti permintaan ditolak saat peninjauan; cancelled berarti reservasi dibatalkan oleh admin/pengunjung sesuai kebijakan; no_show berarti pengunjung yang sudah disetujui tidak hadir. Ketiganya menutup reservasi tanpa kunjungan selesai, tetapi konteks operasional dan pelaporannya berbeda.

**Q: Kapan saya harus memilih completed dibanding no_show?**  
A: Gunakan completed jika kunjungan benar-benar berlangsung. Gunakan no_show jika pengunjung tidak hadir pada jadwal yang disetujui. Jangan memakai cancelled untuk kasus tidak hadir agar laporan tetap akurat.

**Q: Apakah booking yang sudah ada otomatis dibatalkan ketika tanggal ditutup atau diblokir?**  
A: Tidak. Penutupan/blokir mencegah reservasi baru pada tanggal tersebut, tetapi tidak otomatis membatalkan booking yang sudah ada. Tindak lanjuti booking yang terdampak secara manual jika diperlukan.

**Q: Apakah admin dapat membuat booking di luar aturan publik?**  
A: Bergantung pada konfigurasi pengecualian admin, misalnya override lead time, slot/hari, atau blocked slot. Backend tetap melakukan validasi. Pengecualian hanya berlaku jika secara eksplisit diizinkan konfigurasi.

**Q: Dapatkah saya mengubah nama tampilan atau username sendiri?**  
A: Bisa. Buka **Akses & Peran → Admin Accounts**, temukan baris **Your account**, lalu pilih **Edit profile**. Anda dapat mengubah **Display name** dan **Username** tanpa permission users.edit. Username harus 3–32 karakter, hanya huruf/angka/titik/underscore/hyphen, tanpa spasi, dan harus unik. Perubahan role/status pengguna lain tetap memerlukan permission yang sesuai.

**Q: Kapan fitur Block This Date atau Close This Date digunakan?**  
A: Gunakan untuk penutupan mendadak pada tanggal tertentu saat meninjau hari tersebut di **Calendar & Density → Daily Detail**, misalnya ada kegiatan internal, pemeliharaan, kondisi operasional darurat, atau kebutuhan menahan booking baru. Tindakan ini memblokir tanggal dari reservasi baru. Booking yang sudah ada tidak otomatis dibatalkan dan tanggal dapat dibuka kembali.

**Q: Apa bedanya Block This Date dan Closures & Date Blocks di System Configuration?**  
A: Block This Date di Daily Detail adalah shortcut operasional untuk tanggal yang sedang dipilih, dengan konteks kapasitas dan reservasi aktif. Closures & Date Blocks di **System Configuration → Availability** adalah modul gabungan untuk mengelola (1) tanggal tutup sepanjang hari yang langsung disimpan dan dapat di-undo, serta (2) blokir rentang waktu pada tanggal tertentu yang disimpan bersama konfigurasi. Pola penutupan berulang dikelola terpisah sebagai recurring patterns.

**Q: Mengapa Log Aktivitas menampilkan Automation sebagai aktor?**  
A: Field Aktor mencatat siapa atau apa yang memicu tindakan. Identitas admin yang login muncul jika tindakan dilakukan dari UI. Automation muncul jika pekerjaan terjadwal Apps Script yang menjalankannya, misalnya otomatis menyelesaikan booking approved setelah masa tenggang atau mengirim email terima kasih susulan untuk booking completed yang thankYouSent-nya masih false. Aksi yang sama dapat memiliki aktor berbeda sesuai pemicunya.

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


**Q: Mengapa fitur baru masih menampilkan Unknown action setelah saya memperbarui Code.gs?**  
A: Menempelkan kode di editor Apps Script belum cukup. Jalankan **Deploy → Manage deployments → Edit → New version → Deploy** agar URL /exec menggunakan versi terbaru. Setelah itu, jalankan test ping atau refresh portal admin.

**Q: Mengapa Activity Log kosong atau menampilkan pesan unsupported?**  
A: Server activity log tersedia pada mode webhook/API. Mode browser-local tidak menyimpan audit server. Pada mode webhook/API, hapus filter, perluas rentang tanggal, dan periksa retensi audit (securitySettings.auditRetentionDays).

**Q: Mengapa test email gagal?**  
A: Pastikan backend email Apps Script/Gmail sudah dikonfigurasi dan memiliki izin yang diperlukan. Pada local server mode non-Apps Script, pengiriman test email mungkin tidak didukung. Periksa pesan error, Apps Script execution log, dan konfigurasi penerima admin.

**Q: Apakah email terima kasih selalu dikirim setelah booking selesai?**  
A: Tidak selalu. Email terima kasih bergantung pada konfigurasi notifikasi/otomasi, kelayakan booking, dan flag thankYouSent untuk mencegah duplikasi. Undo yang menggunakan skipNotification juga tidak mengirim ulang email notifikasi.

**Q: Apakah email status selalu dikirim saat status berubah?**  
A: Tidak. Pengiriman bergantung pada event dan konfigurasi. Approval/decline/perubahan jadwal dapat mengirim email sesuai template dan toggle. Status no_show dan cancelled tidak mengirim email status; completed mengirim email terima kasih hanya jika memenuhi syarat dan belum pernah dikirim. Undo menggunakan skipNotification.

**Q: Apakah reminder dikirim tepat pada menit yang ditentukan?**  
A: Reminder diproses oleh trigger otomasi per jam berdasarkan konfigurasi lead time dan jendela eksekusi. Perlakukan sebagai otomasi operasional, bukan jaminan presisi hingga detik.

**Q: Apa fungsi `{{bookingURL}}` di template email?**  
A: Variable ini memasukkan URL booking publik yang dikonfigurasi. Jika kosong, implementasi dapat menggunakan URL fallback. Pastikan URL produksi benar sebelum email dikirim ke pengunjung.

**Q: Apa yang terjadi pada event kalender saat status booking berubah?**  
A: Secara umum, approved atau reschedule dapat membuat/memperbarui event; declined, cancelled, atau no_show dapat menghapus event; completed biasanya mempertahankan event. Perilaku akhir mengikuti konfigurasi kalender dan mode backend.

**Q: Kapan saya perlu menggunakan Resync Calendar?**  
A: Gunakan jika status booking dan event kalender tampak tidak sinkron, misalnya setelah gangguan jaringan, izin, atau deployment. Resync menjalankan ulang siklus kalender untuk booking tersebut pada mode webhook/GAS.

**Q: Apakah perubahan maxVisitorsPerDay atau kuota lain memengaruhi booking yang sudah ada?**  
A: Perubahan konfigurasi memengaruhi validasi/ketersediaan untuk booking baru atau perubahan jadwal berikutnya. Booking yang sudah ada tidak otomatis dibatalkan hanya karena kuota berubah.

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


**Q: Apa perbedaan role Super Admin, Administrator, Booking Manager, dan Viewer?**  
A: Ini adalah role RBAC default. Super Admin memiliki akses penuh termasuk pengelolaan akses. Administrator mengelola operasional/konfigurasi, tetapi bagian Roles & Permissions bersifat read-only. Booking Manager berfokus pada operasional booking. Viewer hanya dapat membaca. Permission akhir ditegakkan backend; UI hanya menyembunyikan atau menonaktifkan tindakan.

**Q: Berapa lama audit log disimpan?**  
A: Mengikuti securitySettings.auditRetentionDays. Nilai 0 berarti disimpan selamanya; nilai di atas 0 memungkinkan pemangkasan otomatis oleh scheduled trigger.

**Q: Apakah saya perlu berhati-hati saat mengekspor CSV?**  
A: Ya. CSV booking/log dapat berisi data operasional atau PII. Simpan hanya di lokasi tepercaya, batasi akses, dan hapus sesuai kebijakan internal organisasi.

## 5. Pencarian global, shortcut, dan aksesibilitas

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Q: Shortcut admin yang tersedia?**  
A: `Ctrl/⌘+K` buka command palette, `/` atau `F` fokus pencarian, `N` booking baru, `R` refresh, `1`–`7` pindah tab, `?` bantuan shortcut, `Esc` tutup dialog/palette.

**Q: Sintaks pencarian global?**  
A: Teks bebas + filter: `status:`, `name:`/`nama:`, `email:`, `wa:`/`whatsapp:`/`phone:`/`telepon:`, `id:`/`booking:`.

**Q: Aksesibilitas apa yang didukung?**  
A: Dialog punya focus trap + Escape + restore focus, kontrol punya focus ring terlihat, status tidak hanya bergantung warna, dan UI menghormati `prefers-reduced-motion`.

**Q: Mengapa shortcut huruf tidak berfungsi saat saya sedang mengetik?**  
A: Ini disengaja. Shortcut satu huruf dinonaktifkan ketika fokus berada di input/textarea/select/contenteditable agar tidak mengganggu pengetikan.

**Q: Apakah dashboard dapat digunakan dengan keyboard?**  
A: Banyak fungsi utama mendukung keyboard: navigasi fokus, shortcut admin, dialog dengan focus trap/Escape, serta kontrol dengan label dan aria-keyshortcuts. Jika menemukan kontrol yang sulit diakses, catat sebagai gap aksesibilitas untuk diperbaiki.

**Q: Apakah status dibedakan hanya dengan warna?**  
A: Tidak. Status ditampilkan dengan label teks dan warna/badge. Ini membantu aksesibilitas dan mengurangi ambiguitas saat melakukan pemindaian cepat.

