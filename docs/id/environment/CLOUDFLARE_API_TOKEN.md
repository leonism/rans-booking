# CLOUDFLARE_API_TOKEN

**Fungsi:** Kredensial deployment GitHub Actions untuk autentikasi Wrangler saat deploy Pages dan Booking Worker. Bukan secret runtime aplikasi.

**Buat:** Cloudflare Dashboard → My Profile → API Tokens → Create Token → Create Custom Token. Berikan izin Workers Scripts: Edit, Pages: Edit, dan Account Settings: Read pada akun Cloudflare pemilik instalasi. Batasi token pada akun tersebut.

**Pasang:** Simpan di password manager. GitHub repository → Settings → Environments → production → Environment secrets and variables → Add secret. Nama: `CLOUDFLARE_API_TOKEN`. Workflow membaca `secrets.CLOUDFLARE_API_TOKEN`.

**Verifikasi dan keamanan:** Jalankan deployment yang disetujui dan pastikan autentikasi Wrangler berhasil. Jangan simpan di `.env`, `wrangler.jsonc`, `VITE_*`, log, screenshot, atau chat. Jika bocor, cabut, buat pengganti, perbarui GitHub secret, lalu deploy kembali.
