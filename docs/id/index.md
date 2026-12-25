---
layout: home
title: Dokumentasi RAnS Booking
description: Panduan resmi setup, operasi admin, API, dan referensi desain untuk sistem booking kunjungan Rumah Anak Surga Semarang.

hero:
  name: RAnS Booking
  text: Panduan operasional dan teknis
  tagline: Semua yang dibutuhkan tim RAnS untuk menjalankan reservasi kunjungan — dari setup, penggunaan harian, sampai referensi API.
  image:
    src: /assets/img/rans-dashboard.png
    alt: RAnS Booking - sistem reservasi kunjungan Rumah Anak Surga Semarang
  actions:
    - theme: brand
      text: Instalasi Baru
      link: /id/INSTALLATION
    - theme: alt
      text: Panduan Pengguna
      link: /id/USERGUIDE

features:
  - title: Panduan Pengguna
    details: Cara pengunjung mengirim booking, menyimpan referensi, dan mengelola kunjungan jika layanan mandiri diaktifkan.
    link: /id/USERGUIDE
  - title: Instalasi Baru
    details: Setup dari clone bersih untuk Google OAuth, Apps Script, Cloudflare Pages/Worker, secret, dan AI client.
    link: /id/INSTALLATION
  - title: Environment Variables
    details: Lokasi setiap build variable, runtime variable, dan secret.
    link: /id/ENVIRONMENT_VARIABLES
  - title: Referensi API
    details: Kontrak endpoint webhook/local, payload, validasi, error, dan catatan perilaku.
    link: /id/API
  - title: Arsitektur
    details: Struktur frontend, backend, model data, dan alur status booking.
    link: /id/ARCHITECTURE
  - title: Autentikasi & Akses
    details: Login Google, bootstrap Super Admin, RBAC per tab, dan batasan akses.
    link: /id/AUTHENTICATION
  - title: Design System
    details: Token warna, tipografi, komponen, dan aturan UI produk RAnS.
    link: /id/DESIGN
  - title: Diagram
    details: Visual konteks sistem, lifecycle booking, alur integrasi, dan topologi deployment.
    link: /id/DIAGRAM
---

<div class="rans-home-sections">

<section class="rans-home-section">  
  <h2 class="rans-home-heading">Pilih jalur yang tepat</h2>
  <p class="rans-home-lead">Tiga jalur paling umum. Gunakan pencarian <kbd>Ctrl</kbd> <kbd>K</kbd> untuk lompat langsung ke topik.</p>

  <div class="rans-link-grid rans-link-grid--three">
    <DocCard href="/docs/id/INSTALLATION" label="Setup" title="Instalasi Baru" desc="Dari clone bersih sampai setup Google OAuth, Apps Script, Cloudflare dan AI client." icon="setup" />
    <DocCard href="/docs/id/USERGUIDE" label="Operasional" title="Panduan Pengguna" desc="Cara pengunjung membuat dan mengelola booking kunjungan." icon="guide" />
    <DocCard href="/docs/id/API" label="Teknis" title="Referensi API" desc="Endpoint, payload, validasi, dan perilaku webhook/local API." icon="api" />
  </div>
</section>

<section class="rans-home-section rans-home-section--split">
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Untuk admin</p>
    <h3 class="rans-home-subheading">Kerja harian, tanpa menduga</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/id/ADMIN-GUIDE">Panduan Administrator</a> — akses akun, konfigurasi, operasional booking, dan alur dukungan.</li>
      <li><a href="/docs/id/USERGUIDE">Panduan Pengguna</a> — petunjuk booking dan layanan mandiri untuk pengunjung.</li>
      <li><a href="/docs/id/AUTHENTICATION">Autentikasi &amp; Akses</a> — login Google, peran, dan izin tab.</li>
      <li><a href="/docs/id/FAQ">FAQ</a> — jawaban cepat untuk masalah umum.</li>
      <li><a href="/docs/id/DIAGRAM">Diagram</a> — visual alur sistem dan integrasi.</li>
    </ul>
  </div>
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Untuk developer</p>
    <h3 class="rans-home-subheading">Pahami sebelum mengubah</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/id/ARCHITECTURE">Arsitektur</a> — peta modul dan alur data.</li>
      <li><a href="/docs/id/API">Referensi API</a> — endpoint webhook/local dan payload.</li>
      <li><a href="/docs/id/AI_AGENT">AI Agent / MCP</a> — tool MCP remote, preview confirmation, capability auth dan keamanan.</li>
      <li><a href="/docs/id/ENVIRONMENT_VARIABLES">Environment Variables</a> — build/runtime variable dan kepemilikan secret.</li>
      <li><a href="/docs/id/DIAGRAM">Diagram</a> — visual alur sistem dan integrasi.</li>
      <li><a href="/docs/id/EMAIL">Email &amp; Notifikasi</a> — template, variabel, perilaku kirim.</li>
      <li><a href="/docs/id/GLOSSARY">Glosarium</a> — istilah domain RAnS.</li>
    </ul>
  </div>
</section>

<section class="rans-home-section rans-home-section--note">
  <p class="rans-eyebrow">Catatan</p>
  <p class="rans-home-note-text">Dokumentasi ini mengikuti kode di repository <code>rans-booking</code>. Jika perilaku berbeda, cek deploy Apps Script aktif, konfigurasi webhook, dan environment frontend yang berjalan.</p>
</section>
</div>
