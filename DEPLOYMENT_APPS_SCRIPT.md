# Panduan Deploy Google Apps Script (`Code.gs`) ke Produksi via GitHub

File sumber Google Apps Script untuk sistem reservasi **Rumah Anak Surga (RAnS) Semarang** tersimpan di direktori:
```
/google-apps-script/
├── Code.gs                   <- Logika backend, webhook doGet/doPost, Gmail, dan Calendar
├── appsscript.json           <- Manifest Google Apps Script (Timezone WIB, OAuth scopes)
└── .clasp.json.example       <- Contoh konfigurasi Google Clasp CLI
```

Tersedia **dua metode** untuk mendeploy `Code.gs` ke produksi:
- **Metode A (Rekomendasi)**: Otomatisasi CI/CD via **GitHub Actions** menggunakan Google Clasp.
- **Metode B (Cepat 1 Menit)**: Copy-Paste manual langsung ke editor Google Sheets tanpa setup CI/CD.

---

## METODE A: Deploy Otomatis via GitHub Actions (CI/CD)

Alur kerja GitHub Actions telah disiapkan di file:
`/.github/workflows/deploy-apps-script.yml`

Setiap kali Anda melakukan `git push` ke branch `main`, GitHub Actions akan secara otomatis mengompilasi, mendorong kode, dan membuat versi deployment baru di Google Apps Script.

### Langkah-langkah Persiapan:

### 1. Buat Proyek Google Apps Script Baru
1. Buka Google Spreadsheet baru (atau spreadsheet yang sudah ada untuk Rumah Anak Surga).
2. Klik menu **Extensions (Ekstensi)** &rarr; **Apps Script**.
3. Di Apps Script Editor, buka menu **Project Settings (Ikon Gerigi)** di sebelah kiri.
4. Salin **Script ID** (berupa string acak panjang, contoh: `1B720Vxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`).
5. Pastikan **Google Apps Script API** diaktifkan pada akun Google Anda:
   - Kunjungi [https://script.google.com/home/usersettings](https://script.google.com/home/usersettings)
   - Ubah toggle **Google Apps Script API** menjadi **ON**.

### 2. Dapatkan Kredensial Login Clasp (Satu Kali Saja)
Di komputer/laptop lokal Anda:
```bash
# 1. Install clasp secara global atau via npx
npx @google/clasp login
```
Perintah ini akan membuka browser untuk login ke akun Google pengurus Rumah Anak Surga. Setelah berhasil login, file token akan otomatis tersimpan di komputer Anda di path:
- **macOS / Linux**: `~/.clasprc.json`
- **Windows**: `C:\Users\<NamaUser>\.clasprc.json`

Buka file `~/.clasprc.json` tersebut dan salin seluruh isinya.

### 3. Masukkan Rahasia ke GitHub Repository (GitHub Secrets)
1. Buka repositori GitHub proyek Anda di browser.
2. Masuk ke **Settings** &rarr; **Secrets and variables** &rarr; **Actions**.
3. Klik tombol **New repository secret** dan tambahkan dua variabel berikut:

| Nama Secret | Nilai (Value) |
|---|---|
| `SCRIPT_ID` | Tempelkan **Script ID** dari Langkah 1. |
| `CLASPRC_JSON_SECRET` | Tempelkan seluruh isi file JSON dari `~/.clasprc.json` (Langkah 2). |

### 4. Push ke GitHub!
Sekarang setiap kali Anda mengubah file di folder `google-apps-script/`:
```bash
git add google-apps-script/
git commit -m "Update Apps Script notification templates"
git push origin main
```
GitHub Actions akan otomatis mengeksekusi pipeline:
1. Menginstal `@google/clasp`
2. Mengautentikasi ke Google Cloud
3. Menjalankan `clasp push --force`
4. Menjalankan `clasp deploy` ke Web App produksi!

---

## METODE B: Deploy Cepat Manual via Google Spreadsheet (1 Menit)

Jika Anda belum ingin mengatur GitHub Secrets, Anda dapat mendeploy secara instan langsung dari antarmuka Google:

1. Buka Google Spreadsheet Rumah Anak Surga.
2. Klik menu **Extensions (Ekstensi)** &rarr; **Apps Script**.
3. Hapus kode default di file `Code.gs`.
4. Buka file `/google-apps-script/Code.gs` di repositori ini (atau klik tombol **"Salin Seluruh Kode"** di Portal Pengurus aplikasi ini pada tab *Google Sheets & Apps Script*), lalu **Paste** ke editor.
5. Jalankan fungsi `initialSetup()` satu kali dari tombol **Run (Jalankan)** di bagian atas untuk menginisialisasi nama kolom dan trigger harian otomatis.
6. Klik tombol **Deploy (Terapkan)** di pojok kanan atas &rarr; **New deployment (Deployment baru)**:
   - Pilih jenis: **Web app**.
   - Description: `Rumah Anak Surga Booking API v1`.
   - Execute as: **Me** (Akun Google pengurus).
   - Who has access: **Anyone** (Siapa saja).
7. Salin **Web App URL** (berakhiran `/exec`) dan tempelkan ke **Portal Pengurus &rarr; Google Sheets &rarr; URL Webhook**.
8. Klik tombol **"Uji Koneksi (Test Ping)"** untuk memastikan integrasi aktif.

---

## Verifikasi & Pengujian Integrasi
Setelah terdeploy, spreadsheet akan secara otomatis:
- Mencatat setiap reservasi baru dari publik ke tab **Bookings**.
- Mengirimkan email konfirmasi HTML resmi berlogo Rumah Anak Surga ke calon pengunjung.
- Mengirimkan notifikasi email ke pengurus panti.
- Mengirimkan reminder H-1 pada jam 08:00 pagi secara otomatis via cron trigger.
- Menyinkronkan pembaruan status (Disetujui / Ditolak / Selesai) secara dua arah.
