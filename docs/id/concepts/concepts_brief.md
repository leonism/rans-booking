# Booking berbantuan AI via MCP (publik, tanpa browser)

* **Penulis:** TBD
* **Tanggal:** 2026-12-05
* **Status:** Concept brief (sudah di-stress-test). Bukan desain yang disetujui.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [Ringkasan](#ringkasan)
- [Pernyataan Masalah](#pernyataan-masalah)
- [Hipotesis Terjangkar](#hipotesis-terjangkar)
- [Analisis (stress-tested)](#analisis-stress-tested)
- [Tujuan vs Non-Tujuan](#tujuan-vs-non-tujuan)
- [Arsitektur Usulan](#arsitektur-usulan)
- [Risiko & Mitigasi](#risiko--mitigasi)
- [Alternatif yang Dipertimbangkan](#alternatif-yang-dipertimbangkan)
- [Keputusan Kunci & Tahapan](#keputusan-kunci--tahapan)
- [Langkah Berikutnya](#langkah-berikutnya)

</details>

## Ringkasan

RAnS Booking memungkinkan pengunjung memesan kunjungan lewat wizard publik 4 langkah. Fitur yang diminta adalah server MCP (Model Context Protocol) yang bisa dipanggil mesin untuk self-service booking publik. Asisten AI pribadi (mis. ChatGPT, Claude, atau Gemini) akan memanggil server ini atas nama pengguna, tanpa membuka wizard RAnS di browser.

**Scope v1 paling aman (diputuskan):** baca config/ketersediaan publik dan buat booking saja. Lookup/cancel/reschedule oleh agen di luar scope v1 karena membuka permukaan brute-force kode konfirmasi pada endpoint publik tanpa key. Setelah create, pengunjung mengelola booking lewat email konfirmasi dan alur self-service publik yang sudah ada.

## Pernyataan Masalah

- **Masalah:** pengguna yang sedang berbicara dengan asisten AI tidak bisa meminta asisten itu langsung memesan kunjungan RAnS. Mereka harus keluar dari chat dan mengisi wizard web.
- **Yang terbantu:** pengunjung yang memakai asisten AI pribadi dan lebih suka memberi detail booking lewat chat.
- **Workaround saat ini:** buka `/`, baca aturan, pilih [slot](../GLOSSARY.md#slot), isi wizard, lolos cek bot, submit, lalu simpan Booking ID dan kode konfirmasi.
- **Kenapa workaround belum cukup:** butuh interaksi browser dengan wizard.
- **Ukuran sukses (usulan v1):**
  - Asisten bisa baca config/ketersediaan publik dan membuat booking dengan hasil validasi yang sama seperti alur publik/GAS.
  - Setiap aksi agen menulis audit record (sumber aktor, aksi, nama tool, timestamp, outcome/error code, correlation/idempotency id).
  - Retry create duplikat tidak membuat booking duplikat atau side effect duplikat.
  - Rate booking invalid/spam tidak lebih tinggi dari baseline form publik.
  - Tool tulis agen bisa dimatikan kill switch tanpa memengaruhi booking web normal.

## Hipotesis Terjangkar

- Bangun MCP server publik (tanpa API key) untuk lookup ketersediaan dan create booking saja (v1).
- Hosting usulan: adapter MCP di Cloudflare Worker / HTTP service kecil setara. Adapter mem-proxy ke [webhook](../GLOSSARY.md#webhook) [Apps Script](../GLOSSARY.md#apps-script-gas) / logika booking yang ada. Jangan jadikan Express lokal in-memory sebagai jalur [production](../GLOSSARY.md#production). Jangan jalankan MCP di dalam GAS.
- **Model identitas/trust:** tidak ada bukti identitas di luar model trust form publik saat ini. RAnS tidak memverifikasi identitas orang atau akun provider asisten.
- Consent: agen harus mengirim sinyal consent eksplisit dan versi consent saat ini. Kontrak consent harus mendefinisikan bukti apa yang dikirim/disimpan.
- Abuse control: botCheck browser (honeypot + elapsedMs + browser clientId) tidak cukup untuk agen. Ganti dengan kontrol aman-agen: rate limit per-IP/per-tool, kuota global, batas ukuran payload, nonce/challenge dari server, idempotency key, dan batas percobaan kode konfirmasi.
- Audit: aksi agen harus bisa dibedakan dari aksi publik/browser normal.

## Analisis (stress-tested)

### 1. Wizard publik
Wizard mengumpulkan identitas, jadwal, tujuan, consent, lalu submit. MCP v1 harus memetakan field yang sama dan tetap lewat validasi server-side yang sama.

### 2. /api routes (local Express)
Route lokal berguna untuk dev, tapi bukan sumber kebenaran produksi. Adapter MCP produksi harus menargetkan backend durable.

### 3. Apps Script webhook
Webhook adalah jalur durable saat ini. MCP adapter harus memanggil kontrak action yang ada/ditambah dengan aman, bukan bypass validasi.

### 4. Status booking, kalender, email side effects
Create booking memicu side effect (status awal, email, log). Idempotency wajib agar retry agen tidak menggandakan email/calendar/log bisnis.

### 5. Audit logging
Perlu field sumber (`agent`/`mcp`) pada ActivityLogs/Error context agar operator bisa membedakan traffic agen.

## Tujuan vs Non-Tujuan

**Tujuan v1**
- Read-only: config publik + ketersediaan slot.
- Write: create booking.
- Validasi parity dengan alur publik.
- Audit + idempotency + rate limit + kill switch.

**Non-tujuan v1**
- Lookup/cancel/reschedule via MCP.
- Auth akun pengguna RAnS.
- Menjalankan MCP di GAS.
- Menggantikan wizard web.

## Arsitektur Usulan

```mermaid
flowchart LR
  A[AI Assistant] -->|MCP tool call| B[MCP Adapter Worker]
  B -->|validated action payload| C[Apps Script Webhook]
  C --> D[Sheets/Calendar/Gmail]
  B --> E[Audit/Rate limit/Idempotency]
```

## Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Spam/abuse endpoint publik | Booking sampah, kuota email | Rate limit, quota, challenge/nonce, kill switch |
| Retry duplikat | Booking/email ganda | Idempotency key + dedupe server |
| Consent tidak jelas | Risiko privasi/compliance | Simpan consent version + evidence contract |
| Paritas validasi beda | Data buruk / bypass aturan | Gunakan validator backend yang sama |
| Operator tak bisa bedakan sumber | Sulit investigasi | Audit source=`mcp_agent` |

## Alternatif yang Dipertimbangkan

- **MCP langsung di GAS:** ditolak (batas runtime/model eksekusi tidak cocok).
- **Pakai Express lokal:** ditolak untuk produksi (in-memory).
- **Expose semua self-service action di v1:** ditolak (risiko brute-force kode konfirmasi).

## Keputusan Kunci & Tahapan

1. v1 read+create only.
2. Adapter HTTP terpisah di depan webhook GAS.
3. Idempotency wajib sebelum rilis.
4. Audit source wajib.
5. v2 pertimbangkan lookup/cancel/reschedule dengan proteksi tambahan.

## Langkah Berikutnya

- Tulis desain teknis (schema tool MCP, auth/abuse control, mapping action GAS, audit fields).
- Definisikan acceptance test parity dengan wizard publik.
- Pilot internal dengan kill switch.
