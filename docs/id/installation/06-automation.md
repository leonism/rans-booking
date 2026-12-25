# Fase 6: Otomatisasi dan Pemeliharaan

Fase opsional ini membantu penanggung jawab teknis menerbitkan pembaruan software dengan lebih konsisten serta mencatat lokasi penyimpanan pengaturan dan password penting.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Apakah fase ini wajib?](#apakah-fase-ini-wajib)
- [Sebelum mulai](#sebelum-mulai)
- [Deploy lewat GitHub Actions (opsional)](#deploy-lewat-github-actions-opsional)
- [Lokasi penyimpanan pengaturan penting](#lokasi-penyimpanan-pengaturan-penting)
- [Periksa hasil Fase 6](#periksa-hasil-fase-6)
- [Langkah berikutnya](#langkah-berikutnya)

</details>

## Apakah fase ini wajib?

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Tidak. Jika tujuan Anda hanya mulai menggunakan RAnS Booking, Anda dapat berhenti setelah Fase 5. Website dan sistem booking tidak memerlukan GitHub Actions agar dapat berjalan.

Fase ini ditujukan bagi penanggung jawab teknis yang akan memperbarui dan menerbitkan ulang software di kemudian hari. **GitHub Actions** adalah layanan otomatisasi yang dapat menjalankan proses deployment setelah izin dan kredensial yang diperlukan diatur.

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Selesaikan Fase 5 dan pastikan sistem inti sudah berjalan. Anda juga perlu mengetahui akun Google dan Cloudflare milik organisasi yang mengelola deployment.

## Deploy lewat GitHub Actions (opsional)

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Repository menyediakan:
- `.github/workflows/validate.yml`: validasi CI, tanpa deployment produksi.
- `.github/workflows/deploy-worker.yml`: deploy Worker pada push tertentu ke `main`.
- `.github/workflows/deploy-cloudflare.yml`: deployment Pages manual.

Lanjutkan hanya jika Anda bertanggung jawab atas pemeliharaan teknis dan memiliki izin membuat kredensial API Cloudflare. **API token** adalah password yang memungkinkan GitHub menjalankan tindakan deployment tertentu pada akun Cloudflare Anda. Berikan hanya izin yang diperlukan seperti di bawah ini.

Sebelum mengatur workflow secrets:

1. Di Cloudflare Dashboard, buka **My Profile -> API Tokens -> Create Token -> Create Custom Token**.
2. Tambahkan permission level akun **Cloudflare Workers Scripts: Edit**, **Cloudflare Pages: Edit**, dan **Account Settings: Read**. Batasi resource account pada akun yang meng-host instalasi ini.
3. Buat token dan salin sekali. Simpan di password manager. Jangan tempelkan ke file repository atau chat.
4. Temukan **Account ID** Cloudflare pada halaman ringkasan akun atau halaman overview project Pages/Workers.
5. Di GitHub, buka **Settings -> Environments** dan buat environment bernama `production` jika belum ada.
6. Buka **Environment secrets and variables**, tambahkan `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID`, lalu tambahkan `VITE_GOOGLE_CLIENT_ID` dan `VITE_WEBHOOK_URL` sebagai environment variable atau secret untuk build Pages.
7. Jika workflow menggunakan repository-level secrets, tambahkan di **Settings -> Secrets and variables -> Actions**. Untuk deployment produksi, utamakan kredensial yang dibatasi pada environment.

Cloudflare token adalah kredensial deployment, bukan Worker runtime secret. Worker runtime secret `RANS_BOOKING_WEBHOOK_SECRET` dan `MCP_CONFIRMATION_SECRET` tetap diatur melalui Wrangler pada bagian 7.

Atur GitHub `production` environment dengan:
- `CLOUDFLARE_API_TOKEN`: Cloudflare API token dengan izin deployment Workers Scripts dan Pages yang diperlukan.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `VITE_GOOGLE_CLIENT_ID`: OAuth Client ID publik untuk build frontend.
- `VITE_WEBHOOK_URL`: URL Apps Script `/exec` untuk mengisi konfigurasi frontend.

Variable build opsional termasuk `VITE_POSTHOG_KEY`, `VITE_SENTRY_DSN` dan `VITE_POSTHOG_HOST`. Worker secrets diatur langsung pada Worker melalui Wrangler, bukan pada build frontend Pages. Jangan gunakan `VITE_*` untuk secret.

Workflow Worker hanya deploy dari `main`. PR yang menargetkan `dev` tidak men-deploy Worker atau Pages.

## Lokasi penyimpanan pengaturan penting

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Tabel berikut merupakan referensi teknis bagi orang yang memelihara instalasi. Anda tidak perlu menghafal semua nama ini. Hal yang penting adalah membedakan kode pengenal dan alamat publik dari password rahasia.

| Nilai | Diatur di | Fungsi |
|---|---|---|
| `VITE_GOOGLE_CLIENT_ID` | Pages build env / GitHub Actions | OAuth Client ID publik browser |
| `VITE_WEBHOOK_URL` | Pages build env / GitHub Actions | Mengisi konfigurasi koneksi frontend dengan URL Apps Script |
| `GOOGLE_OAUTH_CLIENT_ID` | Apps Script Script Properties | Memverifikasi audience Google ID token |
| `BOOTSTRAP_SUPERADMIN_EMAIL` | Apps Script Script Properties | Akun admin awal |
| `RANS_BOOKING_WEBHOOK_SECRET` | Apps Script Script Properties dan Worker secret | Autentikasi POST Worker-ke-GAS |
| `MCP_CONFIRMATION_SECRET` | Worker secret | Menandatangani token konfirmasi preview MCP |
| `RANS_BOOKING_WEBHOOK_URL` | Variable `wrangler.jsonc` Worker | URL upstream Apps Script `/exec` |
| `RANS_BOOKING_GATEWAY_ORIGIN` | Variable runtime Pages | Origin Worker untuk Pages Functions |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions secret / Wrangler login | Autentikasi deployment |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions secret | Identitas akun Cloudflare |

Jangan menaruh secret di Git, dokumentasi, bundle frontend, browser storage, atau pesan support. Rotasi secret yang bocor di semua sistem penyimpan nilainya, lalu deploy/restart service terkait.

## Periksa hasil Fase 6

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Jika otomatisasi deployment diaktifkan, GitHub production environment harus berisi kredensial deployment Cloudflare dan pengaturan build publik yang diperlukan. Jika tidak menggunakan deployment otomatis, catat siapa pemilik akun Cloudflare dan Google, di mana password rahasia disimpan, serta siapa yang bertanggung jawab atas pembaruan berikutnya.

## Langkah berikutnya

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Untuk booking berbantuan AI, lanjutkan ke [Integrasi AI Agent](/id/AI_AGENT). Untuk operasional harian, gunakan [Panduan Operasional](/id/OPERATION-RUNBOOK).


