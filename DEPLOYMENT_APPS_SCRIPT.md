# Panduan Lengkap & Solusi Masalah Deployment `Code.gs`

Jika Anda mengalami masalah saat deploy:
1. **GitHub CI/CD tidak memperbarui `Code.gs` di konsol Google Apps Script**, atau
2. **Muncul pesan error saat mencoba deploy manual di konsol Google Apps Script**,

Berikut adalah penyebab utama dan solusi langkah demi langkah:

---

## PENYEBAB & SOLUSI

### Masalah 1: Mengapa `Code.gs` di Google Script Console Tidak Terupdate via GitHub?
GitHub Actions menggunakan tool resmi Google bernama **Clasp** (`@google/clasp`). Kode tidak terupdate karena 3 hal berikut:
1. **Google Apps Script API belum diaktifkan di akun Google Anda**:
   - Buka: [https://script.google.com/home/usersettings](https://script.google.com/home/usersettings)
   - Pastikan toggle **Google Apps Script API** berada di posisi **ON**. (Secara default Google mematikannya).
2. **GitHub Repository Secrets belum disetel**:
   - Buka repositori GitHub Anda &rarr; **Settings** &rarr; **Secrets and variables** &rarr; **Actions**.
   - Harus ada dua secret:
     - `SCRIPT_ID`: ID proyek Apps Script Anda (dari Project Settings di konsol).
     - `CLASPRC_JSON_SECRET`: Isi file token JSON dari komputer setelah menjalankan `npx @google/clasp login`.
     *(Jika secret ini belum ada, workflow GitHub akan berhenti dan kode di konsol Google tidak akan berubah).*
3. **Branch Git Anda bernama `master`**:
   - Workflow telah kami perbarui di `.github/workflows/deploy-apps-script.yml` agar otomatis mendukung branch `main` maupun `master`.

---

### Masalah 2: Mengapa Muncul Error Saat Deploy Manual di Google Script Console?
Ada 3 penyebab umum saat mencoba deploy di konsol Google:
1. **Lupa Menekan Simpan (Ctrl+S / Cmd+S)**:
   - Jika Anda menempelkan kode ke editor tetapi **belum menekan tombol Simpan** (ikon disket), Google akan mencoba mendeploy kode lama yang masih kosong (`myFunction`), sehingga muncul pesan error: *"You need to implement doGet() or doPost() before deploying as a web app"*.
2. **Izin Akses (Authorization) Belum Diberikan**:
   - Google Apps Script membutuhkan izin untuk menulis ke Spreadsheet, mengirim email via Gmail, dan membuat jadwal di Google Calendar.
   - Solusi: Di baris menu atas Apps Script, pilih fungsi `testRun` (atau `initialSetup`), lalu klik **Run (Jalankan)**.
   - Klik **Review Permissions** &rarr; Pilih Akun Google Anda &rarr; Klik **Advanced (Lanjutan)** &rarr; Klik **Go to ... (unsafe)** &rarr; Klik **Allow (Izinkan)**.
3. **Script Standalone vs Container-Bound**:
   - Jika Anda membuat project di `script.google.com` (bukan dari menu Extensions di dalam Spreadsheet), perintah `SpreadsheetApp.getActiveSpreadsheet()` akan menghasilkan `null`.
   - **Solusi**: Di file `Code.gs` terbaru kami, kami telah menambahkan variabel `SPREADSHEET_ID` di baris atas dan fungsi `getSpreadsheet()`. Anda cukup memasukkan ID spreadsheet Anda jika menggunakan script standalone.

---

## CARA TERCEPAT 60 DETIK YANG DIJAMIN 100% BERHASIL

Ikuti 5 langkah ini untuk langsung mengaktifkan sistem:

1. **Buka Google Spreadsheet**:
   - Buka [Google Sheets](https://sheets.new) di akun Google pengurus Rumah Anak Surga.
   - Klik menu **Extensions (Ekstensi)** &rarr; **Apps Script**.

2. **Paste Kode Terbaru**:
   - Buka menu **Portal Pengurus &rarr; Google Sheets & Apps Script** di aplikasi ini (atau buka file `/google-apps-script/Code.gs`).
   - Klik tombol **"Salin Seluruh Kode"**.
   - Hapus semua isi default di editor Apps Script, lalu **Paste**.
   - Tekan **Ctrl+S** (atau **Cmd+S** di Mac) untuk **MENYIMPAN** file.

3. **Beri Izin (Authorization)**:
   - Di dropdown fungsi di atas (sebelah tombol Debug), pilih `testRun`.
   - Klik **Run (Jalankan)**.
   - Saat pop-up izin muncul: Klik **Review Permissions** &rarr; Pilih akun Google &rarr; Klik **Advanced** &rarr; Klik **Go to Rumah Anak Surga (unsafe)** &rarr; Klik **Allow**.
   - Tab *Bookings*, *Settings*, dan *ActivityLogs* akan otomatis dibuat di Spreadsheet Anda!

4. **Deploy Sebagai Web App**:
   - Klik tombol biru **Deploy (Terapkan)** di pojok kanan atas &rarr; **New deployment (Deployment baru)**.
   - Klik ikon gerigi &rarr; Pilih **Web app**.
   - **Description**: `RAnS Booking API`.
   - **Execute as**: `Me` (Akun Google pengurus).
   - **Who has access**: `Anyone` (Siapa saja).
   - Klik **Deploy**.

5. **Hubungkan ke Aplikasi**:
   - Salin **Web App URL** yang berakhiran `/exec`.
   - Buka aplikasi ini &rarr; **Portal Pengurus** &rarr; Tab **Google Sheets & Apps Script**.
   - Tempelkan URL tersebut ke kolom **URL Webhook**, lalu klik **Uji Koneksi (Test Ping)** dan **Simpan URL**.

Selesai! Sekarang formulir publik, email konfirmasi, dan Google Calendar sudah terhubung sepenuhnya.
