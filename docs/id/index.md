---
layout: home
title: Dokumentasi RAnS Booking
description: Panduan yang jelas bagi pengunjung, pengurus, administrator, installer, developer, dan mitra integrasi.

hero:
  name: RAnS Booking
  text: Kunjungan yang mudah dipahami dan terkoordinasi.
  tagline: Panduan praktis untuk mengatur kunjungan ke Rumah Anak Surga Semarang dan mengelola operasional di baliknya.
  image:
    src: /assets/img/rans-dashboard.png
    alt: Dashboard administrasi RAnS Booking
  actions:
    - theme: brand
      text: Buat atau kelola kunjungan
      link: /id/USERGUIDE
    - theme: alt
      text: Panduan administrator
      link: /id/ADMIN-GUIDE

features:
  - title: Pengunjung
    details: Ajukan kunjungan, pahami proses selanjutnya, dan kelola reservasi yang sudah ada.
    link: /id/USERGUIDE
  - title: Pengurus & Administrator
    details: Tinjau reservasi, kelola operasional harian, dan pahami akses akun.
    link: /id/ADMIN-GUIDE
  - title: Instalasi & Operasional
    details: Siapkan sistem, konfigurasi layanan, dan verifikasi deployment.
    link: /id/INSTALLATION
  - title: Developer
    details: Pahami struktur aplikasi, setup lokal, dan referensi teknis.
    link: /id/DEVELOPMENT
  - title: Mitra Integrasi
    details: Hubungkan layanan melalui REST API atau MCP remote dengan mengikuti pengamanan yang tersedia.
    link: /id/integrations/INTEGRATION_ARCHITECTURE
---

<div class="rans-home-sections">

<section class="rans-home-section">
  <h2 class="rans-home-heading">Selamat datang di RAnS Booking</h2>
  <p class="rans-home-lead">RAnS Booking membantu mengoordinasikan kunjungan ke Rumah Anak Surga Semarang. Pengunjung dapat mengajukan reservasi dan menyimpan informasi referensi untuk memeriksa atau mengelolanya. Tim RAnS menggunakan area administrasi untuk meninjau booking dan mengoordinasikan operasional harian.</p>
  <p>Pilih panduan sesuai kebutuhan Anda. Anda tidak perlu memahami konfigurasi teknis untuk mengajukan atau mengelola kunjungan.</p>
</section>

<section class="rans-home-section">
  <h2 class="rans-home-heading">Pilih kebutuhan Anda</h2>
  <p class="rans-home-lead">Mulai dari tugas yang ingin diselesaikan, bukan dari dokumen teknis.</p>
  <div class="rans-link-grid rans-link-grid--three">
    <DocCard href="/docs/id/USERGUIDE" label="Untuk pengunjung" title="Buat atau kelola kunjungan" desc="Ikuti langkah booking, simpan ID booking dan kode konfirmasi, atau cari reservasi yang sudah ada." icon="guide" />
    <DocCard href="/docs/id/ADMIN-GUIDE" label="Untuk tim RAnS" title="Kelola reservasi" desc="Temukan petunjuk meninjau booking, menggunakan portal admin, dan menangani pekerjaan rutin." icon="arch" />
    <DocCard href="/docs/id/INSTALLATION" label="Untuk installer" title="Siapkan sistem" desc="Ikuti proses instalasi dan handover, termasuk konfigurasi layanan yang diperlukan." icon="setup" />
    <DocCard href="/docs/id/DEVELOPMENT" label="Untuk developer" title="Setup dan kembangkan dengan aman" desc="Siapkan environment lokal yang aman, jalankan pemeriksaan, dan temukan referensi teknis yang diperlukan." icon="api" />
    <DocCard href="/docs/id/integrations/INTEGRATION_ARCHITECTURE" label="Untuk mitra integrasi" title="Hubungkan layanan" desc="Pahami arsitektur integrasi sebelum menggunakan REST atau MCP remote." icon="shield" />
  </div>
</section>

<section class="rans-home-section rans-home-section--split">
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Baru pertama kali melakukan booking?</p>
    <h3 class="rans-home-subheading">Langkah jelas dari permintaan hingga nomor referensi</h3>
    <ol class="rans-home-list">
      <li>Masukkan data pengunjung dan organisasi.</li>
      <li>Pilih tanggal dan waktu kunjungan yang tersedia.</li>
      <li>Periksa kembali informasi sebelum mengirim.</li>
      <li>Simpan ID booking dan kode konfirmasi yang ditampilkan setelah pengiriman.</li>
    </ol>
    <p><a href="/docs/id/USERGUIDE">Baca panduan pengunjung</a> untuk petunjuk lengkap dan ketentuan layanan mandiri.</p>
  </div>
  <div class="rans-home-panel">
    <p class="rans-eyebrow">Mencari jawaban tertentu?</p>
    <h3 class="rans-home-subheading">Temukan referensi yang tepat</h3>
    <ul class="rans-home-list">
      <li><a href="/docs/id/FAQ">Pertanyaan umum</a> untuk situasi yang sering ditemui.</li>
      <li><a href="/docs/id/TROUBLESHOOTING">Pemecahan masalah</a> untuk pemeriksaan langkah demi langkah saat terjadi kendala.</li>
      <li><a href="/docs/id/ADMIN-GUIDE">Panduan administrator</a> untuk alur kerja tim.</li>
      <li><a href="/docs/id/INSTALLATION">Panduan instalasi</a> untuk setup dan handover.</li>
      <li><a href="/docs/id/integrations/REST_API">Panduan REST API</a> untuk layanan eksternal.</li>
    </ul>
  </div>
</section>

<section class="rans-home-section rans-home-section--note">
  <p class="rans-eyebrow">Catatan dokumentasi</p>
  <p class="rans-home-note-text">Panduan ini menjelaskan implementasi di repository. Pengaturan setiap deployment dapat berbeda. Jika tampilan atau layanan aktif berperilaku berbeda, verifikasi versi aplikasi dan environment yang digunakan sebelum melakukan perubahan.</p>
</section>

</div>
