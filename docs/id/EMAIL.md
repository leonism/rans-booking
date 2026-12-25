# Template Email — RAnS Booking

> **Bahasa Indonesia:** Penjelasan diterjemahkan; isi template email/HTML tetap asli.

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Catatan perilaku template](#1-catatan-perilaku-template)
- [2. Registrasi Diterima (Pending)](#2-registrasi-diterima-pending)
- [3. Jadwal Disetujui](#3-jadwal-disetujui)
- [4. Jadwal Diubah (Reschedule)](#4-jadwal-diubah-reschedule)
- [5. Booking Dibatalkan](#5-booking-dibatalkan)
- [6. Booking Ditolak](#6-booking-ditolak)
- [7. Pengingat](#7-pengingat)
- [8. Ucapan Terima Kasih](#8-ucapan-terima-kasih)

</details>

## Daftar Isi

<details>
<summary>Tampilkan / sembunyikan</summary>

- [1. Catatan perilaku template](#1-catatan-perilaku-template)
- [2. Registrasi Diterima (Pending)](#2-registrasi-diterima-pending)
- [3. Jadwal Disetujui](#3-jadwal-disetujui)
- [4. Jadwal Diubah (Reschedule)](#4-jadwal-diubah-reschedule)
- [5. Booking Dibatalkan](#5-booking-dibatalkan)
- [6. Booking Ditolak](#6-booking-ditolak)
- [7. Pengingat](#7-pengingat)
- [8. Ucapan Terima Kasih](#8-ucapan-terima-kasih)

</details>


## 1. Catatan perilaku template

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

- **Variabel:** Templates support variables such as `{{visitorName}}`, `{{bookingId}}`, `{{visitDate}}`, `{{timeSlot}}`, `{{visitorCount}}`, `{{purpose}}`, `{{donationNotes}}`, `{{adminNotes}}`, `{{orgName}}`, `{{orgPhone}}`, `{{orgAddress}}`, `{{confirmationCode}}`, `{{bookingURL}}` (alias `{{bookingUrl}}`), `{{logoUrl}}`, `{{previousVisitDate}}`, `{{previousTimeSlot}}`, `{{timezone}}`.
- **[Fallback](./GLOSSARY.md#fallback) `{{bookingURL}}` / `{{logoUrl}}`:**** If `publicContent.bookingUrl` is empty/not set, the system uses fallback `https://rans-booking.pages.dev/` when building template variables (GAS) and preview. `{{logoUrl}}` is derived from that base URL (`/assets/img/rans-logo.png`).
- **Undo admin:** Status/reschedule actions use confirm first, then an undo window in the UI. Before finalization (X/timeout), status/schedule/email is not sent yet. If **Urungkan** is clicked after commit already ran/completed, the client restores the previous status/notes/schedule with `skipNotification=true` so notification email is not sent again; calendar sync still runs.

> [!TIP]
> After changing template text/variables, use admin **Kirim Email Uji Coba** (test send) and check real placeholders (`{{bookingURL}}`, dates, confirmation code) before saving broadly.

```mermaid
flowchart TD
  A[Booking event] --> B{Event type}
  B -->|New submission| C{Initial status}
  C -->|pending| D[Registration Received]
  C -->|approved/auto-confirm| E[Schedule Approved]
  B -->|Status change| F{New status}
  F -->|approved| E
  F -->|declined| G[Booking Declined]
  F -->|completed & eligible| H[Post-Visit Thank You]
  F -->|no_show/cancelled by admin| I[No status email]
  F -->|cancelled by guest self-service| J[Booking Cancelled]
  B -->|Schedule changed| K{skipNotification?}
  K -->|No| L[Schedule Changed]
  K -->|Yes/Undo| M[No notification email]
  B -->|Automation| N[Reminder / thank-you catch-up]
```

---

## 2. Registrasi Diterima (Pending)

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** When a new booking is created with initial status `pending` (waiting for admin approval), from either a public submission or admin manual input (if the notification event is active). A new booking created directly as `approved` (auto-confirm) receives [Schedule Approved](#3-schedule-approved-approval) instead of this email. Undo with `skipNotification=true` does not resend this email.

**Aktor:** `Public` when the booking is created from the public form. `Admin` when the booking is created manually by an admin/manager from the panel.

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Registrasi Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 14px 16px !important;
      }
      .reschedule-box {
        padding: 14px 16px !important;
      }
      .reschedule-btn,
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 12px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tr>
            <td class="email-header" style="color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" style="display: block; width: 48px; height: auto; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Registrasi Kunjungan</h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <p style="color: #334155; font-size: 15px; margin: 0 0 16px;">
                Hallo <strong>{{visitorName}}</strong>,
              </p>
              <p style="color: #334155; font-size: 15px; margin: 0 0 20px; line-height: 1.85;">
                Terima kasih atas niat mulia dan kepedulian Anda untuk berkunjung ke Yayasan Rumah Anak Surga Semarang.
              </p>

              <div class="info-box" style="background-color: #fff0f5; border: 1px solid #f3bfd4; border-radius: 12px; padding: 18px 20px; margin: 0 0 16px; font-size: 15px; color: #334155;">
                <p style="margin: 0 0 12px; font-weight: 700; color: #9d174d; letter-spacing: 0.01em;">Jadwal Kunjungan Anda</p>
                <ul style="margin: 0; padding-left: 20px; line-height: 1.9;">
                  <li style="margin-bottom: 4px;"><strong>Kode Booking:</strong> {{bookingId}}</li>
                  <li style="margin-bottom: 4px;"><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                  <li style="margin-bottom: 4px;"><strong>Tanggal:</strong> {{visitDate}}</li>
                  <li style="margin-bottom: 4px;"><strong>Waktu Sesi:</strong> {{timeSlot}}</li>
                  <li style="margin-bottom: 4px;"><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                  <li style="margin-bottom: 4px; word-break: break-word;"><strong>Lokasi:</strong> {{orgAddress}}</li>
                  <li style="word-break: break-word;"><strong>Tujuan:</strong> {{purpose}}</li>
                </ul>
              </div>              
              <div class="info-box" style="background-color: #f8fafc; border-left: 4px solid #D81B60; border-radius: 8px; padding: 16px 18px; margin: 0 0 22px; line-height: 1.85;">
                <p style="color: #9d174d; letter-spacing: 0.01em; font-size: 15px; margin: 0 0 8px;">
                  Status Saat Ini: <strong>MENUNGGU KONFIRMASI PENGURUS</strong>
                </p>
                <p style="color: #475569; font-size: 15px; margin: 0;">
                  Tim pengurus sedang memverifikasi jadwal dan ketersediaan ruangan agar tidak berbenturan dengan waktu istirahat balita dan bayi di panti. Kami akan segera mengirimkan konfirmasi resmi setelah jadwal disetujui.
                </p>
              </div>
              <!-- Reschedule Callout -->
              <div class="reschedule-box" style="background-color: #fff7fb; border: 1px dashed #e29ec0; border-left: 4px solid #BD428D; border-radius: 10px; padding: 14px 18px; margin: 0 0 22px; line-height: 1.65;">
                <p style="margin: 0 0 4px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #AA428D;">
                  Perlu Menyesuaikan Jadwal?
                </p>
                <p style="color: #475569; font-size: 13px; margin: 0 0 12px; line-height: 1.6;">
                  Ingin merubah jam &amp; hari kedatangan Anda? Silakan kunjungi <a href="{{bookingURL}}" target="_blank" rel="noreferrer" style="color: #BD428D; font-weight: 700; text-decoration: underline;">link booking</a> kembali untuk melakukan perubahan jadwal.
                </p>
                <a href="{{bookingURL}}" target="_blank" rel="noreferrer" class="reschedule-btn" style="display: inline-block; background-color: #ffffff; color: #BD428D; border: 1.5px solid #BD428D; text-decoration: none; padding: 7px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; line-height: 1.3;">
                  Ubah Jadwal Kunjungan &rarr;
                </a>
              </div>
              <p style="color: #475569; font-size: 15px; margin: 0 0 8px; line-height: 1.85;">
                Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="color: #334155; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em;">
              <p style="margin: 0 0 4px;">Salam hormat,<br />Pengurus Yayasan Rumah Anak Surga Semarang</p>

              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">
              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                WhatsApp: {{orgPhone}}<br>
                {{orgAddress}}
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
```

## 3. Jadwal Disetujui

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** When the booking status changes to `approved` (if the notification event is active). Undo with `skipNotification=true` does not resend this email.

**Aktor:** `Public` when a public booking is auto-confirmed at creation. `Admin` when an admin/manager approves from the panel or creates a manual booking with `approved` status.

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Konfirmasi Persetujuan Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 14px 16px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }

      /* Boarding pass responsive stacking */
      .pass-stub {
        display: block !important;
        width: 100% !important;
        border-right: none !important;
        border-bottom: 2px dashed #e7c6d5 !important;
        padding: 18px 16px !important;
        box-sizing: border-box !important;
      }
      .pass-main {
        display: block !important;
        width: 100% !important;
        padding: 18px 16px !important;
        box-sizing: border-box !important;
      }
      .pass-top-left,
      .pass-top-right {
        display: block !important;
        width: 100% !important;
        text-align: left !important;
        padding-bottom: 8px !important;
      }
      .pass-col {
        display: block !important;
        width: 100% !important;
        padding: 0 0 12px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tr>
            <td class="email-header" style="background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px; color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" style="display: block; width: 48px; height: auto; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Konfirmasi Persetujuan Kunjungan</h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; font-size: 15px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 16px;">Halo <strong>{{visitorName}}</strong>,</p>
              <p style="margin: 0 0 22px; line-height: 1.85;">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style="color: #9d174d;">RESMI DISETUJUI</strong>.</p>

              <!-- Boarding Pass: Jadwal Kunjungan Anda -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin: 0 0 24px; border-collapse: separate; border-spacing: 0; border: 1px solid #ecd2de; border-radius: 14px; overflow: hidden; background-color: #ffffff;">
                <tr>
                  <!-- Left Stub -->
                  <td class="pass-stub" width="31%" valign="middle" align="center" style="background-color: #fdf1f6; border-right: 2px dashed #e5bdd0; padding: 20px 14px; vertical-align: middle; text-align: center;">
                    <div style="background-color: #ffffff; border: 1px solid #f2dce6; border-radius: 12px; padding: 8px; display: inline-block; margin-bottom: 10px;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="RANS Semarang" width="44" style="display: block; width: 44px; height: auto; border: 0;">
                    </div>
                    <p style="margin: 0 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #1e293b; text-transform: uppercase;">VISIT PASS</p>
                    <p style="margin: 0 0 12px; font-size: 10px; letter-spacing: 0.12em; color: #64748b; text-transform: uppercase;">SEMARANG</p>

                    <div style="display: inline-block; background-color: #b53684; color: #ffffff; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; padding: 6px 10px; border-radius: 8px; margin-bottom: 10px; word-break: break-word;">
                      {{bookingId}}
                    </div>

                    <p style="margin: 0; font-size: 10px; font-weight: 600; letter-spacing: 0.1em; color: #a83279; text-transform: uppercase;">
                      {{visitorCount}} ORANG
                    </p>
                  </td>

                  <!-- Right Main Pass -->
                  <td class="pass-main" width="69%" valign="top" style="background-color: #ffffff; padding: 18px 20px; vertical-align: top;">
                    <!-- Top Label & Decorative Barcode -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin-bottom: 10px;">
                      <tr>
                        <td class="pass-top-left" valign="middle" style="font-size: 10px; font-weight: 600; letter-spacing: 0.12em; color: #64748b; text-transform: uppercase;">
                          BOARDING PASS &middot; JADWAL KUNJUNGAN ANDA
                        </td>
                        <td class="pass-top-right" valign="middle" align="right" style="vertical-align: middle; text-align: right;">
                          <!-- Pure CSS/Table Barcode Accent -->
                          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display: inline-table; border-collapse: collapse;">
                            <tr>
                              <td style="width: 2px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 1px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 1px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 1px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 3px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 2px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 1px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 2px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 1px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 1px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                            </tr>
                          </table>
                          <div style="font-size: 9px; letter-spacing: 0.14em; color: #64748b; margin-top: 2px; text-transform: uppercase;">
                            RANS &middot; SEMARANG
                          </div>
                        </td>
                      </tr>
                    </table>

                    <!-- Title & Subtitle -->
                    <p style="margin: 0 0 2px; font-size: 13px; font-style: italic; color: #b53684;">
                      Kunjungan resmi disetujui
                    </p>
                    <h3 style="margin: 0 0 6px; font-size: 20px; font-weight: 700; line-height: 1.25; color: #0f172a;">
                      Jadwal Kunjungan Anda
                    </h3>
                    <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.5; color: #475569;">
                      Simpan detail tiket kunjungan berikut untuk proses registrasi di lokasi.
                    </p>

                    <!-- Row 1: Tanggal, Waktu Sesi, Kode Konfirmasi -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; border-top: 1px solid #f1e4ea; padding-top: 10px;">
                      <tr>
                        <td class="pass-col" width="35%" valign="top" style="padding: 10px 8px 10px 0; vertical-align: top;">
                          <div style="font-size: 9px; font-weight: 600; letter-spacing: 0.1em; color: #64748b; text-transform: uppercase; margin-bottom: 3px;">TANGGAL</div>
                          <div style="font-size: 13px; font-weight: 700; line-height: 1.35; color: #0f172a;">{{visitDate}}</div>
                        </td>
                        <td class="pass-col" width="32%" valign="top" style="padding: 10px 8px; vertical-align: top;">
                          <div style="font-size: 9px; font-weight: 600; letter-spacing: 0.1em; color: #64748b; text-transform: uppercase; margin-bottom: 3px;">WAKTU SESI</div>
                          <div style="font-size: 13px; font-weight: 700; line-height: 1.35; color: #0f172a;">{{timeSlot}}</div>
                        </td>
                        <td class="pass-col" width="33%" valign="top" style="padding: 10px 0 10px 8px; vertical-align: top;">
                          <div style="font-size: 9px; font-weight: 600; letter-spacing: 0.1em; color: #64748b; text-transform: uppercase; margin-bottom: 3px;">KODE KONFIRMASI</div>
                          <div style="font-size: 13px; font-weight: 700; line-height: 1.35; color: #b53684;">{{confirmationCode}}</div>
                        </td>
                      </tr>
                    </table>

                    <!-- Row 2: Kode Booking, Jumlah Rombongan, Google Maps -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; border-top: 1px solid #f1e4ea;">
                      <tr>
                        <td class="pass-col" width="35%" valign="top" style="padding: 10px 8px 8px 0; vertical-align: top; font-size: 12px; line-height: 1.5; color: #334155;">
                          <span style="color: #d81b60; font-weight: 700;">&bull;</span> <strong>ID:</strong> {{bookingId}}
                        </td>
                        <td class="pass-col" width="32%" valign="top" style="padding: 10px 8px 8px; vertical-align: top; font-size: 12px; line-height: 1.5; color: #334155;">
                          <span style="color: #d81b60; font-weight: 700;">&bull;</span> <strong>Rombongan:</strong> {{visitorCount}} org
                        </td>
                        <td class="pass-col" width="33%" valign="top" style="padding: 10px 0 8px 8px; vertical-align: top; font-size: 12px; line-height: 1.5; color: #334155;">
                          <span style="color: #d81b60; font-weight: 700;">&bull;</span> <a href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-weight: 600;">Google Maps</a>
                        </td>
                      </tr>
                    </table>

                    <!-- Bottom Location Bar -->
                    <div style="border-top: 1px solid #f1e4ea; padding-top: 8px; font-size: 11px; line-height: 1.5; color: #64748b; word-break: break-word;">
                      <strong style="color: #475569;">Lokasi:</strong> {{orgAddress}}
                    </div>
                  </td>
                </tr>
              </table>

              <div class="info-box" style="background-color: #f8fafc; border-left: 4px solid #D81B60; border-radius: 8px; padding: 16px 18px; margin: 0 0 22px; line-height: 1.85;">
                <p style="margin: 0 0 10px; font-weight: 700; color: #0f172a;">Panduan &amp; Etika Kunjungan</p>
                <ol style="margin: 0; padding-left: 20px; color: #475569; line-height: 1.9;">
                  <li style="margin: 0 0 8px;">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>
                  <li style="margin: 0 0 8px;">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>
                  <li style="margin: 0;">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>
                </ol>
              </div>

              <p style="margin: 0 0 8px; line-height: 1.85;">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 14px;">Salam hormat,<br>Pengurus Yayasan Rumah Anak Surga Semarang</p>
              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">

              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                WhatsApp: {{orgPhone}}<br>
                {{orgAddress}}
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
```

## 4. Jadwal Diubah (Reschedule)

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** When an admin/manager changes the booking schedule (if the notification event is active). Undo with `skipNotification=true` does not resend this email.

**Aktor:** `Admin` (schedule-change action from the admin/manager panel).

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Perubahan Jadwal Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 14px 16px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }

      /* Boarding pass responsive stacking */
      .pass-stub {
        display: block !important;
        width: 100% !important;
        border-right: none !important;
        border-bottom: 2px dashed #e7c6d5 !important;
        padding: 18px 16px !important;
        box-sizing: border-box !important;
      }
      .pass-main {
        display: block !important;
        width: 100% !important;
        padding: 18px 16px !important;
        box-sizing: border-box !important;
      }
      .pass-top-left,
      .pass-top-right {
        display: block !important;
        width: 100% !important;
        text-align: left !important;
        padding-bottom: 8px !important;
      }
      .pass-col {
        display: block !important;
        width: 100% !important;
        padding: 0 0 12px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tbody><tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tbody><tr>
            <td class="email-header" style="background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px; color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tbody><tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" height="48" style="display: block; width: 48px; height: 48px; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Perubahan Jadwal Kunjungan</h2>
                  </td>
                </tr>
              </tbody></table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; font-size: 15px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 16px;">Halo <strong>{{visitorName}}</strong>,</p>
              <p style="margin: 0 0 22px; line-height: 1.85;">Jadwal reservasi kunjungan Anda (status: <strong>Menunggu Konfirmasi</strong>) telah diperbarui oleh pengurus. Berikut detail perubahannya:</p>

              <!-- Boarding Pass: Detail Perubahan Jadwal -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin: 0 0 24px; border-collapse: separate; border-spacing: 0; border: 1px solid #ecd2de; border-radius: 14px; overflow: hidden; background-color: #ffffff;">
                <tr>
                  <!-- Left Stub -->
                  <td class="pass-stub" width="31%" valign="middle" align="center" style="background-color: #fdf1f6; border-right: 2px dashed #e5bdd0; padding: 20px 14px; vertical-align: middle; text-align: center;">
                    <div style="background-color: #ffffff; border: 1px solid #f2dce6; border-radius: 12px; padding: 8px; display: inline-block; margin-bottom: 10px;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="RANS Semarang" width="44" style="display: block; width: 44px; height: auto; border: 0;">
                    </div>
                    <p style="margin: 0 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; color: #1e293b; text-transform: uppercase;">VISIT PASS</p>
                    <p style="margin: 0 0 12px; font-size: 10px; letter-spacing: 0.12em; color: #64748b; text-transform: uppercase;">SEMARANG</p>

                    <div style="display: inline-block; background-color: #b53684; color: #ffffff; font-size: 11px; font-weight: 600; letter-spacing: 0.02em; padding: 6px 10px; border-radius: 8px; margin-bottom: 10px; word-break: break-word;">
                      {{bookingId}}
                    </div>

                    <p style="margin: 0; font-size: 10px; font-weight: 600; letter-spacing: 0.1em; color: #a83279; text-transform: uppercase;">
                      {{visitorCount}} ORANG
                    </p>
                  </td>

                  <!-- Right Main Pass -->
                  <td class="pass-main" width="69%" valign="top" style="background-color: #ffffff; padding: 18px 20px; vertical-align: top;">
                    <!-- Top Label & Decorative Barcode -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin-bottom: 10px;">
                      <tr>
                        <td class="pass-top-left" valign="middle" style="font-size: 10px; font-weight: 600; letter-spacing: 0.12em; color: #64748b; text-transform: uppercase;">
                          BOARDING PASS &middot; PERUBAHAN JADWAL
                        </td>
                        <td class="pass-top-right" valign="middle" align="right" style="vertical-align: middle; text-align: right;">
                          <!-- Pure CSS/Table Barcode Accent -->
                          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display: inline-table; border-collapse: collapse;">
                            <tr>
                              <td style="width: 2px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 1px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 1px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 1px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 3px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 2px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 1px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 2px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 1px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 1px; height: 22px; background-color: #0f172a;"></td>
                              <td style="width: 2px; height: 22px; background-color: transparent;"></td>
                              <td style="width: 3px; height: 22px; background-color: #0f172a;"></td>
                            </tr>
                          </table>
                          <div style="font-size: 9px; letter-spacing: 0.14em; color: #64748b; margin-top: 2px; text-transform: uppercase;">
                            RANS &middot; SEMARANG
                          </div>
                        </td>
                      </tr>
                    </table>

                    <!-- Title & Subtitle -->
                    <p style="margin: 0 0 2px; font-size: 13px; font-style: italic; color: #b53684;">
                      Menunggu Konfirmasi
                    </p>
                    <h3 style="margin: 0 0 6px; font-size: 20px; font-weight: 700; line-height: 1.25; color: #0f172a;">
                      Detail Perubahan Jadwal
                    </h3>
                    <p style="margin: 0 0 14px; font-size: 13px; line-height: 1.5; color: #475569;">
                      Jadwal kunjungan Anda telah diperbarui oleh pengurus. Periksa jadwal baru di bawah ini.
                    </p>

                    <!-- Row 1: Jadwal Sebelumnya & Jadwal Baru -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; border-top: 1px solid #f1e4ea;">
                      <tr>
                        <td class="pass-col" width="50%" valign="top" style="padding: 10px 10px 10px 0; vertical-align: top;">
                          <div style="font-size: 9px; font-weight: 600; letter-spacing: 0.1em; color: #64748b; text-transform: uppercase; margin-bottom: 3px;">JADWAL SEBELUMNYA</div>
                          <div style="font-size: 12px; font-weight: 600; line-height: 1.35; color: #64748b; text-decoration: line-through;">{{previousVisitDate}} &middot; {{previousTimeSlot}}</div>
                        </td>
                        <td class="pass-col" width="50%" valign="top" style="padding: 10px 0 10px 10px; vertical-align: top;">
                          <div style="font-size: 9px; font-weight: 600; letter-spacing: 0.1em; color: #b53684; text-transform: uppercase; margin-bottom: 3px;">JADWAL BARU</div>
                          <div style="font-size: 13px; font-weight: 700; line-height: 1.35; color: #0f172a;">{{visitDate}} &middot; {{timeSlot}}</div>
                        </td>
                      </tr>
                    </table>

                    <!-- Row 2: Kode Booking, Kode Konfirmasi, Jumlah Rombongan -->
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; border-top: 1px solid #f1e4ea;">
                      <tr>
                        <td class="pass-col" width="35%" valign="top" style="padding: 10px 8px 8px 0; vertical-align: top; font-size: 12px; line-height: 1.5; color: #334155;">
                          <span style="color: #d81b60; font-weight: 700;">&bull;</span> <strong>ID:</strong> {{bookingId}}
                        </td>
                        <td class="pass-col" width="35%" valign="top" style="padding: 10px 8px 8px; vertical-align: top; font-size: 12px; line-height: 1.5; color: #334155;">
                          <span style="color: #d81b60; font-weight: 700;">&bull;</span> <strong>Kode:</strong> {{confirmationCode}}
                        </td>
                        <td class="pass-col" width="30%" valign="top" style="padding: 10px 0 8px 8px; vertical-align: top; font-size: 12px; line-height: 1.5; color: #334155;">
                          <span style="color: #d81b60; font-weight: 700;">&bull;</span> <strong>Rombongan:</strong> {{visitorCount}} org
                        </td>
                      </tr>
                    </table>

                    <!-- Bottom Location Bar -->
                    <div style="border-top: 1px solid #f1e4ea; padding-top: 8px; font-size: 11px; line-height: 1.5; color: #64748b; word-break: break-word;">
                      <strong style="color: #475569;">Lokasi:</strong> {{orgAddress}}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 8px; line-height: 1.85;">Reservasi Anda masih menunggu persetujuan. Jika jadwal baru ini sudah sesuai, Anda tidak perlu melakukan tindakan apa pun. Jika ada pertanyaan atau perlu penyesuaian, silakan hubungi pengurus.</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 14px;">Salam hormat,<br>Pengurus Yayasan Rumah Anak Surga Semarang</p>
              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">
              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tbody><tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </tbody></table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                {{orgAddress}}<br>
                WhatsApp: {{orgPhone}}
              </p>
            </td>
          </tr>
        </tbody></table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </tbody></table>
</body>
</html>
```

## 5. Booking Dibatalkan

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** When the visitor cancels their own booking through public self-service and the cancellation notification event is active. This email is confirmed for guest-triggered cancellations; calendar sync still runs as part of the booking lifecycle.

**Aktor:** `Public` (self-service action by the booking owner/visitor).

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Pembatalan Reservasi Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 14px 16px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tr>
            <td class="email-header" style="background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px; color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" style="display: block; width: 48px; height: auto; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Pembatalan Reservasi Kunjungan</h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; font-size: 15px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 16px;">Halo <strong>{{visitorName}}</strong>,</p>
              <p style="margin: 0 0 20px; line-height: 1.85;">Reservasi kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style="color: #9d174d;">DIBATALKAN</strong> sesuai permintaan Anda melalui layanan mandiri. Berikut rincian reservasi yang dibatalkan:</p>

              <div class="info-box" style="background-color: #fff0f5; border: 1px solid #f3bfd4; border-radius: 12px; padding: 18px 20px; margin: 0 0 22px;">
                <p style="margin: 0 0 12px; font-weight: 700; color: #9d174d; letter-spacing: 0.01em;">Rincian Reservasi</p>
                <ul style="margin: 0; padding-left: 20px; line-height: 1.9;">
                  <li style="margin-bottom: 4px;"><strong>Kode Booking:</strong> {{bookingId}}</li>
                  <li style="margin-bottom: 4px;"><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                  <li style="margin-bottom: 4px;"><strong>Tanggal Kunjungan:</strong> {{visitDate}}</li>
                  <li style="margin-bottom: 4px;"><strong>Waktu:</strong> {{timeSlot}}</li>
                  <li style="margin-bottom: 4px;"><strong>Jumlah Pengunjung:</strong> {{visitorCount}} orang</li>
                  <li style="word-break: break-word;"><strong>Lokasi:</strong> {{orgAddress}}</li>
                </ul>
              </div>

              <div class="info-box" style="background-color: #f8fafc; border-left: 4px solid #D81B60; border-radius: 8px; padding: 16px 18px; margin: 0 0 22px; line-height: 1.85;">
                <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Alasan/Catatan Pembatalan</p>
                <p style="margin: 0; color: #475569; line-height: 1.85; word-break: break-word;">{{adminNotes}}</p>
              </div>

              <p style="margin: 0 0 12px; line-height: 1.85;">Jika Anda ingin menjadwalkan kunjungan kembali, silakan ajukan reservasi baru melalui <a href="{{bookingURL}}" target="_blank" rel="noreferrer" style="color: #BD428D; font-weight: 600; text-decoration: none;">{{bookingURL}}</a>.</p>
              <p style="margin: 0 0 8px; line-height: 1.85;">Terima kasih atas perhatian dan niat baik Anda. Kami berharap dapat menyambut Anda di kesempatan lain.</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 14px;">Salam hormat,<br>Pengurus Yayasan Rumah Anak Surga Semarang</p>
              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">
              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                WhatsApp: {{orgPhone}}<br>
                {{orgAddress}}
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
```

## 6. Booking Ditolak

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** When the booking status changes to `declined` (if the notification event is active). Undo with `skipNotification=true` does not resend this email.

**Aktor:** `Admin` (decline action from the admin/manager panel).

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Informasi Permohonan Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 14px 16px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tr>
            <td class="email-header" style="background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px; color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" style="display: block; width: 48px; height: auto; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Informasi Permohonan Kunjungan</h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; font-size: 15px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 16px;">Halo <strong>{{visitorName}}</strong>,</p>
              <p style="margin: 0 0 20px; line-height: 1.85;">Terima kasih atas niat baik dan kepedulian Anda untuk berkunjung ke Rumah Anak Surga Semarang. Mohon maaf, saat ini kami belum dapat menyetujui permohonan kunjungan Anda.</p>

              <div class="info-box" style="background-color: #fff0f5; border: 1px solid #f3bfd4; border-radius: 12px; padding: 18px 20px; margin: 0 0 22px;">
                <p style="margin: 0 0 12px; font-weight: 700; color: #9d174d; letter-spacing: 0.01em;">Rincian Permohonan</p>
                <ul style="margin: 0; padding-left: 20px; line-height: 1.9;">
                  <li style="margin-bottom: 4px;"><strong>Kode Booking:</strong> {{bookingId}}</li>
                  <li style="margin-bottom: 4px;"><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                  <li style="margin-bottom: 4px;"><strong>Tanggal Kunjungan:</strong> {{visitDate}}</li>
                  <li style="margin-bottom: 4px;"><strong>Waktu:</strong> {{timeSlot}}</li>
                  <li><strong>Jumlah Pengunjung:</strong> {{visitorCount}} orang</li>
                </ul>
              </div>

              <div class="info-box" style="background-color: #f8fafc; border-left: 4px solid #D81B60; border-radius: 8px; padding: 16px 18px; margin: 0 0 22px; line-height: 1.85;">
                <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Alasan/Catatan Pengurus</p>
                <p style="margin: 0; color: #475569; line-height: 1.85; word-break: break-word;">{{adminNotes}}</p>
              </div>

              <p style="margin: 0 0 8px; line-height: 1.85;">Anda dapat mengajukan jadwal alternatif melalui formulir reservasi atau menghubungi kami untuk informasi lebih lanjut.</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 14px;">Salam hormat,<br>Pengurus Yayasan Rumah Anak Surga Semarang</p>
              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">
              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                WhatsApp: {{orgPhone}}<br>
                {{orgAddress}}
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
```


## 7. Pengingat

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** Sent automatically by the visit reminder job for bookings that match reminder rules (e.g. D-1 / per reminder config), if the notification event is active.

**Aktor:** `Automation` (automation/scheduler job).

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Pengingat Jadwal Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 14px 16px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tr>
            <td class="email-header" style="background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px; color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" style="display: block; width: 48px; height: auto; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Pengingat Jadwal Kunjungan</h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; font-size: 15px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 16px;">Halo <strong>{{visitorName}}</strong>,</p>
              <p style="margin: 0 0 20px; line-height: 1.85;">Ini adalah email pengingat bahwa kunjungan Anda ke Rumah Anak Surga Semarang sudah semakin dekat. Kami menantikan kehadiran dan silaturahmi Anda bersama adik-adik.</p>
              <div class="info-box" style="background-color: #fff0f5; border: 1px solid #f3bfd4; border-radius: 12px; padding: 18px 20px; margin: 0 0 22px;">
                <p style="margin: 0 0 12px; font-weight: 700; color: #9d174d; letter-spacing: 0.01em;">Detail Kunjungan Anda</p>
                <ul style="margin: 0; padding-left: 20px; line-height: 1.9;">
                  <li style="margin-bottom: 4px;"><strong>Kode Booking:</strong> {{bookingId}}</li>
                  <li style="margin-bottom: 4px;"><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                  <li style="margin-bottom: 4px;"><strong>Tanggal:</strong> {{visitDate}}</li>
                  <li style="margin-bottom: 4px;"><strong>Waktu Sesi:</strong> {{timeSlot}}</li>
                  <li style="margin-bottom: 4px;"><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                  <li style="margin-bottom: 4px; word-break: break-word;"><strong>Lokasi:</strong> {{orgAddress}}</li>
                  <li style="word-break: break-word;"><strong>Google Maps:</strong> <a href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan" target="_blank" rel="noreferrer" style="display: inline-block; margin: 0 4px; color: #BD428D; text-decoration: none; font-weight: 600;">Rumah Anak Surga Semarang</a></li>
                </ul>
              </div>

              <div class="info-box" style="background-color: #f8fafc; border-left: 4px solid #D81B60; border-radius: 8px; padding: 16px 18px; margin: 0 0 22px; line-height: 1.85;">
                <p style="margin: 0 0 10px; font-weight: 700; color: #0f172a;">Pengingat Singkat</p>
                <ol style="margin: 0; padding-left: 20px; color: #475569; line-height: 1.9;">
                  <li style="margin: 0 0 8px;">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>
                  <li style="margin: 0 0 8px;">Pastikan Anda dalam kondisi sehat (tidak flu/demam) dan menjaga kebersihan tangan saat berinteraksi dengan adik-adik.</li>
                  <li style="margin: 0;">Jika ada perubahan rencana, mohon kabari kami agar jadwal dapat kami sesuaikan.</li>
                </ol>
              </div>
              <p style="margin: 0 0 14px; line-height: 1.85;">Terima kasih atas perhatian dan niat baik Anda. Sampai jumpa di Rumah Anak Surga Semarang!</p>              
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 14px;">Salam hangat,<br>Pengurus Yayasan Rumah Anak Surga Semarang</p>
              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">
              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 12px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                WhatsApp: {{orgPhone}}<br>
                {{orgAddress}}                
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
```

## 8. Ucapan Terima Kasih

[↑ Kembali ke Daftar Isi](#daftar-isi)

[↑ Kembali ke Daftar Isi](#daftar-isi)

**Kapan dikirim:** When booking status changes to `completed` (manual/automatic), only if `thankYouSent` is not true and `shouldSendThankYou_`/automation policy allows it. Changes to `no_show` or `cancelled` do not send a status email. Undo with `skipNotification=true` does not resend this email.

**Aktor:** `Automation` when sent by an automation job (auto-complete after grace period, or daily catch-up for `completed` bookings not yet sent). Admin identity when sent because an admin changed booking status to `completed` from the UI.

**Log note:** actor detail is recorded in [Activity Log](./ADMIN-GUIDE.md#83-log-aktivitas-log-aktivitas). See also [Architecture §7.5 Side effects](./ARCHITECTURE.md#75-side-effects).

```html
<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Ucapan Terima Kasih Kunjungan - Rumah Anak Surga Semarang</title>
  <style type="text/css">
    body, table, td, p, a, li {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table, td {
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    img {
      -ms-interpolation-mode: bicubic;
      border: 0;
      outline: none;
      text-decoration: none;
    }

    /* Tablet (<= 640px) */
    @media only screen and (max-width: 640px) {
      .email-wrapper {
        padding: 14px 10px !important;
      }
      .email-container {
        width: 100% !important;
        max-width: 100% !important;
        border-radius: 14px !important;
      }
    }

    /* Mobile (<= 480px) */
    @media only screen and (max-width: 480px) {
      .email-wrapper {
        padding: 10px 6px !important;
      }
      .email-header {
        padding: 20px 18px !important;
      }
      .email-header-title {
        font-size: 19px !important;
        line-height: 1.3 !important;
      }
      .email-body {
        padding: 22px 18px !important;
      }
      .email-footer {
        padding: 0 18px 22px !important;
      }
      .info-box {
        padding: 16px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        box-sizing: border-box !important;
        text-align: center !important;
        padding: 13px 16px !important;
      }
      .social-cell {
        display: inline-block !important;
        width: 46% !important;
        padding: 6px 8px 6px 0 !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fff7fa; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color: #fff7fa; border-collapse: collapse;">
    <tr>
      <td align="center" class="email-wrapper" style="padding: 24px 16px;">
        <!--[if mso]>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="640"><tr><td>
        <![endif]-->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" class="email-container" style="max-width: 640px; width: 100%; margin: 0 auto; background-color: #ffffff; border: 1px solid #f1d4e1; border-radius: 16px; overflow: hidden; border-collapse: separate;">
          <!-- Header -->
          <tr>
            <td class="email-header" style="background-color: #BD428D; background: linear-gradient(135deg, #BD428D, #AA428D); padding: 24px 28px; color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse;">
                <tr>
                  <td style="width: 60px; vertical-align: middle; padding-right: 16px;">
                    <div style="background-color: #ffffff; border-radius: 12px; padding: 6px; display: inline-block;">
                      <img src="https://rans-booking.pages.dev/assets/img/rumahanaksurga_09862866.png" alt="Logo Rumah Anak Surga Semarang" width="48" style="display: block; width: 48px; height: auto; border: 0;">
                    </div>
                  </td>
                  <td style="vertical-align: middle;">
                    <p style="margin: 0 0 4px; font-size: 13px; letter-spacing: 0.06em; opacity: 0.95; color: #ffffff;">Rumah Anak Surga Semarang</p>
                    <h2 class="email-header-title" style="margin: 0; font-size: 22px; font-weight: 600; line-height: 1.4; letter-spacing: 0.01em; color: #ffffff;">Ucapan Terima Kasih Kunjungan</h2>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td class="email-body" style="padding: 28px; font-size: 15px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 16px;">Halo <strong>{{visitorName}}</strong>,</p>
              <p style="margin: 0 0 20px; line-height: 1.85;">Alhamdulillah, terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda ke Rumah Anak Surga Semarang pada {{visitDate}}.</p>
              <p style="margin: 0 0 20px; line-height: 1.85;">Kehadiran, senyuman, serta kehangatan kasih yang Anda berikan sangat berarti bagi kebahagiaan dan tumbuh kembang adik-adik bayi &amp; balita di sini.</p>
              <p style="margin: 0 0 22px; line-height: 1.85;">Kebaikan dan kepedulian Anda adalah pelita harapan bagi mereka. Semoga Allah SWT membalas segala ketulusan, waktu, serta donasi yang telah Anda salurkan dengan kesehatan, keberkahan rizki, dan kebahagiaan berlimpah untuk Anda dan sekeluarga.</p>

              <!-- Google Review Box -->
              <div class="info-box" style="background-color: #fff0f5; border: 1px solid #f3bfd4; border-radius: 12px; padding: 18px 20px; margin: 0 0 22px;">
                <p style="margin: 0 0 8px; font-weight: 700; color: #9d174d; letter-spacing: 0.01em;">Bagikan Cerita &amp; Kesan Kunjungan Anda</p>
                <p style="margin: 0 0 16px; color: #475569; font-size: 14px; line-height: 1.8;">
                  Jika berkenan, sudilah kiranya meluangkan waktu sejenak untuk menuliskan kesan, pesan, serta pengalaman Anda selama berkunjung ke Rumah Anak Surga Semarang. Cerita hangat dari Anda sangat berarti bagi kami dan dapat menginspirasi lebih banyak sahabat baik lainnya untuk ikut berbagi kasih.
                </p>
                <p style="margin: 0;">
                  <a href="https://search.google.com/local/writereview?placeid=ChIJqwBnu_C1NQURfyzZ06Pjx-4" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #BD428D; color: #ffffff; text-decoration: none; padding: 11px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">
                    <img src="https://img.icons8.com/ios-filled/32/FFFFFF/star--v1.png" alt="Ulasan Google" width="15" height="15" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 6px; margin-top: -2px;">
                    <span style="vertical-align: middle;">Tulis Ulasan di Google</span>
                  </a>
                </p>
              </div>

              <p style="margin: 0 0 8px; line-height: 1.85;">Pintu silaturahmi Rumah Anak Surga selalu terbuka untuk Anda.</p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="email-footer" style="padding: 0 28px 24px; font-size: 14px; line-height: 1.85; letter-spacing: 0.01em; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', Arial, sans-serif; color: #334155;">
              <p style="margin: 0 0 14px;">Dengan penuh rasa syukur,<br>Keluarga Besar &amp; Adik-Adik Rumah Anak Surga Semarang</p>
              <hr style="border: none; border-top: 1px solid #f1c4d6; margin: 28px 0 20px;">
              <p style="margin: 0 0 16px; color: #64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin: 0 0 20px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" class="cta-button" style="display: inline-block; background-color: #ffffff; color: #BD428D; border: 1.5px solid #BD428D; text-decoration: none; padding: 11px 18px; border-radius: 10px; font-weight: 600; font-size: 14px; letter-spacing: 0.02em;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin: 0 0 10px; font-size: 13px; color: #64748b;">Ikuti media sosial kami:</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse: collapse; margin: 0;">
                <tr>
                  <td style="font-size: 0;">
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/instagram-new.png" alt="Instagram" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Instagram</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/tiktok.png" alt="TikTok" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">TikTok</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 14px 4px 0; vertical-align: middle;">
                      <a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/youtube-play.png" alt="YouTube" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">YouTube</span>
                      </a>
                    </span>
                    <span class="social-cell" style="display: inline-block; padding: 4px 0; vertical-align: middle;">
                      <a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="color: #BD428D; text-decoration: none; font-size: 13px; font-weight: 600;">
                        <img src="https://img.icons8.com/ios-filled/36/BD428D/facebook-new.png" alt="Facebook" width="18" height="18" style="display: inline-block; vertical-align: middle; border: 0; margin-right: 5px;">
                        <span style="vertical-align: middle;">Facebook</span>
                      </a>
                    </span>
                  </td>
                </tr>
              </table>
              <p style="margin: 18px 0 0; font-size: 13px; line-height: 1.8; color: #94a3b8; word-break: break-word;">
                {{orgName}}<br>
                WhatsApp: {{orgPhone}}<br>
                {{orgAddress}}
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
```

