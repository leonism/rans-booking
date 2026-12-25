# CLOUDFLARE_ACCOUNT_ID

**Fungsi:** Mengidentifikasi akun Cloudflare pemilik project Pages dan Worker agar Wrangler melakukan deployment ke akun yang benar.

**Cara memperoleh:** Cloudflare Dashboard → pilih akun → salin Account ID dari overview akun atau project Pages/Workers. Jangan tertukar dengan Zone ID atau project ID.

**Cara memasang:** GitHub repository → Settings → Environments → production → Environment secrets and variables → Add secret. Nama `CLOUDFLARE_ACCOUNT_ID`, lalu masukkan Account ID. Workflow membaca `secrets.CLOUDFLARE_ACCOUNT_ID`.

**Verifikasi:** Cocokkan dengan akun yang dipilih di Cloudflare Dashboard. Nilai yang tidak cocok dapat menggagalkan deployment atau mengarah ke akun lain. ID ini bukan pengganti `CLOUDFLARE_API_TOKEN`.
