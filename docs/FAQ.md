# FAQ & Pemecahan Masalah — Rans Booking

Kumpulan pertanyaan umum dan pemecahan masalah untuk pengguna **Rans Booking** (publik dan admin/pengurus).

> **Terkait:** lihat [`users-guide.md`](./users-guide.md) untuk panduan langkah demi langkah, [`README.md`](../README.md) untuk operasi/deployment, dan [`DESIGN.md`](./DESIGN.md) untuk aturan UI/aksesibilitas.

## Daftar Isi

- [1. Untuk pengunjung](#1-untuk-pengunjung)
- [2. Untuk admin/pengurus](#2-untuk-adminpengurus)
- [3. Konfigurasi, email, kalender, dan integrasi](#3-konfigurasi-email-kalender-dan-integrasi)
- [4. Keamanan, akses, dan privasi](#4-keamanan-akses-dan-privasi)
- [5. Pencarian global, pintasan, dan aksesibilitas](#5-pencarian-global-pintasan-dan-aksesibilitas)

---

> **Catatan:** Jawaban di bawah mengikuti perilaku aplikasi saat ini. Jika perilaku Anda berbeda, periksa mode backend (webhook/API/local), konfigurasi aktif, dan versi deployment Apps Script.

## 1. Untuk pengunjung

```mermaid
flowchart TD
  A[Masalah pengunjung] --> B{Jenis}
  B -->|Tidak bisa pilih slot| C[Cek tanggal tutup/blokir<br/>kuota, lead time, jeda]
  B -->|Belum dapat email| D[Cek spam, email benar<br/>toggle notifikasi, log]
  B -->|Ingin ubah/batal| E{Self-service aktif & eligible?}
  E -- Ya --> F[Gunakan Kelola Reservasi<br/>Booking ID + Kode Konfirmasi]
  E -- Tidak --> G[Hubungi pengurus RAnS<br/>dengan Booking ID]
  B -->|Kode konfirmasi hilang| H[Cek email/screenshot<br/>atau verifikasi manual via pengurus]
```

**Q: Kenapa tanggal/slot tidak bisa dipilih?**  
A: Slot bisa tidak tersedia karena tanggal lewat, hari tutup, tanggal diblokir (eksplisit/berulang), kuota slot/harian penuh, waktu jeda/istirahat/blokir waktu, atau belum memenuhi batas waktu pemesanan (lead time). Coba tanggal/jam lain.

**Q: Kenapa slot yang tadi terlihat tersedia tiba-tiba tidak bisa dipilih saat submit?**  
A: Ketersediaan divalidasi ulang saat submit/reschedule. Slot bisa baru saja terisi pengunjung lain, atau aturan/kapasitas berubah. Pilih slot lain yang masih tersedia; data yang sudah diisi biasanya tetap ada.

**Q: Saya sudah kirim formulir, apa artinya status saya?**  
A: Jika mode persetujuan manual, permintaan biasanya berstatus *menunggu* (`pending`) hingga ditinjau pengurus. Jika auto-confirm aktif atau syarat auto-approve terpenuhi, reservasi bisa langsung `approved`. Cek layar sukses dan email/notifikasi yang dikonfigurasi.

**Q: Kenapa status saya langsung “Disetujui”, padahal saya mengira akan menunggu?**  
A: Status awal bergantung pada mode persetujuan dan aturan auto-approve. Mode `auto_confirm` atau kondisi auto-approve yang terpenuhi dapat langsung menyetujui reservasi; selain itu reservasi masuk `pending`.

**Q: Saya tidak menerima email.**  
A: Pastikan alamat email benar, cek folder spam/promosi, dan tunggu beberapa saat. Pengiriman email bergantung pada konfigurasi backend/notifikasi event, izin Gmail/Apps Script, dan mode deployment yang aktif.

**Q: Bisakah saya mengubah jadwal setelah mengirim?**  
A: Bisa, **jika fitur self-service publik aktif dan kebijakan mengizinkan**. Buka **Kelola Reservasi** di halaman `/` atau layar sukses, lalu masukkan **ID Reservasi** dan **Kode Konfirmasi**.

- **Status `pending` atau `approved`:** dapat diubah jadwalnya lewat self-service jika admin mengaktifkan **Layanan Mandiri Publik** (`publicSelfServiceEnabled`) dan mengizinkan **ubah jadwal publik** (`publicRescheduleEnabled`).
- **Status `completed` / `declined` / `cancelled` / `no_show`:** tidak dapat diubah jadwal lewat self-service. Untuk booking selesai, sistem menampilkan CTA untuk membuat reservasi baru.
- **Tetap divalidasi:** slot baru harus tersedia dan lolos validasi kapasitas/aturan publik.

> **Default:** Layanan Mandiri Publik nonaktif secara bawaan. Jika fitur tidak tersedia, hubungi pengurus RAnS (WhatsApp/kontak resmi) dengan menyebutkan Booking ID.

**Q: Apakah mengubah jadwal akan mengubah Booking ID atau Kode Konfirmasi?**  
A: Tidak. Reschedule memperbarui tanggal/slot kunjungan, tetapi Booking ID dan Kode Konfirmasi tetap sama.

**Q: Apa bedanya Booking ID dan Kode Konfirmasi?**  
A: **Booking ID** adalah identitas reservasi (untuk referensi/komunikasi). **Kode Konfirmasi** adalah kode verifikasi untuk layanan mandiri publik; gunakan keduanya saat membuka **Kelola Reservasi**. Simpan keduanya dari layar sukses.

**Q: Saya kehilangan Kode Konfirmasi. Bagaimana cara mengelola reservasi?**  
A: Cek email konfirmasi, screenshot, atau catatan pribadi dari layar sukses. Jika tidak tersedia, hubungi pengurus RAnS dengan Booking ID dan identitas yang sesuai untuk verifikasi manual.

**Q: Kenapa saya tidak bisa membatalkan/mengubah jadwal lewat Kelola Reservasi?**  
A: Penyebab umum: layanan mandiri publik nonaktif; aksi tersebut dinonaktifkan oleh kebijakan admin (`publicCancelEnabled` / `publicRescheduleEnabled`); status booking tidak memenuhi syarat (mis. sudah `completed`, `declined`, `cancelled`, atau `no_show`); atau kombinasi Booking ID + Kode Konfirmasi tidak cocok. Untuk reschedule, slot tujuan juga harus masih tersedia dan lolos validasi kapasitas.

**Q: Bisakah saya memesan lebih dari satu kunjungan?**  
A: Bisa. Setiap pengajuan membuat reservasi baru dengan Booking ID dan Kode Konfirmasi berbeda. Simpan kode masing-masing reservasi agar bisa dikelola terpisah.

**Q: Bisakah saya membuat reservasi baru dari booking yang sudah selesai?**  
A: Ya. Jika Anda membuka booking `completed` di Kelola Reservasi (saat self-service aktif), sistem menampilkan CTA untuk membuat reservasi baru. Anda juga bisa langsung membuat reservasi baru dari halaman `/`.

**Q: Saya salah isi nama/email/WhatsApp/jumlah rombongan. Apa yang harus dilakukan?**  
A: Self-service publik saat ini difokuskan pada lookup/cancel/reschedule (sesuai kebijakan). Untuk koreksi data identitas atau detail lain yang tidak tersedia di self-service, hubungi pengurus RAnS dengan Booking ID dan informasi yang benar.

**Q: Apakah saya tetap bisa datang jika belum menerima email persetujuan?**  
A: Ikuti status resmi reservasi Anda. Jika status masih `pending`, tunggu keputusan pengurus. Cek layar sukses, folder spam, dan hubungi pengurus dengan Booking ID jika perlu klarifikasi.

## 2. Untuk admin/pengurus

```mermaid
flowchart TD
  A[Masalah admin] --> B{Kategori}
  B -->|Login/akses| C{Gejala}
  C -->|Tidak bisa login Google| C1[Cek akun diprovinsi/aktif<br/>Cek OAuth Client ID & origin]
  C -->|403/izin ditolak| C2[Cek role/permission<br/>Hubungi Super Admin]
  B -->|Operasional booking| D{Gejala}
  D -->|Tidak bisa approve/edit| D1[Cek status, permission,<br/>slot/capacity/rule]
  D -->|Perlu batalkan aksi| D2[Gunakan Urungkan/Undo<br/>jika toast tersedia]
  B -->|Data/config| E{Gejala}
  E -->|Config tidak tersimpan| E1[Cek pesan save verified<br/>Cek webhook/koneksi]
  E -->|Data beda perangkat| E2[Cek webhook URL sama<br/>mode bukan local]
```

**Q: Tidak bisa login / sesi habis terus.**  
A: Pastikan Anda login dengan akun Google yang sudah diprovinsi di **Akses & Peran** dan berstatus aktif. Periksa `VITE_GOOGLE_CLIENT_ID`/`GOOGLE_OAUTH_CLIENT_ID`, authorized JavaScript origins, koneksi webhook/backend, dan versi deployment Apps Script. Sesi bisa berakhir karena kedaluwarsa (`securitySettings.sessionTimeoutHours`), logout, suspend, perubahan role/permission, atau revokasi sesi oleh admin. Jika memakai legacy key bridge, pastikan bridge memang diaktifkan sementara.

**Q: Data tidak sinkron atau muncul pesan error sinkronisasi.**  
A: Klik **Segarkan**. Jika mode webhook, periksa URL `/exec`, status deployment Apps Script, izin script, dan konektivitas. Mode webhook tidak otomatis jatuh ke mode lokal untuk mencegah data usang.

**Q: Sudah klik simpan konfigurasi tapi perubahan tidak terlihat di perangkat lain.**  
A: Pastikan pesan simpan menyatakan tersimpan ke tujuan yang benar (mis. Google Spreadsheet) dan bukan peringatan "belum terverifikasi". Simpan ulang setelah masalah koneksi/deploy diperbaiki. Perlu diingat, perubahan kode Apps Script mengharuskan deploy versi baru.

**Q: Kalender menampilkan angka pada tanggal lampau, apakah itu kuota tersedia?**  
A: Untuk hari operasional yang sudah lewat, kalender menampilkan **rekaman okupansi historis** (`x/y`) dengan gaya muted untuk evaluasi performa, bukan slot yang masih bisa dipesan.

**Q: Tombol/aksi tertentu tidak muncul pada reservasi.**  
A: Aksi bergantung pada status reservasi, peran, dan konfigurasi. Contoh: setujui/tolak hanya untuk `pending`; ubah jadwal `pending` memerlukan `allowPendingScheduleEdit`; ubah jadwal `approved` memerlukan `allowApprovedScheduleEdit`; akun **viewer** tidak bisa melakukan aksi tulis. Buka detail reservasi untuk konteks lengkap.

**Q: Apakah admin bisa mengubah jadwal reservasi yang sudah disetujui (`approved`)?**  
A: Bisa, **jika** toggle **Izinkan ubah jadwal saat Disetujui** (`allowApprovedScheduleEdit`) aktif di **Konfigurasi Sistem → Alur Reservasi**. Default-nya nonaktif. Saat reschedule, sistem tetap memvalidasi slot/kapasitas; jika tanggal/jam tidak berubah, sistem mengembalikan `unchanged` tanpa menulis ulang/email/log. Jika berubah, email perubahan jadwal dan sinkron kalender dapat berjalan sesuai konfigurasi.

**Q: Kenapa reschedule `pending` atau `approved` gagal?**  
A: Periksa toggle yang relevan (`allowPendingScheduleEdit` / `allowApprovedScheduleEdit`), peran owner, status booking, dan validasi slot tujuan (kapasitas slot/harian, lead time, hari tutup, tanggal diblokir, blokir waktu, atau aturan kebijakan). Jika tidak ada perubahan tanggal/jam, UI/backend dapat memperlakukan sebagai unchanged.

**Q: Apakah mengubah jadwal mengubah status reservasi?**  
A: Tidak. Reschedule mengubah tanggal/slot (dan dapat memicu email perubahan jadwal/sinkron kalender), tetapi status booking tetap pada status saat itu selama aksi valid.

**Q: Apakah Urungkan (Undo) mengirim ulang email ke pengunjung?**  
A: Tidak. Undo memulihkan status dan `adminNotes` sebelumnya dengan `skipNotification`, sehingga email notifikasi tidak dikirim ulang. Sinkronisasi kalender tetap berjalan agar status kalender sesuai dengan status booking yang dipulihkan.

**Q: Apa bedanya `declined`, `cancelled`, dan `no_show`?**  
A: `declined` = permohonan ditolak saat review; `cancelled` = reservasi dibatalkan (oleh admin/pengunjung sesuai kebijakan); `no_show` = tamu disetujui tetapi tidak hadir. Ketiganya menutup reservasi tanpa kunjungan selesai, tetapi konteks operasional dan pelaporannya berbeda.

**Q: Kapan sebaiknya menandai `completed` vs `no_show`?**  
A: Gunakan `completed` jika kunjungan terlaksana. Gunakan `no_show` jika tamu tidak hadir pada jadwal yang disetujui. Hindari menandai `cancelled` untuk kasus tidak hadir agar laporan tetap akurat.

**Q: Apakah booking yang sudah ada ikut batal saat tanggal ditutup/diblokir?**  
A: Tidak. Menutup tanggal/blokir tanggal mencegah reservasi baru pada tanggal tersebut, tetapi booking existing tidak otomatis dibatalkan. Tindak lanjuti booking existing secara manual jika diperlukan.

**Q: Bisakah admin membuat booking di luar aturan publik?**  
A: Tergantung konfigurasi pengecualian admin (mis. lead time/slot/day override, blocked-slot override) dan aturan yang masih berlaku. Backend tetap memvalidasi; pengecualian hanya berlaku jika secara eksplisit diizinkan oleh konfigurasi.

**Q: Mengapa tombol simpan/ubah status/tambah akun tidak bisa ditekan?**  
A: Akun Anda mungkin tidak memiliki permission RBAC yang diperlukan (mis. role Viewer atau custom role terbatas). UI menyembunyikan/menonaktifkan aksi berdasarkan permission, tetapi backend tetap menjadi otoritas dan akan menolak permintaan tanpa permission. Hubungi Super Admin untuk penyesuaian role/permission.

**Q: Bisakah saya mengubah nama tampilan/username saya sendiri?**  
A: Bisa. Di **Akses & Peran → Akun Admin**, cari baris **Akun Anda** lalu klik **Edit profil**. Anda dapat mengubah **Nama tampilan** dan **Username** tanpa permission `users.edit`. Username wajib 3–32 karakter, hanya huruf/angka/titik (`.`)/underscore (`_`)/strip (`-`), tanpa spasi, dan harus unik. Perubahan role/status/user lain tetap memerlukan permission admin yang sesuai.

**Q: Kapan "Blokir Tanggal Ini" / "Tutup Jadwal Tanggal Ini" berguna?**  
A: Gunakan untuk penutupan ad-hoc pada tanggal tertentu saat Anda sedang meninjau hari itu di **Kalender & Kepadatan → Rincian Harian**. Contoh: kegiatan internal mendadak, maintenance, darurat operasional, atau kebutuhan menahan reservasi baru pada tanggal spesifik. Aksi ini menambahkan blokir tanggal eksplisit sehingga tanggal tidak bisa dipilih untuk reservasi baru; reservasi yang sudah ada tidak otomatis dibatalkan dan bisa dibuka kembali kapan saja.

**Q: Apa bedanya "Blokir Tanggal Ini" dengan "Penutupan & Blokir Tanggal" di Konfigurasi Sistem?**  
A: Keduanya terkait blokir tanggal eksplisit, tetapi alur kerjanya berbeda. **Blokir Tanggal Ini** di Rincian Harian adalah pintasan operasional cepat untuk tanggal yang sedang dipilih (konteks kapasitas/reservasi aktif terlihat). **Penutupan & Blokir Tanggal** di **Konfigurasi Sistem → Ketersediaan** adalah modul gabungan untuk mengelola: (1) tanggal ditutup penuh hari (simpan langsung, bisa undo), dan (2) blokir rentang jam pada tanggal tertentu (draft, disimpan saat Simpan Konfigurasi). Pola tutup berulang tetap dikelola terpisah sebagai konteks/pola berulang.

## 3. Konfigurasi, email, kalender, dan integrasi

```mermaid
flowchart TD
  A[Masalah config/integrasi] --> B{Jenis}
  B -->|Config save| C[Pastikan pesan tersimpan & terverifikasi<br/>Jangan tutup tab saat menyimpan]
  B -->|Email| D{Gejala}
  D -->|Email tidak terkirim| D1[Cek toggle notifikasi/event<br/>Template & Gmail permission<br/>ErrorLogs/Execution log]
  D -->|Undo kirim email lagi| D2[Undo pakai skipNotification<br/>email tidak dikirim ulang]
  B -->|Kalender| E[Cek sinkronisasi kalender aktif<br/>Gunakan Resync Kalender<br/>Cek Calendar ID/izin]
  B -->|Webhook/Sheets| F[Gunakan URL /exec<br/>Deploy New version setelah update Code.gs]
```

**Q: Kenapa setelah update `Code.gs` fitur baru tetap “Action tidak dikenal”?**  
A: Menempel kode ke editor Apps Script saja belum cukup. Anda harus **Deploy → Manage deployments → Edit → New version → Deploy** agar URL `/exec` menjalankan versi terbaru. Setelah itu, lakukan test ping/refresh admin.

**Q: Apa bedanya mode Webhook, Local API, dan Browser-local?**  
A: **Webhook** = data persisten di Google Sheets/Apps Script (disarankan produksi). **Local API** = server lokal Express, data in-memory (hilang saat restart). **Browser-local** = data di browser perangkat; tidak cocok untuk produksi multi-perangkat dan tidak memiliki audit trail server.

**Q: Kenapa Log Aktivitas kosong atau menyatakan tidak didukung?**  
A: Log aktivitas server tersedia di mode webhook/API. Mode browser-local tidak menyimpan audit server. Pada mode webhook/API, kosongkan filter, perluas rentang tanggal, dan periksa retensi audit (`securitySettings.auditRetentionDays`).

**Q: Email test gagal.**  
A: Pastikan backend email (Apps Script/Gmail) terkonfigurasi dan memiliki izin yang diperlukan. Pada mode server lokal non-Apps Script, pengiriman email test dapat tidak didukung. Periksa juga pesan error, log eksekusi Apps Script, dan konfigurasi penerima admin.

**Q: Apakah email thank-you selalu terkirim saat booking completed?**  
A: Tidak selalu. Thank-you bergantung pada konfigurasi notifikasi/otomasi, eligibility, dan flag `thankYouSent` untuk mencegah duplikasi. Undo yang memicu `skipNotification` juga tidak mengirim ulang email notifikasi.

**Q: Apakah email status selalu terkirim saat status berubah?**  
A: Tidak selalu. Tergantung event/konfigurasi: approval/decline/schedule change dapat mengirim email sesuai template/toggle; `no_show` dan `cancelled` tidak mengirim email status; completed mengirim thank-you hanya jika eligible dan belum terkirim; undo memakai `skipNotification`.

**Q: Apakah pengingat (reminder) dikirim tepat di menit yang sama?**  
A: Reminder diproses oleh trigger otomatis (per jam) sesuai konfigurasi lead time dan jendela eksekusi. Perlakukan ini sebagai otomatisasi operasional, bukan jaminan presisi detik.

**Q: Apa itu `{{bookingURL}}` di template email?**  
A: Variabel untuk menyisipkan URL booking publik yang dikonfigurasi. Jika kosong, sistem dapat memakai fallback default sesuai implementasi. Pastikan URL produksi benar sebelum mengirim email ke pengunjung.

**Q: Apa yang terjadi pada event kalender saat status booking berubah?**  
A: Secara umum: `approved`/reschedule dapat membuat atau memperbarui event; `declined`/`cancelled`/`no_show` dapat menghapus event; `completed` biasanya mempertahankan event. Perilaku akhir mengikuti konfigurasi kalender dan mode backend.

**Q: Kenapa “Resync Kalender” diperlukan?**  
A: Gunakan jika status booking dan event kalender terlihat tidak sinkron (mis. setelah gangguan jaringan, izin, atau masalah deploy). Resync menjalankan ulang lifecycle kalender untuk booking tersebut (mode webhook/GAS).

**Q: Apakah perubahan `maxVisitorsPerDay` atau kuota lain memengaruhi booking yang sudah ada?**  
A: Perubahan konfigurasi memengaruhi validasi/ketersediaan untuk booking baru atau perubahan jadwal berikutnya. Booking existing tidak otomatis dibatalkan hanya karena kuota berubah.

## 4. Keamanan, akses, dan privasi

```mermaid
flowchart TD
  A[Masalah akses/keamanan] --> B{Gejala}
  B -->|Tidak bisa login| C[Cek akun diprovinsi/aktif<br/>OAuth Client ID & origin<br/>Webhook/backend]
  B -->|Sesi cepat habis| D[Cek sessionTimeoutHours<br/>logout/suspend/perubahan role<br/>revokasi sesi]
  B -->|Aksi ditolak 403| E[Cek permission role<br/>Backend enforcement adalah sumber kebenaran]
  B -->|Khawatir privasi data| F[PII publik disanitasi<br/>Ekspor CSV hanya ke lokasi tepercaya<br/>Audit retention sesuai konfigurasi]
```

**Q: Bagaimana login admin bekerja?**  
A: Admin login menggunakan **Google Sign-In**. Backend memverifikasi Google ID token dan memetakan email ke akun `AdminUsers` yang aktif. Browser menyimpan token sesi aplikasi (bukan password Google); sesi dapat kedaluwarsa sesuai `securitySettings.sessionTimeoutHours` dan dicabut saat logout/suspensi/perubahan role/perizinan.

**Q: Apa bedanya Super Admin, Administrator, Booking Manager, dan Viewer?**  
A: Ini peran bawaan RBAC. **Super Admin** punya akses penuh termasuk manajemen akses. **Administrator** mengelola operasional/config tapi Peran & Izin bersifat baca-saja. **Booking Manager** fokus operasi booking. **Viewer** baca-saja. Izin akhir tetap ditegakkan backend; UI hanya menyembunyikan/menonaktifkan aksi.

**Q: Apakah data pengunjung terlihat di halaman publik?**  
A: Data publik disanitasi untuk kebutuhan ketersediaan/operasional publik. PII lengkap (detail kontak/admin notes penuh, dll.) hanya tersedia melalui akses admin yang terautentikasi.

**Q: Berapa lama log audit disimpan?**  
A: Tergantung `securitySettings.auditRetentionDays`. Nilai `0` berarti simpan selamanya; nilai > 0 memungkinkan pemangkasan otomatis oleh trigger terjadwal.

**Q: Apakah saya perlu berhati-hati saat mengekspor CSV?**  
A: Ya. CSV booking/log dapat berisi data operasional atau PII. Simpan hanya di lokasi tepercaya, batasi akses, dan hapus sesuai kebijakan internal organisasi.

## 5. Pencarian global, pintasan, dan aksesibilitas

```mermaid
flowchart TD
  A[Butuh cari/navigasi cepat] --> B{Kebutuhan}
  B -->|Cari booking/entitas| C[Ctrl/Cmd+K atau / atau F<br/>Gunakan filter: status:, email:, wa:, id:]
  B -->|Shortcut tidak jalan| D[Pastikan fokus tidak di input/textarea/select<br/>Cek dialog/palette sedang terbuka]
  B -->|Aksesibilitas keyboard| E[Tab/Shift+Tab, Esc, Enter/Space<br/>Dialog focus trap, skip link, aria labels]
```

**Q: Bagaimana cara cepat mencari booking tanpa scroll tabel?**  
A: Gunakan `Ctrl/⌘+K` atau `/`/`F` untuk membuka pencarian global. Anda bisa mencari nama, email, WhatsApp, ID, atau memakai filter seperti `leo status:selesai`, `email:budi`, `wa:0812`.

**Q: Kenapa shortcut huruf tidak bekerja saat saya mengetik?**  
A: Ini perilaku yang disengaja. Pintasan huruf tunggal dinonaktifkan saat fokus berada di input/textarea/select/contenteditable agar tidak mengganggu pengetikan.

**Q: Apakah dashboard bisa dipakai dengan keyboard?**  
A: Banyak fungsi utama mendukung keyboard: navigasi fokus, shortcut admin, dialog dengan focus trap/Escape, dan kontrol dengan label/`aria-keyshortcuts`. Jika menemukan kontrol yang sulit diakses, catat sebagai gap aksesibilitas untuk diperbaiki.

**Q: Apakah status hanya dibedakan dengan warna?**  
A: Tidak. Status ditampilkan dengan label teks dan warna/badge. Ini membantu aksesibilitas dan mengurangi ambiguitas saat membaca cepat.

---

---

**Q: Apa itu Hari Acara Khusus?**  
A: Hari Acara Khusus adalah tanggal yang ditutup untuk tujuan kunjungan biasa, tetapi tetap dibuka untuk pendaftaran acara/festif tertentu (mis. HUT RAnS, Maulid Nabi, Lebaran). Di wizard publik, tanggal ini ditandai sebagai acara; saat dipilih, tujuan kunjungan dikunci ke tujuan acara tersebut. Admin mengelola hari acara di **Konfigurasi Sistem > Ketersediaan > Hari Acara Khusus**.
