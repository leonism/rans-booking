# Fase 5: Inisialisasi Sistem

Login sebagai Super Admin awal, periksa pengaturan organisasi, dan verifikasi sistem booking inti.

## Sebelum mulai

Selesaikan Fase 4. Website Pages dan route administrator `/buna/` harus sudah di-deploy. Pastikan properti bootstrap Apps Script sesuai dengan akun Google yang akan digunakan.

## 9. Login administrator pertama dan amankan instalasi

1. Buka route `/buna/` yang sudah deploy.
2. Login dengan akun Google yang sama persis dengan `BOOTSTRAP_SUPERADMIN_EMAIL`.
3. Pastikan akun ter-provision sebagai Super Admin dan dapat membuka **Access & Roles**.
4. Buat minimal satu administrator tepercaya tambahan dengan prinsip least privilege dan dokumentasikan jalur pemulihan Super Admin.
5. Tinjau nama organisasi, kontak, timezone, jam operasional, kapasitas, tujuan kunjungan, approval workflow, template email dan pengaturan Calendar.
6. Pastikan akun yang benar memiliki Spreadsheet, Apps Script project, Cloudflare project dan kredensial deployment.
7. Biarkan `LEGACY_KEY_AUTH_ENABLED=false` dan aktifkan MFA/2FA pada akun Google admin.
8. Backup Spreadsheet dan dokumentasikan kepemilikan akun serta secret.

## 13. Checklist akhir

- [ ] GET Apps Script `/exec` mengembalikan JSON tersanitasi.
- [ ] Script Properties Apps Script berisi webhook secret yang cocok, OAuth Client ID dan email Super Admin.
- [ ] `initialSetup` selesai dan scope yang diperlukan sudah diotorisasi.
- [ ] Health Worker melaporkan mode webhook.
- [ ] MCP server card Worker dapat diakses dan `tools/list` mengembalikan enam tool.
- [ ] `RANS_BOOKING_GATEWAY_ORIGIN` Pages menunjuk ke origin Worker yang benar.
- [ ] Pages `/api/health` dan `/api/config` mengembalikan JSON valid.
- [ ] Feed publik tidak berisi nama pengunjung, email, nomor telepon, confirmation code atau data admin.
- [ ] Admin dapat login dengan akun Google bootstrap.
- [ ] Backup Spreadsheet dan kepemilikan akun terdokumentasi.

## Selesai jika

Semua langkah pada fase ini sudah selesai dan hasilnya sudah diverifikasi.

## Langkah berikutnya

Instalasi inti sudah selesai. Lanjutkan ke [Fase 6: Otomatisasi dan Pemeliharaan](/id/installation/06-automation) untuk mengatur otomatisasi deployment dan kepemilikan operasional.
