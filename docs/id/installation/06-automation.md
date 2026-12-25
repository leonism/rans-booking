# Fase 6: Otomatisasi dan Pemeliharaan

Buat proses deployment lebih konsisten dan catat lokasi penyimpanan konfigurasi serta kepemilikan kredensial. Fase ini opsional agar sistem inti dapat berjalan, tetapi disarankan sebelum serah terima.

## Sebelum mulai

Selesaikan Fase 5 dan pastikan sistem inti sudah berjalan. Anda juga perlu mengetahui akun Google dan Cloudflare milik organisasi yang mengelola deployment.

## 11. Deploy lewat GitHub Actions (opsional)

Repository menyediakan:
- `.github/workflows/validate.yml`: validasi CI, tanpa deployment produksi.
- `.github/workflows/deploy-worker.yml`: deploy Worker pada push tertentu ke `main`.
- `.github/workflows/deploy-cloudflare.yml`: deployment Pages manual.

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

## 12. Pengelolaan konfigurasi dan secret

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

## Selesai jika

Semua langkah pada fase ini sudah selesai dan hasilnya sudah diverifikasi.

## Langkah berikutnya

Untuk booking berbantuan AI, lanjutkan ke [Integrasi AI Agent](/id/AI_AGENT). Untuk operasional harian, gunakan [Panduan Operasional](/id/OPERATION-RUNBOOK).
