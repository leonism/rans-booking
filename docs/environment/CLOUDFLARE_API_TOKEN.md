# CLOUDFLARE_API_TOKEN

## English

**Purpose:** GitHub Actions deployment credential used by Wrangler to deploy Pages and the Booking Worker. It is not an application runtime secret.

**Create it:** Cloudflare Dashboard → My Profile → API Tokens → Create Token → Create Custom Token. Grant Workers Scripts: Edit, Pages: Edit, and Account Settings: Read on the Cloudflare account hosting this installation. Restrict the token to that account.

**Configure it:** Copy once and store in a password manager. GitHub repository → Settings → Environments → production → Environment secrets and variables → Add secret. Name: CLOUDFLARE_API_TOKEN. Workflows read secrets.CLOUDFLARE_API_TOKEN.

**Verify and protect:** Run an approved deployment and confirm Wrangler authentication. Never place this value in .env, wrangler.jsonc, VITE_* variables, logs, screenshots, or chat. If exposed, revoke it, create a replacement, update the GitHub environment secret, and redeploy.

## Bahasa Indonesia

**Fungsi:** Kredensial deployment GitHub Actions untuk autentikasi Wrangler saat deploy Pages dan Booking Worker. Bukan secret runtime aplikasi.

**Buat:** Cloudflare Dashboard → My Profile → API Tokens → Create Token → Create Custom Token. Berikan izin Workers Scripts: Edit, Pages: Edit, dan Account Settings: Read pada akun Cloudflare pemilik instalasi. Batasi token pada akun tersebut.

**Pasang:** Salin satu kali dan simpan di password manager. GitHub repository → Settings → Environments → production → Environment secrets and variables → Add secret. Nama: CLOUDFLARE_API_TOKEN. Workflow membaca secrets.CLOUDFLARE_API_TOKEN.

**Verifikasi dan keamanan:** Jalankan deployment yang disetujui dan pastikan autentikasi Wrangler berhasil. Jangan simpan di .env, wrangler.jsonc, VITE_*, log, screenshot, atau chat. Jika bocor, cabut, buat pengganti, perbarui GitHub secret, lalu deploy kembali.
