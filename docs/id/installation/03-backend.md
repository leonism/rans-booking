# Fase 3: Deploy Backend

Sekarang hubungkan Cloudflare dengan backend Google dari Fase 2. Langkah ini menyiapkan layanan aman yang menerima request dari website dan meneruskannya ke Google.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Apa itu Cloudflare Worker?](#apa-itu-cloudflare-worker)
- [Sebelum mulai](#sebelum-mulai)
- [Menyiapkan dan deploy Cloudflare Worker](#menyiapkan-dan-deploy-cloudflare-worker)
  - [Siapkan Worker](#siapkan-worker)
  - [Login ke Wrangler](#login-ke-wrangler)
  - [Tambahkan password koneksi rahasia](#tambahkan-password-koneksi-rahasia)
  - [Deploy dan periksa hasilnya](#deploy-dan-periksa-hasilnya)
- [Periksa hasil Fase 3](#periksa-hasil-fase-3)
- [Langkah berikutnya](#langkah-berikutnya)

</details>

## Apa itu Cloudflare Worker?

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



**Worker** adalah layanan kecil yang berjalan di Cloudflare. Worker berada di antara website publik dan backend Google. Saat pengunjung memeriksa ketersediaan atau mengirim booking, Worker meneruskan request tersebut ke Google secara aman, lalu mengembalikan hasilnya.

**Wrangler** adalah tools berbasis command line untuk mengatur dan menerbitkan Worker. Anda tidak perlu menulis kode Worker untuk instalasi ini. Anda cukup mengatur project yang sudah disediakan dan menjalankan perintah di bawah.

## Sebelum mulai

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Selesaikan Fase 2. Siapkan alamat Apps Script yang berakhiran `/exec` dan webhook secret rahasia. Alamat akan dimasukkan ke pengaturan project, sedangkan secret akan dimasukkan saat Cloudflare memintanya. Pastikan Anda login ke akun Cloudflare yang benar.

## Menyiapkan dan deploy Cloudflare Worker

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



### Siapkan Worker

~~~bash
cd workers/booking-mcp
npm ci
npm run typecheck
~~~

Perintah pertama membuka folder project Worker. Perintah kedua mengunduh paket yang diperlukan. Perintah ketiga memeriksa apakah kode Worker memiliki kesalahan tipe sebelum deployment.

Buka file `wrangler.jsonc` di folder `workers/booking-mcp`. File ini berisi pengaturan Worker. Cari bagian `vars`, lalu masukkan alamat koneksi berikut:

- `RANS_BOOKING_WEBHOOK_URL`: masukkan URL Web App Apps Script yang berakhiran `/exec`. Walaupun nama pengaturannya mengandung kata “webhook”, nilai ini adalah alamat, bukan password.
- `RANS_BOOKING_API_BASE`: REST fallback opsional. Untuk produksi normal, webhook harus tetap dikonfigurasi agar Google Sheets menjadi source of truth.
- Tinjau pengaturan observability sesuai plan Cloudflare dan kebijakan retensi data.

Jangan letakkan webhook secret atau MCP confirmation secret opsional di `wrangler.jsonc`.

### Login ke Wrangler

~~~bash
npx wrangler login
npx wrangler whoami
~~~

Pilih dan verifikasi akun Cloudflare yang dimaksud.

### Tambahkan password koneksi rahasia

Jalankan perintah berikut dari folder `workers/booking-mcp`. Ini adalah webhook secret yang sama dengan yang dibuat pada Fase 2. Wrangler akan meminta Anda memasukkan nilainya:

~~~bash
npx wrangler secret put RANS_BOOKING_WEBHOOK_SECRET
~~~

Saat Wrangler meminta nilai, tempel webhook secret yang sama persis dengan yang disimpan pada Fase 2.

**Opsional: hanya jika Anda akan menghubungkan AI Agent.** Konfirmasi MCP menggunakan password kedua yang berbeda. Jika hanya memasang website booking, lewati langkah opsional ini. Jika memerlukan integrasi AI, buat nilai yang berbeda dan simpan di password manager:

~~~bash
openssl rand -hex 32
~~~

Salin nilai yang dihasilkan ke password manager. Setelah itu jalankan:

~~~bash
npx wrangler secret put MCP_CONFIRMATION_SECRET
~~~

Saat Wrangler meminta nilai, tempel password yang baru dibuat. Jangan gunakan webhook secret yang sama. Lihat [Integrasi AI Agent](/id/AI_AGENT) untuk langkah selanjutnya.

Jika integrasi AI diaktifkan, pastikan `MCP_CONFIRMATION_SECRET` berbeda dari webhook secret dan simpan dengan aman. Nilai ini tidak diperlukan untuk alur booking website standar.

Variable Worker opsional: `RANS_BOOKING_ALLOWED_ORIGINS`, daftar origin browser dipisahkan koma jika perlu membatasi CORS.

### Deploy dan periksa hasilnya

~~~bash
npx wrangler deploy --dry-run --config wrangler.jsonc
npx wrangler deploy --config wrangler.jsonc
~~~

Gunakan URL Worker dari Wrangler, biasanya `https://<worker-name>.<account-subdomain>.workers.dev`.

Verifikasi endpoint read-only:

- `GET https://<worker-host>/api/health`: `success: true` dan `mode: "webhook"`.
- `GET https://<worker-host>/api/config`: konfigurasi publik tersanitasi.
- `GET https://<worker-host>/api/slots?date=YYYY-MM-DD`: ketersediaan slot tersanitasi.
- `GET https://<worker-host>/.well-known/mcp-server-card`: MCP server card.

Jangan membuat, membatalkan, atau mengubah booking nyata sebagai health check deployment. Gunakan spreadsheet dan deployment Apps Script staging untuk pengujian write.

## Periksa hasil Fase 3

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Worker sekarang seharusnya sudah ter-deploy di akun Cloudflare Anda. Alamat health harus mengembalikan `success: true` dan menampilkan `mode: "webhook"`. Artinya, Cloudflare sudah dapat menghubungi backend Google. Pemeriksaan konfigurasi publik dan ketersediaan slot juga harus mengembalikan JSON tanpa error.

Jangan menguji deployment dengan membuat atau membatalkan booking pengunjung sungguhan.

## Langkah berikutnya

[**↑ Kembali ke Daftar Isi**](#daftar-isi)



Lanjutkan ke [Fase 4: Deploy Frontend](/id/installation/04-frontend).


