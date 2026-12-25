# CLOUDFLARE_ACCOUNT_ID

## English

**Purpose:** Identifies the Cloudflare account that owns the Pages project and Worker. Wrangler uses it to target the intended account.

**Find it:** Cloudflare Dashboard → select the account → copy Account ID from the account overview or Pages/Workers project overview. Do not confuse it with a Zone ID or project ID.

**Configure it:** GitHub repository → Settings → Environments → production → Environment secrets and variables → Add secret. Name it CLOUDFLARE_ACCOUNT_ID and paste the Account ID. Workflows read secrets.CLOUDFLARE_ACCOUNT_ID.

**Verify:** Compare it with the account selected in Cloudflare Dashboard. A mismatch can fail deployment or target another account. This identifier is not a replacement for CLOUDFLARE_API_TOKEN.

## Bahasa Indonesia

**Fungsi:** Mengidentifikasi akun Cloudflare pemilik project Pages dan Worker agar Wrangler melakukan deployment ke akun yang benar.

**Cara memperoleh:** Cloudflare Dashboard → pilih akun → salin Account ID dari overview akun atau project Pages/Workers. Jangan tertukar dengan Zone ID atau project ID.

**Cara memasang:** GitHub repository → Settings → Environments → production → Environment secrets and variables → Add secret. Nama CLOUDFLARE_ACCOUNT_ID, lalu masukkan Account ID. Workflow membaca secrets.CLOUDFLARE_ACCOUNT_ID.

**Verifikasi:** Cocokkan dengan akun yang dipilih di Cloudflare Dashboard. Nilai yang tidak cocok dapat menggagalkan deployment atau mengarah ke akun lain. ID ini bukan pengganti CLOUDFLARE_API_TOKEN.
