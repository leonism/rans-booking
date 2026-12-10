---
layout: home
title: Dokumentasi RAnS Booking
description: Panduan resmi setup, operasi admin, API, dan referensi desain untuk sistem booking kunjungan Rumah Anak Surga Semarang.

hero:
  name: RAnS Booking
  text: Panduan operasional dan teknis
  tagline: Semua yang dibutuhkan tim RAnS untuk menjalankan reservasi kunjungan — dari setup, penggunaan harian, sampai referensi API.
  image:
    src: /assets/img/rans-wizard.png
    alt: RAnS Booking - sistem reservasi kunjungan Rumah Anak Surga Semarang
  actions:
    - theme: brand
      text: Mulai Instalasi
      link: /INSTALLATION
    - theme: alt
      text: Panduan Pengguna
      link: /USERGUIDE

features:
  - title: Panduan Pengguna
    details: Alur booking publik, cek/reschedule/cancel mandiri, dan langkah kerja admin harian.
    link: /USERGUIDE
  - title: Instalasi & Handover
    details: Setup Google Sheet, Apps Script, OAuth, webhook, domain, dan checklist go-live.
    link: /INSTALLATION
  - title: Referensi API
    details: Kontrak endpoint webhook/local, payload, validasi, error, dan catatan perilaku.
    link: /API
  - title: Arsitektur
    details: Struktur frontend, backend, model data, dan alur status booking.
    link: /ARCHITECTURE
  - title: Autentikasi & Akses
    details: Login Google, bootstrap Super Admin, RBAC per tab, dan batasan akses.
    link: /AUTHENTICATION
  - title: Design System
    details: Token warna, tipografi, komponen, dan aturan UI produk RAnS.
    link: /DESIGN
---

<div class="rans-home-sections">

<section class="rans-home-section">
  <p class="rans-eyebrow">Mulai cepat</p>
  <h2 class="rans-home-heading">Pilih jalur yang tepat</h2>
  <p class="rans-home-lead">Tiga jalur paling umum. Gunakan pencarian <kbd>Ctrl</kbd> <kbd>K</kbd> untuk lompat langsung ke topik.</p>

  <div class="rans-link-grid rans-link-grid--three">
    <DocCard href="/INSTALLATION" label="Setup" title="Instalasi & Handover" desc="Dari Google Sheet, Apps Script, OAuth, sampai go-live." icon="setup" />
    <DocCard href="/docs/USERGUIDE" label="Operasional" title="Panduan Pengguna" desc="Cara pakai portal publik dan admin untuk tugas harian." icon="guide" />
    <DocCard href="/API" label="Teknis" title="Referensi API" desc="Endpoint, payload, validasi, dan perilaku webhook/local API." icon="api" />
  </div>
</section>

<section class="rans-home-section rans-home-section--split">
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Untuk admin</p>
    <h3 class="rans-home-subheading">Kerja harian, tanpa tebak-tebakan</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/USERGUIDE">Panduan Pengguna</a> — alur booking, approval, reschedule, cancel.</li>
      <li><a href="/docs/AUTHENTICATION">Autentikasi &amp; Akses</a> — login Google, peran, dan izin tab.</li>
      <li><a href="/docs/FAQ">FAQ</a> — jawaban cepat untuk masalah umum.</li>
      <li><a href="/docs/MANUAL-id">Manual (Indonesia)</a> / <a href="/docs/MANUAL-en">Manual (English)</a>.</li>
    </ul>
  </div>
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Untuk developer</p>
    <h3 class="rans-home-subheading">Pahami sebelum mengubah</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/ARCHITECTURE">Arsitektur</a> — peta modul dan alur data.</li>
      <li><a href="/docs/DIAGRAM">Diagram</a> — visual alur sistem dan integrasi.</li>
      <li><a href="/docs/EMAIL">Email &amp; Notifikasi</a> — template, variabel, perilaku kirim.</li>
      <li><a href="/docs/GLOSSARY">Glosarium</a> — istilah domain RAnS.</li>
    </ul>
  </div>
</section>

<section class="rans-home-section rans-home-section--note">
  <p class="rans-eyebrow">Catatan</p>
  <p class="rans-home-note-text">Dokumentasi ini mengikuti kode di repository <code>rans-booking</code>. Jika perilaku berbeda, cek deploy Apps Script aktif, konfigurasi webhook, dan environment frontend yang berjalan.</p>
</section>
</div>
