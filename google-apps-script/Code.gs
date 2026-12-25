/**
 * =========================================================================
 * RUMAH ANAK SURGA (SEMARANG) - GOOGLE APPS SCRIPT DATABASE & WORKSPACE HUB
 * =========================================================================
 *
 * This file is the single source of truth for the Google Apps Script backend.
 * `npm run build:gas` renders it into google-apps-script/Code.gs, and the same
 * text is embedded in the admin dashboard for copy-paste.
 *
 * Deployment:
 * 1. Open Google Sheets -> Extensions -> Apps Script (or script.google.com).
 * 2. Replace the whole contents of Code.gs with the generated source.
 * 3. Run `initialSetup` once and grant permissions.
 * 4. Read the generated admin key from the execution log (`showAdminKey`).
 * 5. Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy.
 */

var ADMIN_EMAIL = "ransbookingsystem@gmail.com";
var ORG_NAME = "Rumah Anak Surga Semarang";
var ORG_PHONE = "0812-2605-7151";
var ORG_ADDRESS = "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang 50115";

/**
 * For standalone scripts, put your Spreadsheet ID below. When the script is
 * container-bound (created from a Sheet) it may stay empty.
 */
var SPREADSHEET_ID = "";

/**
 * Default configuration. The dashboard overwrites this row in the Settings
 * sheet whenever an admin saves configuration, so defaults only apply on a
 * fresh installation.
 */
var DEFAULT_CONFIG = {
  "organizationName": "Rumah Anak Surga",
  "bookingCodePrefix": "RANS",
  "confirmationCodePrefix": "KNF",
  "location": "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah, Indonesia 50115",
  "contactPhone": "0812-2605-7151",
  "contactEmail": "ransbookingsystem@gmail.com",
  "slotIntervalMinutes": 60,
  "dateFormat": "D MMMM YYYY",
  "timeFormat": "HH:mm",
  "timezone": "WIB",
  "operatingHoursStart": "09:00",
  "operatingHoursEnd": "19:30",
  "breakStartTime": "11:00",
  "breakEndTime": "13:00",
  "timeSlotBlockersEnabled": true,
  "timeSlotBlockers": [
    {
      "id": "istirahat-balita",
      "label": "Istirahat & Makan Siang Balita",
      "startTime": "11:00",
      "endTime": "13:00"
    }
  ],
  "blockedDatesEnabled": true,
  "dateSpecificTimeSlotBlockers": [],
  "operatingDays": [
    0,
    1,
    2,
    3,
    4,
    5,
    6
  ],
  "operatingHoursByDay": {},
  "approvalMode": "manual",
  "completionMode": "automatic",
  "allowPendingScheduleEdit": false,
  "allowApprovedScheduleEdit": false,
  "maxVisitorsPerSlot": 10,
  "maxVisitorsPerDay": 25,
  "capacityThresholds": {
    "moderateAt": 60,
    "nearlyFullAt": 80,
    "fullAt": 100
  },
  "leadTimeHours": 12,
  "maxBookingAdvanceDays": 90,
  "googleSheetWebhookUrl": "",
  "googleSheetId": "",
  "googleOAuthClientId": "",
  "emailNotificationAdmin": true,
  "emailNotificationVisitor": true,
  "reminderLeadHours": 24,
  "thankYouDelayHours": 4,
  "blockedDates": [],
  "recurringBlockedDatesEnabled": true,
  "recurringBlockedDates": [],
  "specialEventDaysEnabled": true,
  "specialEventDays": [],
  "visitPurposes": [
    {
      "id": "silaturahmi",
      "label": "Silaturahmi & Interaksi Kasih",
      "description": "Bermain dan menyapa langsung bayi & balita di area panti."
    },
    {
      "id": "donation",
      "label": "Penyerahan Donasi Fisik",
      "description": "Menyerahkan susu formula, popok bayi, sembako, atau pakaian."
    },
    {
      "id": "celebration",
      "label": "Syukuran / Tasyakuran",
      "description": "Berbagi kebahagiaan syukuran ulang tahun / nazar keluarga."
    },
    {
      "id": "volunteering",
      "label": "Layanan Medis / Edukasi",
      "description": "Pemeriksaan kesehatan, stimulasi tumbuh kembang anak."
    },
    {
      "id": "other",
      "label": "Lainnya",
      "description": "Tujuan kunjungan lainnya."
    }
  ],
  "visitorFormPolicy": {
    "organization": "optional",
    "donationNotes": "optional",
    "preventDuplicateSubmissions": true,
    "duplicateSubmissionScope": "email_date"
  },
  "approvalWorkflow": {
    "autoApproveConditions": {
      "enabled": false,
      "allowedPurposeIds": [],
      "allowedDays": []
    },
    "requireDeclineReason": false,
    "requireCancelReason": false,
    "allowCancelApproved": true,
    "pendingSlaNotifyHours": 0,
    "publicSelfServiceEnabled": false,
    "publicCancelEnabled": true,
    "publicRescheduleEnabled": true
  },
  "notificationSettings": {
    "visitorEnabled": true,
    "adminEnabled": true,
    "visitorEvents": {
      "pendingRegistration": true,
      "approval": true,
      "scheduleChange": true,
      "cancellation": true,
      "rejection": true,
      "reminder": true,
      "thankYou": true
    },
    "adminEvents": {
      "newBooking": true,
      "pendingSla": true,
      "dailyDigest": false
    },
    "adminRecipients": []
  },
  "calendarSettings": {
    "enabled": true,
    "titleTemplate": "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)",
    "descriptionTemplate": "RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}",
    "location": "",
    "reminderMinutes": 0,
    "calendarId": ""
  },
  "publicContent": {
    "maintenanceBannerEnabled": false,
    "maintenanceBannerMessage": "",
    "heroTitle": "",
    "heroSubtitle": "",
    "guidelinesText": "",
    "faqText": "",
    "donationWishlistText": "",
    "visitEtiquetteText": "",
    "mapUrl": "",
    "contactHoursText": "",
    "successMessage": "",
    "donationLinkUrl": "",
    "bookingUrl": "",
    "whatsappShareTemplate": "",
    "successConfettiEnabled": true,
    "successConfettiStyle": "fireworks"
  },
  "automationSettings": {
    "autoCompleteGraceHours": 4,
    "reminderEnabled": true,
    "thankYouEnabled": true,
    "thankYouDisabledStatuses": [
      "declined",
      "cancelled",
      "no_show"
    ]
  },
  "securitySettings": {
    "sessionTimeoutHours": 12,
    "consentVersion": "v1",
    "auditRetentionDays": 0
  },
  "operationPolicies": {
    "blockedSlotOverride": {
      "enabled": false,
      "allow": "admin",
      "enforceSlotCapacity": false,
      "enforceDailyCapacity": false
    },
    "leadTimeOverride": {
      "allowAdmin": false
    },
    "slotCapacityOverride": {
      "allowAdmin": false
    },
    "dailyCapacityOverride": {
      "allowAdmin": false
    }
  },
  "emailTemplates": {
    "pendingRegistration": {
      "subject": "[RAnS] Registrasi Kunjungan Diterima - {{bookingId}} (Menunggu Konfirmasi)",
      "description": "Dikirim otomatis sesaat setelah pengunjung mengisi dan mengirim formulir reservasi kunjungan.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Konfirmasi Persetujuan Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style=\"color:#9d174d;\">RESMI DISETUJUI</strong>.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Jadwal Kunjungan Anda</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n                <li><strong>Google Maps:</strong><a href=\"https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Rumah Anak Surga Semarang</a></li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 6px;font-weight:700;color:#0f172a;\">Panduan &amp; Etika Kunjungan</p>\n              <ol style=\"margin:0;padding-left:18px;color:#475569;\">\n                <li style=\"margin:0 0 6px;\">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>\n                <li style=\"margin:0 0 6px;\">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>\n                <li style=\"margin:0;\">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>\n              </ol>\n            </div>\n            <p style=\"margin:0 0 12px;\">Ingin merubah jam &amp; hari kedatangan Anda? Silahkan kunjungi <a href=\"{{bookingURL}}\" style=\"color:#BD428D;font-weight:600;text-decoration:none;\">{{bookingURL}}</a> untuk melakukan perubahan jadwal.</p>\n            <p style=\"margin:0 0 12px;\">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p><br />\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "approvalNotification": {
      "subject": "[RAnS] Kunjungan Anda Telah DISETUJUI & TERJADWAL - {{bookingId}}",
      "description": "Dikirim saat pengurus menyetujui jadwal permohonan kunjungan.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Konfirmasi Persetujuan Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style=\"color:#9d174d;\">RESMI DISETUJUI</strong>.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Jadwal Kunjungan Anda</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n                <li><strong>Google Maps:</strong><a href=\"https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Rumah Anak Surga Semarang</a></li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 6px;font-weight:700;color:#0f172a;\">Panduan &amp; Etika Kunjungan</p>\n              <ol style=\"margin:0;padding-left:18px;color:#475569;\">\n                <li style=\"margin:0 0 6px;\">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>\n                <li style=\"margin:0 0 6px;\">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>\n                <li style=\"margin:0;\">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>\n              </ol>\n            </div>\n            <p style=\"margin:0 0 12px;\">Ingin merubah jam &amp; hari kedatangan Anda? Silahkan kunjungi <a href=\"{{bookingURL}}\" style=\"color:#BD428D;font-weight:600;text-decoration:none;\">{{bookingURL}}</a> untuk melakukan perubahan jadwal.</p>\n            <p style=\"margin:0 0 12px;\">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p><br />\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "scheduleChange": {
      "subject": "[RAnS] Perubahan Jadwal Kunjungan - {{bookingId}}",
      "description": "Dikirim saat pengurus mengubah tanggal/jam reservasi yang masih menunggu konfirmasi.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Perubahan Jadwal Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Jadwal reservasi kunjungan Anda (status: <strong>Menunggu Konfirmasi</strong>) telah diperbarui oleh pengurus. Berikut detail perubahannya:</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Detail Perubahan Jadwal</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Jadwal Sebelumnya:</strong> {{previousVisitDate}} · {{previousTimeSlot}}</li>\n                <li><strong>Jadwal Baru:</strong> {{visitDate}} · {{timeSlot}}</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n              </ul>\n            </div>\n            <p style=\"margin:0 0 12px;\">Reservasi Anda masih menunggu persetujuan. Jika jadwal baru ini sudah sesuai, Anda tidak perlu melakukan tindakan apa pun. Jika ada pertanyaan atau perlu penyesuaian, silakan hubungi pengurus.</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "cancellation": {
      "subject": "[RAnS] Pembatalan Reservasi Kunjungan - {{bookingId}}",
      "description": "Dikirim saat pengunjung membatalkan reservasi melalui layanan mandiri publik.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Pembatalan Reservasi Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Reservasi kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style=\"color:#9d174d;\">DIBATALKAN</strong> sesuai permintaan Anda melalui layanan mandiri. Berikut rincian reservasi yang dibatalkan:</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Rincian Reservasi</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0;font-weight:700;color:#0f172a;\">Alasan/Catatan Pembatalan</p>\n              <p style=\"margin:6px 0 0;color:#475569;\">{{adminNotes}}</p>\n            </div>\n            <p style=\"margin:0 0 12px;\">Jika Anda ingin menjadwalkan kunjungan kembali, silakan ajukan reservasi baru melalui <a href=\"{{bookingURL}}\" style=\"color:#BD428D;font-weight:600;text-decoration:none;\">{{bookingURL}}</a>.</p>\n            <p style=\"margin:0 0 12px;\">Terima kasih atas perhatian dan niat baik Anda. Kami berharap dapat menyambut Anda di kesempatan lain.</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "rejectionNotification": {
      "subject": "[RAnS] Informasi Permohonan Kunjungan - {{bookingId}}",
      "description": "Dikirim saat pengurus belum dapat menyetujui jadwal permohonan kunjungan.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Informasi Permohonan Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Terima kasih atas niat baik dan kepedulian Anda untuk berkunjung ke Rumah Anak Surga Semarang. Mohon maaf, saat ini kami belum dapat menyetujui permohonan kunjungan Anda.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Rincian Permohonan</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Tanggal Kunjungan:</strong> {{visitDate}}</li>\n                <li><strong>Waktu:</strong> {{timeSlot}}</li>\n                <li><strong>Jumlah Pengunjung:</strong> {{visitorCount}} orang</li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0;font-weight:700;color:#0f172a;\">Alasan/Catatan Pengurus</p>\n              <p style=\"margin:6px 0 0;color:#475569;\">{{adminNotes}}</p>\n            </div>\n            <p style=\"margin:0 0 12px;\">Anda dapat mengajukan jadwal alternatif melalui formulir reservasi atau menghubungi kami untuk informasi lebih lanjut.</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n      <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n          <div style=\"font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n          </div>\n        </div>\n      </div>"
    },
    "visitReminder": {
      "subject": "[RAnS] Pengingat Kunjungan - {{bookingId}} ({{visitDate}})",
      "description": "Dikirim otomatis sebagai pengingat sebelum jadwal kunjungan yang telah disetujui.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Pengingat Jadwal Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Ini pengingat ramah bahwa kunjungan Anda ke Rumah Anak Surga Semarang sudah semakin dekat. Kami menantikan kehadiran dan silaturahmi Anda bersama adik-adik.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Detail Kunjungan Anda</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n                <li><strong>Google Maps:</strong><a href=\"https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Rumah Anak Surga Semarang</a></li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 6px;font-weight:700;color:#0f172a;\">Pengingat Singkat</p>\n              <ol style=\"margin:0;padding-left:18px;color:#475569;\">\n                <li style=\"margin:0 0 6px;\">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>\n                <li style=\"margin:0 0 6px;\">Pastikan Anda dalam kondisi sehat (tidak flu/demam) dan menjaga kebersihan tangan saat berinteraksi dengan adik-adik.</li>\n                <li style=\"margin:0;\">Jika ada perubahan rencana, mohon kabari kami agar jadwal dapat kami sesuaikan.</li>\n              </ol>\n            </div>\n            <p style=\"margin:0 0 12px;\">Terima kasih atas perhatian dan niat baik Anda. Sampai jumpa di Rumah Anak Surga Semarang!</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hangat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "thankYouNote": {
      "subject": "[RAnS] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - {{bookingId}}",
      "description": "Dikirim setelah kunjungan selesai dilaksanakan sebagai apresiasi dan doa.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <div style=\"margin:0 0 12px;\"><img src=\"{{logoUrl}}\" width=\"48\" height=\"48\" alt=\"Rumah Anak Surga\" style=\"display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;\" /></div>\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Ucapan Terima Kasih Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Alhamdulillah, terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda ke Rumah Anak Surga Semarang pada {{visitDate}}.</p>\n            <p style=\"margin:0 0 16px;\">Kehadiran, senyuman, serta kehangatan kasih yang Anda berikan sangat berarti bagi kebahagiaan dan tumbuh kembang adik-adik bayi &amp; balita di sini.</p>\n            <p style=\"margin:0 0 16px;\">Kebaikan dan kepedulian Anda adalah pelita harapan bagi mereka. Semoga Allah SWT membalas segala ketulusan, waktu, serta donasi yang telah Anda salurkan dengan kesehatan, keberkahan rizki, dan kebahagiaan berlimpah untuk Anda dan sekeluarga.</p>\n            <p style=\"margin:0 0 16px;\">Pintu silaturahmi Rumah Anak Surga selalu terbuka untuk Anda.</p>\n            <p style=\"margin:0 0 12px;white-space:pre-line;\">Dengan penuh rasa syukur,\n      Keluarga Besar &amp; Adik-Adik Rumah Anak Surga Semarang</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\">\n            <div style=\"font-size:13px;line-height:1.7;color:#334155;\">\n              <p style=\"margin:0 0 12px;color:#64748b;\">\n                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n              </p>\n              <p style=\"margin:0 0 14px;\">\n                <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n              </p>\n              <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n              <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n                {{orgName}}<br>\n                {{orgAddress}}<br>\n                WhatsApp: {{orgPhone}}\n              </p>\n            </div>\n          </div>\n        </div>\n      </div>"
    }
  }
};

var APP_VERSION = "2.3.0";
var SCRIPT_BUILD_ID = "rans-gas-v2.3.0+00f43a1c52c3";
var SCRIPT_BUILD_TIMESTAMP = "2.3.0 source 00f43a1c52c3";
var SCRIPT_BUILD_PROGRESS = "v2.3.0 build 00f43a1c52c3";
/**
 * Capability flags are computed from the code that is actually running, so the
 * dashboard can detect a stale, truncated or partially pasted deployment even
 * when the editor shows the newest source.
 */
function getScriptCapabilities_() {
  var saveSource = "";
  try {
    saveSource = String(saveSystemConfig_);
  } catch (e) {
    saveSource = "";
  }
  return {
    // The split + chunked writer must be present inside saveSystemConfig_ itself,
    // otherwise pasted output was cut short and still writes one giant cell.
    splitConfigStorage: saveSource.indexOf("writeSettingValue_") !== -1,
    chunkedConfigStorage:
      typeof writeSettingValue_ === "function" &&
      String(writeSettingValue_).indexOf("SETTINGS_CHUNK_SUFFIX") !== -1,
    emailTemplateRows: typeof upsertSettingRow_ === "function",
    pendingScheduleEdit: typeof handleUpdateBookingSchedule_ === "function",
    completionMode: typeof autoCompleteExpiredBookings_ === "function",
    activityLogs: typeof handleGetLogs_ === "function",
    auditRetention: typeof pruneAuditLogs_ === "function",
    auditRbacFields: typeof ACTIVITY_LOG_HEADERS !== "undefined" && ACTIVITY_LOG_HEADERS.length >= 21,
    dailyDigest: typeof sendDailyDigest_ === "function",
    adminRoles: typeof getSessionRole_ === "function",
    googleAuth: typeof handleAdminGoogleLogin_ === "function" && typeof verifyGoogleIdToken_ === "function",
    userManagement: typeof handleListAdminUsers_ === "function",
    roleManagement: typeof handleListRoles_ === "function",
    sessionRegistry: typeof revokeUserSessions_ === "function"
  };
}
var SETTINGS_CONFIG_KEY = "SYSTEM_CONFIG";
var SETTINGS_EMAIL_TEMPLATE_PREFIX = "EMAIL_TEMPLATE_";
/**
 * A Google Sheets cell holds at most 50,000 characters. Long settings values
 * are split into `<KEY>__PART2`, `<KEY>__PART3`, ... rows and joined on read, so
 * no configuration payload can ever fail to save because of that limit.
 */
var SETTINGS_CHUNK_SIZE = 40000;
var SETTINGS_CHUNK_SUFFIX = "__PART";
var SETTINGS_MAX_CHUNKS = 40;
var ADMIN_KEY_PROPERTY = "ADMIN_KEY";
var ADMIN_VIEWER_KEY_PROPERTY = "ADMIN_VIEWER_KEY";
var GOOGLE_OAUTH_CLIENT_ID_PROPERTY = "GOOGLE_OAUTH_CLIENT_ID";
var WEBHOOK_SECRET_PROPERTY = "RANS_BOOKING_WEBHOOK_SECRET";
var BOOTSTRAP_SUPERADMIN_EMAIL_PROPERTY = "BOOTSTRAP_SUPERADMIN_EMAIL";
var LEGACY_KEY_AUTH_ENABLED_PROPERTY = "LEGACY_KEY_AUTH_ENABLED";
var SESSION_CACHE_PREFIX = "rans_admin_session_";
var SESSION_TOKEN_DIGEST_MIGRATION_PROPERTY = "SESSION_TOKEN_DIGEST_MIGRATED_V1";
var SESSION_TTL_SECONDS = 12 * 60 * 60;
var BOOKING_SHEET_NAME = "Bookings";
var SETTINGS_SHEET_NAME = "Settings";
var LOGS_SHEET_NAME = "ActivityLogs";
var ERROR_LOGS_SHEET_NAME = "ErrorLogs";
var ADMIN_USERS_SHEET_NAME = "AdminUsers";
var ROLES_SHEET_NAME = "Roles";
var ROLE_PERMISSIONS_SHEET_NAME = "RolePermissions";
var ADMIN_SESSIONS_SHEET_NAME = "AdminSessions";
var IDEMPOTENCY_LEDGER_SHEET_NAME = "IdempotencyLedger";
var LOGIN_ATTEMPT_CACHE_PREFIX = "rans_login_attempt_";
var LOGIN_LOCKOUT_CACHE_PREFIX = "rans_login_lockout_";
var MAX_LOGIN_ATTEMPTS = 5;
var LOGIN_LOCKOUT_SECONDS = 15 * 60;
var BOOKING_HEADERS = [
  "Booking ID", "Timestamp", "Nama Pengunjung", "Email", "WhatsApp",
  "Organisasi / Komunitas", "Tanggal Kunjungan", "Jam Mulai", "Jam Selesai",
  "Jumlah Pengunjung", "Tujuan Kunjungan", "Catatan / Donasi", "Status",
  "Admin Notes", "Kode Konfirmasi", "Reminder Sent", "Thank You Sent",
  "Consent Version", "Calendar Event ID", "Calendar Synced At", "Calendar ID",
  "Actual Visitor Count", "Attendance Status", "Attended At", "Attendance Notes"
];
var VALID_STATUSES = ["pending", "approved", "declined", "completed", "cancelled", "no_show"];
var MONTH_NAMES_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
var SHORT_MONTH_NAMES_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
var DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var SUPPORTED_DATE_FORMATS = [
  "DD/MM/YYYY", "DD-MM-YYYY", "DD.MM.YYYY", "D MMM YYYY",
  "D MMMM YYYY", "YYYY-MM-DD", "MMMM D, YYYY", "dddd, D MMMM YYYY"
];
var SUPPORTED_TIME_FORMATS = ["HH:mm", "HH.mm", "h:mm A"];
var DEFAULT_PURPOSE_LABELS = {
  silaturahmi: "Silaturahmi & Interaksi Kasih",
  donation: "Penyerahan Donasi Fisik",
  celebration: "Syukuran / Tasyakuran",
  volunteering: "Layanan Medis / Edukasi",
  other: "Lainnya"
};

function normalizeVisitPurposes_(value) {
  var defaults = Array.isArray(DEFAULT_CONFIG.visitPurposes) && DEFAULT_CONFIG.visitPurposes.length
    ? DEFAULT_CONFIG.visitPurposes
    : [
        { id: "silaturahmi", label: "Silaturahmi & Interaksi Kasih", description: "Bermain dan menyapa langsung bayi & balita di area panti." },
        { id: "donation", label: "Penyerahan Donasi Fisik", description: "Menyerahkan susu formula, popok bayi, sembako, atau pakaian." },
        { id: "celebration", label: "Syukuran / Tasyakuran", description: "Berbagi kebahagiaan syukuran ulang tahun / nazar keluarga." },
        { id: "volunteering", label: "Layanan Medis / Edukasi", description: "Pemeriksaan kesehatan, stimulasi tumbuh kembang anak." },
        { id: "other", label: "Lainnya", description: "Tujuan kunjungan lainnya." }
      ];
  if (!Array.isArray(value) || value.length === 0) return JSON.parse(JSON.stringify(defaults));
  var seen = {};
  var normalized = [];
  for (var i = 0; i < value.length; i++) {
    var item = value[i];
    if (!item || typeof item !== "object") continue;
    var label = String(item.label || "").trim();
    var id = String(item.id || "").trim();
    if (!id && label) {
      id = String(label)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
    }
    if (!id) id = "purpose-" + (normalized.length + 1);
    id = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("purpose-" + (normalized.length + 1));
    var baseId = id;
    var n = 2;
    while (seen[id]) id = baseId + "-" + (n++);
    seen[id] = true;

    var minVisitors;
    var maxVisitors;
    if (item.minVisitors !== null && item.minVisitors !== undefined && item.minVisitors !== "") {
      var minN = Math.floor(Number(item.minVisitors));
      if (isFinite(minN) && minN >= 1) minVisitors = Math.min(1000, minN);
    }
    if (item.maxVisitors !== null && item.maxVisitors !== undefined && item.maxVisitors !== "") {
      var maxN = Math.floor(Number(item.maxVisitors));
      if (isFinite(maxN) && maxN >= 1) maxVisitors = Math.min(1000, maxN);
    }
    if (minVisitors !== undefined && maxVisitors !== undefined && maxVisitors < minVisitors) {
      maxVisitors = minVisitors;
    }
    var extraInstructions = String(item.extraInstructions || "").trim().slice(0, 500);
    var approvalMode = String(item.approvalMode == null ? "" : item.approvalMode).trim();
    if (approvalMode !== "manual" && approvalMode !== "auto_confirm") approvalMode = "";

    var isPublished = !(item.isPublished === false || item.isPublished === "false");
    var out = {
      id: id,
      label: label || id,
      description: String(item.description || "").trim(),
      isPublished: isPublished
    };
    if (minVisitors !== undefined) out.minVisitors = minVisitors;
    if (maxVisitors !== undefined) out.maxVisitors = maxVisitors;
    if (item.requiresOrganization === true || item.requiresOrganization === "true") out.requiresOrganization = true;
    if (item.requiresDonationNotes === true || item.requiresDonationNotes === "true") out.requiresDonationNotes = true;
    if (extraInstructions) out.extraInstructions = extraInstructions;
    if (approvalMode) out.approvalMode = approvalMode;
    normalized.push(out);
  }
  return normalized.length ? normalized : JSON.parse(JSON.stringify(defaults));
}

function getValidPurposes_(config) {
  var purposes = normalizeVisitPurposes_((config || getSystemConfig_()).visitPurposes);
  var ids = [];
  for (var i = 0; i < purposes.length; i++) ids.push(purposes[i].id);
  return ids;
}

function getPurposeLabel_(purposeId, config) {
  var id = String(purposeId || "").trim();
  var purposes = normalizeVisitPurposes_((config || getSystemConfig_()).visitPurposes);
  for (var i = 0; i < purposes.length; i++) {
    if (purposes[i].id === id) return purposes[i].label;
  }
  if (DEFAULT_PURPOSE_LABELS[id]) return DEFAULT_PURPOSE_LABELS[id];
  return id || "";
}

/* ============================ SETUP & SHEETS ============================ */

function getSpreadsheet() {
  if (SPREADSHEET_ID && String(SPREADSHEET_ID).trim() !== "") {
    try {
      return SpreadsheetApp.openById(String(SPREADSHEET_ID).trim());
    } catch (e) {
      Logger.log("Gagal membuka spreadsheet via SPREADSHEET_ID: " + e.toString());
    }
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  throw new Error(
    "Spreadsheet tidak ditemukan. Jika script standalone (script.google.com), " +
    "isi SPREADSHEET_ID di Code.gs dengan ID Google Spreadsheet Anda."
  );
}

function getOrCreateSheet_(name, headers) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#FCE4EC");
    sheet.setFrozenRows(1);
  } else {
    // Fill headers added by newer versions (e.g. Consent Version) without
    // reordering columns or touching data rows. Existing non-empty header
    // labels are preserved.
    var lastColumn = Math.max(sheet.getLastColumn(), headers.length);
    var existing = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
    var nextHeaders = [];
    var needsWrite = false;
    for (var i = 0; i < headers.length; i++) {
      var label = String(existing[i] == null ? "" : existing[i]).trim();
      if (!label) needsWrite = true;
      nextHeaders.push(label || headers[i]);
    }
    if (needsWrite) {
      sheet
        .getRange(1, 1, 1, headers.length)
        .setValues([nextHeaders])
        .setFontWeight("bold")
        .setBackground("#FCE4EC");
    }
  }
  return sheet;
}

function getBookingSheet_() {
  return getOrCreateSheet_(BOOKING_SHEET_NAME, BOOKING_HEADERS);
}

function getSettingsSheet_() {
  return getOrCreateSheet_(SETTINGS_SHEET_NAME, ["Key", "Value", "Description", "Last Updated"]);
}

/**
 * ActivityLogs schema.
 *
 * The first seven columns keep their historical positions so older readers and
 * six-column sheets remain valid. RBAC audit fields are appended after Details;
 * `getOrCreateSheet_` fills the new headers without reordering existing data.
 */
var ACTIVITY_LOG_HEADERS = [
  "Log ID", "Timestamp", "Action", "Booking ID", "Actor", "Status", "Details",
  "Actor User ID", "Actor Google Subject ID", "Actor Email", "Actor Display Name",
  "Actor Username", "Actor Role", "Target Type", "Target ID", "Previous Value",
  "New Value", "Request ID", "Outcome", "IP Address", "User Agent"
];

function getLogsSheet_() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName(LOGS_SHEET_NAME);
  if (sheet && sheet.getLastColumn() === 6) {
    var existing = sheet.getRange(1, 1, 1, 6).getValues()[0];
    var col6 = String(existing[5] == null ? "" : existing[5]).trim().toLowerCase();
    if (col6 === "details" || col6 === "detail") {
      // Migrate old 6-col layout: insert Status before Details.
      sheet.insertColumnBefore(6);
      sheet.getRange(1, 6).setValue("Status").setFontWeight("bold").setBackground("#FCE4EC");
    }
  }
  return getOrCreateSheet_(LOGS_SHEET_NAME, ACTIVITY_LOG_HEADERS);
}

function getErrorLogsSheet_() {
  return getOrCreateSheet_(ERROR_LOGS_SHEET_NAME, ["Log ID", "Timestamp", "Severity", "Action", "Booking ID", "Message", "Stack"]);
}

var IDEMPOTENCY_LEDGER_HEADERS = [
  "Cache Key", "Idempotency Key", "Action", "Scope", "Fingerprint",
  "Response JSON", "Created At", "Expires At"
];

function getIdempotencyLedgerSheet_() {
  return getOrCreateSheet_(IDEMPOTENCY_LEDGER_SHEET_NAME, IDEMPOTENCY_LEDGER_HEADERS);
}

/**
 * Writes a structured error entry to the ErrorLogs sheet.
 * Always use this inside catch blocks instead of Logger.log alone.
 */
function appendErrorLog_(severity, action, bookingId, message, stack) {
  try {
    getErrorLogsSheet_().appendRow([
      "err-" + Date.now(),
      new Date().toISOString(),
      severity || "ERROR",
      action || "",
      bookingId || "",
      String(message || "").substring(0, 500),
      String(stack || "").substring(0, 1000)
    ]);
  } catch (e) {
    Logger.log("appendErrorLog_ fallback: " + e.toString());
  }
}

/**
 * Run this once after pasting the script to create the sheets, permissions,
 * daily trigger, roles and initial Super Admin account. Legacy keys are not
 * generated or enabled by setup.
 */
function initialSetup() {
  var ss = getSpreadsheet();
  getBookingSheet_();
  getSettingsSheet_();
  getLogsSheet_();
  getErrorLogsSheet_();
  getIdempotencyLedgerSheet_();
  if (typeof getAdminUsersSheet_ === "function") getAdminUsersSheet_();
  if (typeof getRolesSheet_ === "function") getRolesSheet_();
  if (typeof getRolePermissionsSheet_ === "function") getRolePermissionsSheet_();
  if (typeof getAdminSessionsSheet_ === "function") getAdminSessionsSheet_();
  if (typeof ensureDefaultRoles_ === "function") ensureDefaultRoles_();
  if (typeof ensureBootstrapSuperAdmin_ === "function") ensureBootstrapSuperAdmin_();
  if (typeof pruneExpiredSessionRows_ === "function") pruneExpiredSessionRows_();
  try {
    setupDailyTrigger();
  } catch (e) {
    Logger.log("Trigger setup info: " + e.toString());
  }
  appendLog_("INIT", "Admin", "Spreadsheet initialized: " + ss.getName(), "");
  Logger.log("Setup Rumah Anak Surga selesai. Google Sign-In dan RBAC siap dikonfigurasi.");
}

function testRun() {
  Logger.log("Memulai test run Rumah Anak Surga...");
  initialSetup();
  Logger.log("Test run BERHASIL! Struktur sheet, roles, dan bootstrap admin siap digunakan.");
}

/** Explicitly returns the configured legacy key to a trusted script editor.
 * Do not call from triggers or share execution output; Google Sign-In is the
 * normal authentication path.
 */
function showAdminKey() {
  return getAdminKey_();
}

/**
 * Rotates the optional legacy bridge key. The secret is never written to logs
 * or emailed. Use showAdminKey() only from a trusted Apps Script editor if a
 * controlled recovery actually requires retrieving it.
 */
function rotateAdminKey() {
  var props = PropertiesService.getScriptProperties();
  var newKey = Utilities.getUuid().replace(/-/g, "").substring(0, 48);
  props.setProperty(ADMIN_KEY_PROPERTY, newKey);
  appendLog_("KEY_ROTATION", "Admin", "Legacy admin key rotated", "");
  return "Legacy admin key rotated. The new key is not logged or emailed.";
}

function ensureAdminKey_() {
  // Legacy keys are opt-in; setup must never create or reveal one implicitly.
  return getAdminKey_();
}

/**
 * Optional read-only key. Absent/empty disables viewer logins entirely, which
 * keeps deployments that only have an ADMIN_KEY unchanged.
 */
function getViewerKey_() {
  try {
    var props = PropertiesService.getScriptProperties();
    return String(props.getProperty(ADMIN_VIEWER_KEY_PROPERTY) || "").trim();
  } catch (e) {
    return "";
  }
}

function getAdminKey_() {
  try {
    return String(PropertiesService.getScriptProperties().getProperty(ADMIN_KEY_PROPERTY) || "").trim();
  } catch (e) {
    return "";
  }
}

/* ========================= RBAC / GOOGLE AUTH =========================== */

var BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL = "ransbookingsystem@gmail.com";

var PERMISSION_IDS_ = [
  "dashboard.view",
  "bookings.view", "bookings.create", "bookings.edit", "bookings.approve", "bookings.decline", "bookings.cancel", "bookings.complete", "bookings.reschedule", "bookings.export",
  "calendar.view", "calendar.manage",
  "emails.view", "emails.send_test",
  "config.view", "config.edit", "config.manage_integrations",
  "audit.view", "audit.export",
  "users.view", "users.create", "users.edit", "users.suspend", "users.delete", "users.assign_roles",
  "roles.view", "roles.create", "roles.edit", "roles.delete", "roles.assign_permissions",
  "system.view", "system.manage_sessions"
];

function getDefaultRoles_() {
  var all = PERMISSION_IDS_.slice();
  return [
    {
      id: "role_super_admin",
      name: "Super Admin",
      description: "Akses penuh sistem. Tidak dapat dihapus.",
      permissions: all,
      isSystem: true,
      protected: true
    },
    {
      id: "role_administrator",
      name: "Administrator",
      description: "Administrasi operasional penuh kecuali manajemen peran/sistem sensitif tertentu.",
      permissions: all.filter(function (p) {
        return (p.indexOf("roles.") !== 0 || p === "roles.view") && p !== "system.manage_sessions" && p !== "users.delete";
      }),
      isSystem: true,
      protected: false
    },
    {
      id: "role_booking_manager",
      name: "Booking Manager",
      description: "Mengelola reservasi, kalender, dan komunikasi operasional.",
      permissions: [
        "dashboard.view",
        "bookings.view", "bookings.create", "bookings.edit", "bookings.approve", "bookings.decline", "bookings.cancel", "bookings.complete", "bookings.reschedule", "bookings.export",
        "calendar.view", "calendar.manage",
        "emails.view", "emails.send_test",
        "audit.view"
      ],
      isSystem: true,
      protected: false
    },
    {
      id: "role_viewer",
      name: "Viewer",
      description: "Akses baca-saja untuk pemantauan.",
      permissions: ["dashboard.view", "bookings.view", "calendar.view", "emails.view", "config.view", "audit.view", "users.view", "roles.view", "system.view"],
      isSystem: true,
      protected: false
    }
  ];
}

function getAdminUsersSheet_() {
  return getOrCreateSheet_(ADMIN_USERS_SHEET_NAME, [
    "User ID", "Google Subject ID", "Email", "Display Name", "Username",
    "Role ID", "Account Status", "Created At", "Created By", "Updated At", "Updated By",
    "Last Login At", "Last Login IP", "Notes", "Avatar URL", "Preferences"
  ]);
}

function getRolesSheet_() {
  return getOrCreateSheet_(ROLES_SHEET_NAME, [
    "Role ID", "Name", "Description", "Is System", "Protected", "Created At", "Created By", "Updated At", "Updated By"
  ]);
}

function getRolePermissionsSheet_() {
  return getOrCreateSheet_(ROLE_PERMISSIONS_SHEET_NAME, [
    "Role ID", "Permission ID"
  ]);
}

function digestSessionToken_(token) {
  var value = String(token || "").trim();
  if (!value) return "";
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value, Utilities.Charset.UTF_8);
  var hex = "";
  for (var i = 0; i < digest.length; i++) {
    var byte = (Number(digest[i]) + 256) % 256;
    hex += (byte < 16 ? "0" : "") + byte.toString(16);
  }
  return hex;
}

function getSessionCacheKey_(token) {
  return SESSION_CACHE_PREFIX + digestSessionToken_(token);
}

/** Hash historic tokens and revoke old sessions once during deployment upgrade. */
function migrateSessionRegistryTokenDigests_(sheet) {
  var properties = PropertiesService.getScriptProperties();
  if (properties.getProperty(SESSION_TOKEN_DIGEST_MIGRATION_PROPERTY) === "true") return;
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var rows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
    var digests = [];
    var revokedAt = [];
    var now = new Date().toISOString();
    for (var i = 0; i < rows.length; i++) {
      var stored = String(rows[i][0] || "").trim();
      digests.push([/^[a-f0-9]{64}$/i.test(stored) ? stored.toLowerCase() : digestSessionToken_(stored)]);
      revokedAt.push([String(rows[i][5] || "").trim() || now]);
    }
    sheet.getRange(2, 1, digests.length, 1).setValues(digests);
    sheet.getRange(2, 6, revokedAt.length, 1).setValues(revokedAt);
  }
  properties.setProperty(SESSION_TOKEN_DIGEST_MIGRATION_PROPERTY, "true");
}

function getAdminSessionsSheet_() {
  var lock = LockService.getScriptLock();
  var acquired = false;
  try {
    // This is also reached from cache-miss/read paths. Serialize sheet creation
    // and the one-time token-digest migration; do not reacquire a ScriptLock
    // already held by the enclosing doPost operation.
    if (!(typeof lock.hasLock === "function" && lock.hasLock())) {
      if (!lock.tryLock(15000)) throw new Error("Unable to lock AdminSessions for initialization.");
      acquired = true;
    }
    var sheet = getOrCreateSheet_(ADMIN_SESSIONS_SHEET_NAME, [
      "Token", "User ID", "Email", "Created At", "Expires At", "Revoked At", "IP Address", "User Agent"
    ]);
    migrateSessionRegistryTokenDigests_(sheet);
    return sheet;
  } finally {
    if (acquired) lock.releaseLock();
  }
}

/**
 * Records a newly issued token so it can be revoked before natural expiry.
 * The cache remains the hot-path source of truth; the sheet is the registry
 * used for administrative revocation. Retries once because a missing registry
 * row causes premature logout when CacheService evicts early.
 */
function registerSession_(token, session, ttlSeconds, meta) {
  if (!token || !session) return;
  var sessionType = session.type === "user" ? "user" : "legacy";
  meta = meta || {};
  var now = new Date();
  var expiresAt = new Date(now.getTime() + Math.max(60, Number(ttlSeconds) || 0) * 1000);
  var row = [
    digestSessionToken_(token),
    sessionType === "user" ? (session.userId || "") : "__legacy__",
    sessionType === "user" ? (session.email || "") : (session.role === "viewer" ? "viewer" : "owner"),
    now.toISOString(),
    expiresAt.toISOString(),
    "",
    meta.ipAddress || "",
    meta.userAgent || ""
  ];

  var lastErr = null;
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      getAdminSessionsSheet_().appendRow(row);
      return;
    } catch (e) {
      lastErr = e;
      Utilities.sleep(200 * (attempt + 1));
    }
  }
  Logger.log("registerSession_ warning: " + String(lastErr));
  try {
    appendErrorLog_("WARN", "registerSession_", String(token).slice(0, 8) + "…", String(lastErr), lastErr && lastErr.stack ? lastErr.stack : "");
  } catch (e2) {
    Logger.log("registerSession_ error-log warning: " + String(e2));
  }
}

function markSessionRevoked_(token) {
  try {
    if (!token) return;
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var now = new Date().toISOString();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || "") !== digestSessionToken_(token)) continue;
      if (!data[i][5]) sheet.getRange(i + 1, 6).setValue(now);
      break;
    }
  } catch (e) {
    Logger.log("markSessionRevoked_ warning: " + e.toString());
  }
}

/** Removes every cached session token for a user and marks registry rows revoked. */
function revokeUserSessions_(userId, reason) {
  var target = String(userId || "").trim();
  if (!target) return 0;
  var removed = 0;
  try {
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var now = new Date().toISOString();
    var cache = CacheService.getScriptCache();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][1] || "") !== target) continue;
      var tokenDigest = String(data[i][0] || "");
      if (!tokenDigest) continue;
      if (!data[i][5]) {
        cache.remove(SESSION_CACHE_PREFIX + tokenDigest);
        sheet.getRange(i + 1, 6).setValue(now);
        removed++;
      }
    }
  } catch (e) {
    Logger.log("revokeUserSessions_ warning: " + e.toString());
  }
  if (removed > 0) {
    appendLog_("AUTH_SESSION_REVOKED", "System", "Revoked " + removed + " session(s) for user " + target + (reason ? ": " + reason : ""), "", "success");
  }
  return removed;
}

function refreshUserSessionProfiles_(userId, profile) {
  var target = String(userId || "").trim();
  if (!target) return 0;
  var updated = 0;
  try {
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var nowMs = Date.now();
    var cache = CacheService.getScriptCache();
    var defaultTtl = typeof getSessionTtlSeconds_ === "function" ? getSessionTtlSeconds_(getSystemConfig_()) : SESSION_TTL_SECONDS;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][1] || "") !== target) continue;
      if (String(data[i][5] || "").trim()) continue;
      var expiresMs = new Date(data[i][4]).getTime();
      if (!isFinite(expiresMs) || expiresMs <= nowMs) continue;
      var tokenDigest = String(data[i][0] || "");
      if (!tokenDigest) continue;
      var raw = cache.get(SESSION_CACHE_PREFIX + tokenDigest);
      if (!raw) continue;
      try {
        var session = JSON.parse(raw);
        if (!session || session.type !== "user") continue;
        session.displayName = String(profile.displayName || "");
        session.username = String(profile.username || "");
        session.email = String(profile.email || session.email || "");
        var ttl = Math.max(60, Math.floor((expiresMs - nowMs) / 1000));
        if (!isFinite(ttl) || ttl <= 0) ttl = defaultTtl;
        var cacheTtl = Math.min(21600, ttl);
        cache.put(SESSION_CACHE_PREFIX + tokenDigest, JSON.stringify(session), cacheTtl);
        updated++;
      } catch (e) {}
    }
  } catch (e) {
    Logger.log("refreshUserSessionProfiles_ warning: " + e.toString());
  }
  return updated;
}

function rehydrateUserSessionFromRegistry_(token) {
  var t = String(token || "").trim();
  if (!t) return null;
  var tokenDigest = digestSessionToken_(t);

  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      var sheet = getAdminSessionsSheet_();
      var data = sheet.getDataRange().getValues();
      var nowMs = Date.now();
      var row = null;
      for (var i = 1; i < data.length; i++) {
        if (String(data[i][0] || "") === tokenDigest) { row = data[i]; break; }
      }
      if (!row) return null;

      var revokedAt = String(row[5] || "").trim();
      if (revokedAt) return null;

      var expiresMs = new Date(row[4]).getTime();
      if (!isFinite(expiresMs) || expiresMs <= nowMs) return null;

      var userId = String(row[1] || "").trim();
      var legacyRoleHint = String(row[2] || "").trim().toLowerCase();

      var session;
      if (userId === "__legacy__") {
        session = {
          type: "legacy",
          role: legacyRoleHint === "viewer" ? "viewer" : "owner",
          permissions: []
        };
      } else {
        var user = typeof findAdminUserById_ === "function" ? findAdminUserById_(userId) : null;
        if (!user) {
          // Transient sheet/cache miss: retry once before treating as invalid.
          if (attempt === 0) {
            Utilities.sleep(150);
            continue;
          }
          return null;
        }
        if (String(user.status || "active").toLowerCase() === "suspended") return null;

        var role = typeof getRoleById_ === "function" ? getRoleById_(user.roleId) : null;
        var permissions = role && Array.isArray(role.permissions) ? role.permissions : [];
        var isSuperAdmin = typeof isSuperAdminRoleId_ === "function" ? isSuperAdminRoleId_(user.roleId) : String(user.roleId || "") === "role_super_admin";
        var hasWrite = typeof hasAnyWritePermission_ === "function" ? hasAnyWritePermission_(permissions) : permissions.some(function (p) { return String(p || "").indexOf(".view") === -1; });

        session = {
          type: "user",
          userId: user.id || userId,
          googleSubjectId: user.googleSubjectId || "",
          email: user.email || legacyRoleHint,
          displayName: user.displayName || "",
          username: user.username || "",
          roleId: user.roleId || (role ? role.id : ""),
          roleName: role ? role.name : "",
          permissions: permissions,
          role: isSuperAdmin || hasWrite ? "owner" : "viewer"
        };
      }

      var remainingSeconds = Math.max(60, Math.floor((expiresMs - nowMs) / 1000));
      var cacheTtl = Math.min(21600, remainingSeconds);
      CacheService.getScriptCache().put(SESSION_CACHE_PREFIX + tokenDigest, JSON.stringify(session), cacheTtl);
      return session;
    } catch (e) {
      Logger.log("rehydrateUserSessionFromRegistry_ warning (attempt " + (attempt + 1) + "): " + e.toString());
      if (attempt === 0) {
        Utilities.sleep(150);
        continue;
      }
      return null;
    }
  }
  return null;
}

function pruneExpiredSessionRows_() {
  try {
    var sheet = getAdminSessionsSheet_();
    var data = sheet.getDataRange().getValues();
    var now = Date.now();
    var cutoff = now - 7 * 24 * 60 * 60 * 1000;
    for (var i = data.length - 1; i >= 1; i--) {
      var expires = new Date(data[i][4]).getTime();
      var revoked = String(data[i][5] || "").trim();
      if ((Number.isFinite(expires) && expires < cutoff) || (revoked && new Date(revoked).getTime() < cutoff)) {
        sheet.deleteRow(i + 1);
      }
    }
  } catch (e) {
    Logger.log("pruneExpiredSessionRows_ warning: " + e.toString());
  }
}

function normalizeEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeUsername_(value) {
  return String(value || "").trim();
}

function validateUsername_(username) {
  var value = normalizeUsername_(username);
  if (!value) return "Username wajib diisi.";
  if (value.length < 3 || value.length > 32) return "Username harus 3-32 karakter.";
  if (!/^[A-Za-z0-9._-]+$/.test(value)) return "Username hanya boleh berisi huruf, angka, titik (.), underscore (_), atau strip (-), tanpa spasi.";
  return "";
}

function isUsernameTaken_(username, excludeUserId) {
  var target = normalizeUsername_(username).toLowerCase();
  if (!target) return false;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (excludeUserId && String(users[i].id || "") === String(excludeUserId)) continue;
    if (normalizeUsername_(users[i].username).toLowerCase() === target) return true;
  }
  return false;
}

function getScriptProperty_(key) {
  try {
    return String(PropertiesService.getScriptProperties().getProperty(key) || "").trim();
  } catch (e) {
    return "";
  }
}

function getGoogleOAuthClientId_() {
  return getScriptProperty_(GOOGLE_OAUTH_CLIENT_ID_PROPERTY);
}

function getBootstrapSuperAdminEmail_() {
  return normalizeEmail_(getScriptProperty_(BOOTSTRAP_SUPERADMIN_EMAIL_PROPERTY) || BOOTSTRAP_SUPERADMIN_DEFAULT_EMAIL);
}

function isLegacyKeyAuthEnabled_() {
  var raw = getScriptProperty_(LEGACY_KEY_AUTH_ENABLED_PROPERTY).toLowerCase();
  if (!raw) return false; // fail closed; explicitly enable only for controlled migration/recovery
  return raw === "true" || raw === "1" || raw === "yes";
}

function ensureDefaultRoles_() {
  var rolesSheet = getRolesSheet_();
  var permsSheet = getRolePermissionsSheet_();
  var roleData = rolesSheet.getDataRange().getValues();
  var existingRoleIds = {};
  for (var i = 1; i < roleData.length; i++) {
    var rid = String(roleData[i][0] || "").trim();
    if (rid) existingRoleIds[rid] = i + 1;
  }
  var permData = permsSheet.getDataRange().getValues();
  var existingPerms = {};
  for (var p = 1; p < permData.length; p++) {
    var prid = String(permData[p][0] || "").trim();
    var pid = String(permData[p][1] || "").trim();
    if (!prid || !pid) continue;
    existingPerms[prid + "::" + pid] = true;
  }

  var defaults = getDefaultRoles_();
  var now = new Date().toISOString();
  var wrote = false;
  for (var d = 0; d < defaults.length; d++) {
    var role = defaults[d];
    if (!existingRoleIds[role.id]) {
      rolesSheet.appendRow([
        role.id, role.name, role.description || "", role.isSystem ? true : false, role.protected ? true : false,
        now, "system", now, "system"
      ]);
      wrote = true;
    }
    for (var k = 0; k < role.permissions.length; k++) {
      var key = role.id + "::" + role.permissions[k];
      if (!existingPerms[key]) {
        permsSheet.appendRow([role.id, role.permissions[k]]);
        existingPerms[key] = true;
        wrote = true;
      }
    }
  }
  if (wrote) clearRbacCache_();
}

var RBAC_ROLES_CACHE_KEY_ = "rbac_roles_v1";
var RBAC_USERS_CACHE_KEY_ = "rbac_users_v1";
var RBAC_CACHE_TTL_SEC_ = 120;

function clearRbacCache_() {
  try {
    CacheService.getScriptCache().removeAll([RBAC_ROLES_CACHE_KEY_, RBAC_USERS_CACHE_KEY_]);
  } catch (e) {}
}

function readRoles_() {
  try {
    var cached = CacheService.getScriptCache().get(RBAC_ROLES_CACHE_KEY_);
    if (cached) {
      var cachedRoles = JSON.parse(cached);
      // Invalidate stale cache when code-defined default system roles gained permissions.
      var defaults = getDefaultRoles_();
      var stale = false;
      for (var d = 0; d < defaults.length && !stale; d++) {
        var def = defaults[d];
        var found = null;
        for (var c = 0; c < cachedRoles.length; c++) {
          if (cachedRoles[c].id === def.id) { found = cachedRoles[c]; break; }
        }
        if (!found) { stale = true; break; }
        var have = {};
        var perms = found.permissions || [];
        for (var p = 0; p < perms.length; p++) have[perms[p]] = true;
        for (var k = 0; k < def.permissions.length; k++) {
          if (!have[def.permissions[k]]) { stale = true; break; }
        }
      }
      if (!stale) return cachedRoles;
      clearRbacCache_();
    }
  } catch (e) {}
  ensureDefaultRoles_();
  try {
    var cached2 = CacheService.getScriptCache().get(RBAC_ROLES_CACHE_KEY_);
    if (cached2) return JSON.parse(cached2);
  } catch (e) {}

  var roleData = getRolesSheet_().getDataRange().getValues();
  var permData = getRolePermissionsSheet_().getDataRange().getValues();
  var permsByRole = {};
  for (var p = 1; p < permData.length; p++) {
    var rid = String(permData[p][0] || "").trim();
    var pid = String(permData[p][1] || "").trim();
    if (!rid || !pid) continue;
    if (!permsByRole[rid]) permsByRole[rid] = [];
    if (permsByRole[rid].indexOf(pid) === -1) permsByRole[rid].push(pid);
  }
  var roles = [];
  for (var i = 1; i < roleData.length; i++) {
    var row = roleData[i];
    var id = String(row[0] || "").trim();
    if (!id) continue;
    roles.push({
      id: id,
      name: String(row[1] || "").trim(),
      description: String(row[2] || "").trim(),
      isSystem: row[3] === true || String(row[3]).toLowerCase() === "true",
      protected: row[4] === true || String(row[4]).toLowerCase() === "true",
      createdAt: toIsoString_(row[5]),
      createdBy: String(row[6] || ""),
      updatedAt: toIsoString_(row[7]),
      updatedBy: String(row[8] || ""),
      permissions: permsByRole[id] || []
    });
  }
  try { CacheService.getScriptCache().put(RBAC_ROLES_CACHE_KEY_, JSON.stringify(roles), RBAC_CACHE_TTL_SEC_); } catch (e) {}
  return roles;
}

function getRoleById_(roleId) {
  var roles = readRoles_();
  for (var i = 0; i < roles.length; i++) {
    if (roles[i].id === roleId) return roles[i];
  }
  return null;
}

function getAdminUsers_() {
  try {
    var cached = CacheService.getScriptCache().get(RBAC_USERS_CACHE_KEY_);
    if (cached) return JSON.parse(cached);
  } catch (e) {}
  getAdminUsersSheet_();
  ensureDefaultRoles_();

  var data = getAdminUsersSheet_().getDataRange().getValues();
  var users = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var id = String(row[0] || "").trim();
    if (!id) continue;
    users.push({
      id: id,
      googleSubjectId: String(row[1] || "").trim(),
      email: normalizeEmail_(row[2]),
      displayName: String(row[3] || "").trim(),
      username: String(row[4] || "").trim(),
      roleId: String(row[5] || "").trim(),
      status: String(row[6] || "").trim().toLowerCase() === "suspended" ? "suspended" : "active",
      createdAt: toIsoString_(row[7]),
      createdBy: String(row[8] || ""),
      updatedAt: toIsoString_(row[9]),
      updatedBy: String(row[10] || ""),
      lastLoginAt: toIsoString_(row[11]),
      lastLoginIp: String(row[12] || "").trim(),
      notes: String(row[13] || "").trim(),
      avatarUrl: String(row[14] || "").trim(),
      preferences: parseUserPreferences_(row[15])
    });
  }
  try { CacheService.getScriptCache().put(RBAC_USERS_CACHE_KEY_, JSON.stringify(users), RBAC_CACHE_TTL_SEC_); } catch (e) {}
  return users;
}

function findAdminUserByEmail_(email) {
  var target = normalizeEmail_(email);
  if (!target) return null;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (normalizeEmail_(users[i].email) === target) return users[i];
  }
  return null;
}

function findAdminUserBySubject_(sub) {
  var target = String(sub || "").trim();
  if (!target) return null;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (String(users[i].googleSubjectId || "").trim() === target) return users[i];
  }
  return null;
}

function findAdminUserById_(userId) {
  var target = String(userId || "").trim();
  if (!target) return null;
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === target) return users[i];
  }
  return null;
}

function writeAdminUserRow_(user) {
  var sheet = getAdminUsersSheet_();
  var data = sheet.getDataRange().getValues();
  var rowValues = [
    user.id || "",
    user.googleSubjectId || "",
    normalizeEmail_(user.email),
    user.displayName || "",
    user.username || "",
    user.roleId || "",
    user.status === "suspended" ? "suspended" : "active",
    user.createdAt || new Date().toISOString(),
    user.createdBy || "",
    user.updatedAt || new Date().toISOString(),
    user.updatedBy || "",
    user.lastLoginAt || "",
    user.lastLoginIp || "",
    user.notes || "",
    user.avatarUrl || "",
    user.preferences && Object.keys(user.preferences).length ? JSON.stringify(user.preferences) : ""
  ];
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0] || "").trim() === String(user.id)) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      clearRbacCache_();
      return user;
    }
  }
  sheet.appendRow(rowValues);
  clearRbacCache_();
  return user;
}

function ensureBootstrapSuperAdmin_() {
  ensureDefaultRoles_();
  var bootstrapEmail = getBootstrapSuperAdminEmail_();
  if (!bootstrapEmail) return null;

  var existing = findAdminUserByEmail_(bootstrapEmail);
  var now = new Date().toISOString();
  if (existing) {
    // Never silently downgrade an existing Super Admin; ensure active/protected owner exists.
    var changed = false;
    if (existing.roleId !== "role_super_admin") {
      existing.roleId = "role_super_admin";
      changed = true;
    }
    if (existing.status !== "active") {
      existing.status = "active";
      changed = true;
    }
    if (!existing.displayName) { existing.displayName = "Super Admin"; changed = true; }
    if (changed) {
      existing.updatedAt = now;
      existing.updatedBy = "system:bootstrap";
      writeAdminUserRow_(existing);
      appendLog_("SUPERADMIN_BOOTSTRAP_ENSURED", "System", "Bootstrap Super Admin ensured for " + bootstrapEmail, "", "success");
    }
    return existing;
  }

  var user = {
    id: "usr-" + Utilities.getUuid(),
    googleSubjectId: "",
    email: bootstrapEmail,
    displayName: "Optikal Bahari Super Admin",
    username: "optikalbahari",
    roleId: "role_super_admin",
    status: "active",
    createdAt: now,
    createdBy: "system:bootstrap",
    updatedAt: now,
    updatedBy: "system:bootstrap",
    lastLoginAt: "",
    lastLoginIp: "",
    notes: "Initial bootstrap Super Admin"
  };
  writeAdminUserRow_(user);
  appendLog_("SUPERADMIN_BOOTSTRAP_CREATED", "System", "Bootstrap Super Admin provisioned for " + bootstrapEmail, "", "success");
  return user;
}

function verifyGoogleIdToken_(credential) {
  var idToken = String(credential || "").trim();
  if (!idToken) throw new Error("Google credential is required.");

  var response = UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken), {
    muteHttpExceptions: true
  });
  var code = response.getResponseCode();
  var text = response.getContentText() || "";
  var payload;
  try { payload = JSON.parse(text); } catch (e) { payload = null; }
  if (code < 200 || code >= 300 || !payload || payload.error_description || payload.error) {
    throw new Error("Invalid Google token.");
  }

  var aud = String(payload.aud || "").trim();
  var iss = String(payload.iss || "").trim();
  var exp = Number(payload.exp || 0);
  var email = normalizeEmail_(payload.email);
  var emailVerified = String(payload.email_verified || "").toLowerCase() === "true";
  var sub = String(payload.sub || "").trim();

  var allowedAud = getGoogleOAuthClientId_();
  if (!allowedAud) throw new Error("GOOGLE_OAUTH_CLIENT_ID is not configured.");
  if (aud !== allowedAud) throw new Error("Invalid Google token audience.");
  if (iss !== "accounts.google.com" && iss !== "https://accounts.google.com") throw new Error("Invalid Google token issuer.");
  if (!exp || exp * 1000 <= Date.now()) throw new Error("Google token expired.");
  if (!emailVerified) throw new Error("Google email is not verified.");
  if (!email) throw new Error("Google email missing.");
  if (!sub) throw new Error("Google subject missing.");

  return {
    sub: sub,
    email: email,
    emailVerified: emailVerified,
    name: String(payload.name || "").trim(),
    picture: String(payload.picture || "").trim(),
    hd: String(payload.hd || "").trim()
  };
}

function getOrCreateAvatarFolder_() {
  var rootName = "RAnS Booking";
  var childName = "avatars";
  var roots = DriveApp.getFoldersByName(rootName);
  var root = roots.hasNext() ? roots.next() : DriveApp.createFolder(rootName);
  var children = root.getFoldersByName(childName);
  return children.hasNext() ? children.next() : root.createFolder(childName);
}

function parseDriveAvatarFileId_(avatarUrl) {
  var raw = String(avatarUrl || "").trim();
  if (raw.indexOf("gdrive:") !== 0) return "";
  return raw.slice("gdrive:".length).trim();
}

function parseUserPreferences_(value) {
  try {
    var parsed = JSON.parse(String(value || "{}"));
    return parsed && typeof parsed === "object" ? sanitizeUserPreferences_(parsed) : {};
  } catch (e) {
    return {};
  }
}

/** Keep only known preference fields so a stored value can't inject extra keys. */
function sanitizeUserPreferences_(value) {
  var raw = value && typeof value === "object" ? value : {};
  var prefs = {};
  if (raw.language === "id" || raw.language === "en") prefs.language = raw.language;
  if (raw.theme === "light" || raw.theme === "dark" || raw.theme === "system") prefs.theme = raw.theme;
  if (raw.notifications && typeof raw.notifications === "object") {
    var keys = ["emailNewBooking", "emailBookingApproved", "emailBookingCancelled", "emailBookingReminder", "emailDailyDigest"];
    var notifications = {};
    for (var i = 0; i < keys.length; i++) {
      if (typeof raw.notifications[keys[i]] === "boolean") notifications[keys[i]] = raw.notifications[keys[i]];
    }
    prefs.notifications = notifications;
  }
  return prefs;
}

function resolveAvatarUrlForResponse_(avatarUrl) {
  var raw = String(avatarUrl || "").trim();
  if (!raw) return "";
  if (raw.indexOf("data:") === 0) return raw;
  var fileId = parseDriveAvatarFileId_(raw);
  if (!fileId) return raw;
  try {
    var file = DriveApp.getFileById(fileId);
    var blob = file.getBlob();
    var mimeType = String(blob.getContentType() || "image/jpeg");
    var bytes = blob.getBytes();
    return "data:" + mimeType + ";base64," + Utilities.base64Encode(bytes);
  } catch (e) {
    return "";
  }
}

function deleteDriveAvatarFile_(avatarUrl) {
  var fileId = parseDriveAvatarFileId_(avatarUrl);
  if (!fileId) return;
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (e) {
    // best effort; stale file is harmless
  }
}

function hasValidAvatarSignature_(mimeType, bytes) {
  if (!bytes || bytes.length < 4) return false;
  function u(index) { return (Number(bytes[index]) + 256) % 256; }
  if (mimeType === "image/png") {
    return bytes.length >= 8 && u(0) === 0x89 && u(1) === 0x50 && u(2) === 0x4e && u(3) === 0x47 &&
      u(4) === 0x0d && u(5) === 0x0a && u(6) === 0x1a && u(7) === 0x0a;
  }
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") return u(0) === 0xff && u(1) === 0xd8 && u(2) === 0xff;
  if (mimeType === "image/webp") {
    return bytes.length >= 12 && u(0) === 0x52 && u(1) === 0x49 && u(2) === 0x46 && u(3) === 0x46 &&
      u(8) === 0x57 && u(9) === 0x45 && u(10) === 0x42 && u(11) === 0x50;
  }
  return false;
}

function handleUploadProfileAvatar_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type !== "user") return forbidden_("Sesi ini tidak dapat mengunggah avatar.");
  var user = findAdminUserById_(session.userId);
  if (!user || user.status !== "active") return authRequired_("Sesi tidak valid atau akun dinonaktifkan.");
  var uploadLimit = bumpPublicRateLimit_("avatar-user", user.id, 5, 3600);
  if (!uploadLimit.ok) return jsonResponse_({ success: false, code: "RATE_LIMITED", error: "Terlalu banyak unggahan avatar. Silakan coba lagi nanti." });

  var mimeType = String(payload.mimeType || "").trim().toLowerCase();
  var dataBase64 = String(payload.dataBase64 || "").trim();
  var allowed = { "image/png": ".png", "image/jpeg": ".jpg", "image/jpg": ".jpg", "image/webp": ".webp" };
  if (!allowed[mimeType]) return jsonResponse_({ success: false, error: "Format avatar tidak didukung." });
  if (!dataBase64) return jsonResponse_({ success: false, error: "Data avatar kosong." });
  if (dataBase64.length > 2 * 1024 * 1024) return jsonResponse_({ success: false, error: "Ukuran avatar maksimal 1,5 MB." });

  var bytes;
  try {
    bytes = Utilities.base64Decode(dataBase64);
  } catch (e) {
    return jsonResponse_({ success: false, error: "Data avatar tidak valid." });
  }
  if (!bytes || !bytes.length) return jsonResponse_({ success: false, error: "Data avatar kosong." });
  if (bytes.length > 1.5 * 1024 * 1024) return jsonResponse_({ success: false, error: "Ukuran avatar maksimal 1,5 MB." });
  if (!hasValidAvatarSignature_(mimeType, bytes)) {
    return jsonResponse_({ success: false, error: "Isi file tidak cocok dengan format gambar yang dipilih." });
  }

  var ext = allowed[mimeType];
  var safeName = "avatar-" + String(user.id || "user").replace(/[^a-zA-Z0-9_-]/g, "") + "-" + Date.now() + ext;
  var previousAvatarUrl = user.avatarUrl || "";

  var folder;
  try {
    folder = getOrCreateAvatarFolder_();
  } catch (e) {
    var errMsg = e && e.message ? String(e.message) : String(e);
    return jsonResponse_({ success: false, error: "Gagal akses folder Drive avatar: " + errMsg });
  }

  var file;
  try {
    var blob = Utilities.newBlob(bytes, mimeType, safeName);
    file = folder.createFile(blob);
    file.setDescription("RAnS Booking admin avatar");
  } catch (e) {
    var saveErr = e && e.message ? String(e.message) : String(e);
    return jsonResponse_({ success: false, error: "Gagal menyimpan avatar ke Drive: " + saveErr });
  }

  user.avatarUrl = "gdrive:" + file.getId();
  user.updatedAt = new Date().toISOString();
  user.updatedBy = user.email || user.displayName || "Admin";
  try {
    writeAdminUserRow_(user);
  } catch (e) {
    deleteDriveAvatarFile_(user.avatarUrl);
    throw e;
  }
  deleteDriveAvatarFile_(previousAvatarUrl);

  var role = getRoleById_(user.roleId);
  appendLog_("USER_AVATAR_UPDATED", user.displayName || user.email || "Admin", "Updated profile avatar for " + (user.email || user.id), "", "success", {
    targetType: "user",
    targetId: user.id,
    outcome: "success"
  });
  return jsonResponse_({ success: true, url: resolveAvatarUrlForResponse_(user.avatarUrl), user: safeUserPublic_(user, role) });
}
/* ============================== HTTP ROUTES ============================= */

function doGet(e) {
  try {
    var config = getPublicConfig_();
    var availability = getPublicAvailability_(config);
    var bookings = getPublicBookings_();
    return jsonResponse_({
      success: true,
      version: APP_VERSION,
      buildId: SCRIPT_BUILD_ID,
      config: config,
      bookings: bookings,
      availability: availability
    });
  } catch (err) {
    var stack = err && err.stack ? err.stack : String(err);
    appendErrorLog_("ERROR", "doGet", "", String(err), stack);
    Logger.log("doGet error: " + stack);
    return jsonResponse_({ success: false, error: "Terjadi kesalahan server." });
  }
}

/**
 * Returns slot-level availability per date for the next 60 days.
 * No booking IDs, emails, names, or other PII are exposed publicly.
 */
function getPublicAvailability_(config) {
  var allBookings = getAllBookings_();
  var result = {};
  var now = new Date();
  var maxDays = normalizeMaxBookingAdvanceDays_(config.maxBookingAdvanceDays);
  for (var d = 0; d < maxDays; d++) {
    var target = new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
    var dateStr = Utilities.formatDate(target, "Asia/Jakarta", "yyyy-MM-dd");
    var slots = generateSlotsForDate_(dateStr, config, allBookings);
    if (slots.length > 0) {
      result[dateStr] = slots.map(function (s) {
        var item = {
          start: s.start,
          end: s.end,
          remainingCapacity: s.remainingCapacity,
          isAvailable: s.isAvailable,
          reason: s.reason
        };
        if (s.warning) item.warning = s.warning;
        return item;
      });
    }
  }
  return result;
}

/**
 * Public config excludes deployment internals, email templates, and internal
 * admin-only operational settings. Public UI still receives public content,
 * calendar display settings, and consent version needed by the booking flow.
 */
function getPublicConfig_() {
  var config = getSystemConfig_();
  var safe = {};
  for (var key in config) {
    if (!Object.prototype.hasOwnProperty.call(config, key)) continue;
    if (
      key === "googleSheetId" ||
      key === "googleSheetWebhookUrl" ||
      key === "emailTemplates" ||
      key === "notificationSettings" ||
      key === "automationSettings"
    ) continue;
    if (key === "approvalWorkflow" && config.approvalWorkflow && typeof config.approvalWorkflow === "object") {
      safe.approvalWorkflow = {
        publicSelfServiceEnabled: config.approvalWorkflow.publicSelfServiceEnabled === true,
        publicCancelEnabled: config.approvalWorkflow.publicCancelEnabled !== false,
        publicRescheduleEnabled: config.approvalWorkflow.publicRescheduleEnabled !== false
      };
      continue;
    }
    if (key === "securitySettings") {
      safe.securitySettings = {
        consentVersion: String((config.securitySettings && config.securitySettings.consentVersion) || "v1")
      };
      continue;
    }
    if (key === "calendarSettings" && config.calendarSettings && typeof config.calendarSettings === "object") {
      safe.calendarSettings = {};
      for (var ck in config.calendarSettings) {
        if (!Object.prototype.hasOwnProperty.call(config.calendarSettings, ck)) continue;
        if (ck === "calendarId") continue;
        safe.calendarSettings[ck] = config.calendarSettings[ck];
      }
      continue;
    }
    if (key === "specialEventDays") {
      var events = Array.isArray(config.specialEventDays) ? config.specialEventDays : [];
      var pubEvents = [];
      for (var ei = 0; ei < events.length; ei++) {
        var ev = events[ei];
        if (!ev || ev.isPublished === false) continue;
        var safeEv = { id: ev.id, date: ev.date, title: ev.title, purposeId: ev.purposeId };
        if (ev.coverage === "time_window") safeEv.coverage = "time_window";
        if (ev.description) safeEv.description = ev.description;
        if (ev.startTime) safeEv.startTime = ev.startTime;
        if (ev.endTime) safeEv.endTime = ev.endTime;
        if (ev.slotIntervalMinutes) safeEv.slotIntervalMinutes = ev.slotIntervalMinutes;
        if (ev.maxVisitorsPerSlot) safeEv.maxVisitorsPerSlot = ev.maxVisitorsPerSlot;
        if (ev.maxVisitorsTotal) safeEv.maxVisitorsTotal = ev.maxVisitorsTotal;
        pubEvents.push(safeEv);
      }
      safe.specialEventDays = pubEvents;
      continue;
    }
    safe[key] = config[key];
  }
  return safe;
}

function isReadOnlyAction_(action) {
  return {
    ping_test: true,
    get_auth_me: true,
    get_logs: true,
    get_booking_status_history: true,
    list_admin_users: true,
    list_roles: true,
    list_admin_sessions: true,
    get_booking_config: true,
    get_slots: true
  }[String(action || "")] === true;
}

function getWebhookSecret_() {
  try {
    return String(PropertiesService.getScriptProperties().getProperty(WEBHOOK_SECRET_PROPERTY) || "").trim();
  } catch (e) {
    return "";
  }
}

function constantTimeEquals_(a, b) {
  var left = String(a == null ? "" : a);
  var right = String(b == null ? "" : b);
  if (left.length !== right.length) return false;
  var diff = 0;
  for (var i = 0; i < left.length; i++) {
    diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  }
  return diff === 0;
}

function validateWebhookSecret_(payload) {
  var expected = getWebhookSecret_();
  if (!expected) {
    return { ok: false, error: "Layanan webhook belum dikonfigurasi.", code: "WEBHOOK_AUTH_UNAVAILABLE" };
  }
  var supplied = payload && typeof payload.webhookSecret === "string" ? payload.webhookSecret : "";
  if (!supplied || !constantTimeEquals_(supplied, expected)) {
    return { ok: false, error: "Permintaan webhook tidak diizinkan.", code: "WEBHOOK_AUTH_INVALID" };
  }
  return { ok: true };
}

function handleGetBookingConfig_() {
  return jsonResponse_({ success: true, config: getPublicConfig_() });
}

/* ------------------------- PUBLIC ABUSE CONTROLS ------------------------ */

/**
 * Fixed-window limits for unauthenticated actions. Apps Script cannot see the
 * real caller IP, so the client id/User-Agent supplied by the app is used only
 * as a coarse bucket; the email and per-booking buckets are the meaningful
 * ones. Limits are stored in CacheService, which is shared across executions.
 */
function publicRateLimitDigest_(value) {
  try {
    var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(value || ""), Utilities.Charset.UTF_8);
    var hex = "";
    for (var i = 0; i < digest.length; i++) {
      var byte = (digest[i] + 256) % 256;
      hex += (byte < 16 ? "0" : "") + byte.toString(16);
    }
    return hex.substring(0, 20);
  } catch (e) {
    return String(value || "").replace(/[^A-Za-z0-9]/g, "").substring(0, 20);
  }
}

function publicClientKey_(payload) {
  var p = payload || {};
  return String(
    p.clientId ||
    p.ipAddress ||
    p.clientIp ||
    p.clientUserAgent ||
    p.userAgent ||
    "anonymous"
  ).substring(0, 200);
}

function bumpPublicRateLimit_(scope, value, limit, windowSeconds) {
  var windowSize = Math.max(1, Number(windowSeconds) || 60);
  try {
    var cache = CacheService.getScriptCache();
    var key = "rl:" + scope + ":" + publicRateLimitDigest_(value);
    var now = Date.now();
    var raw = cache.get(key);
    var state = null;

    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && isFinite(Number(parsed.count)) && isFinite(Number(parsed.resetAt))) {
          state = { count: Math.max(0, Number(parsed.count)), resetAt: Number(parsed.resetAt) };
        }
      } catch (parseErr) {
        // Upgrade compatibility: an older version stored a plain integer.
        var previousCount = parseInt(raw, 10);
        if (isFinite(previousCount) && previousCount > 0) {
          state = { count: previousCount, resetAt: now + windowSize * 1000 };
        }
      }
    }

    if (!state || state.resetAt <= now) {
      state = { count: 0, resetAt: now + windowSize * 1000 };
    }
    state.count += 1;
    var ttl = Math.max(1, Math.ceil((state.resetAt - now) / 1000));
    cache.put(key, JSON.stringify(state), ttl);
    return { ok: state.count <= limit, retryAfter: ttl };
  } catch (e) {
    Logger.log("Public rate limiter unavailable for " + scope + ": " + String(e));
    return { ok: false, retryAfter: windowSize, unavailable: true };
  }
}

function checkPublicRateLimit_(action, payload) {
  var p = payload || {};
  var client = publicClientKey_(p);
  var email = String((p.booking && p.booking.email) || p.email || "").trim().toLowerCase().substring(0, 254);
  var bookingId = String(p.bookingId || "").trim().substring(0, 80);
  var checks = [];

  if (action === "create_booking") {
    checks.push(bumpPublicRateLimit_("create-client", client, 10, 3600));
    if (email) checks.push(bumpPublicRateLimit_("create-email", email, 5, 3600));
    checks.push(bumpPublicRateLimit_("create-global", "global", 150, 3600));
  } else if (action === "lookup_public_booking" || action === "public_cancel_booking" || action === "public_reschedule_booking") {
    checks.push(bumpPublicRateLimit_("self-client", client, 30, 600));
    if (bookingId) checks.push(bumpPublicRateLimit_("self-booking", bookingId, 15, 600));
  } else {
    return { ok: true };
  }

  for (var i = 0; i < checks.length; i++) {
    if (!checks[i].ok) {
      return {
        ok: false,
        error: action === "create_booking"
          ? "Terlalu banyak permintaan reservasi. Silakan coba lagi nanti."
          : "Terlalu banyak percobaan. Silakan tunggu beberapa menit lalu coba lagi."
      };
    }
  }
  return { ok: true };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  var shouldLock = true;
  var payload = null;
  var action = "";

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ success: false, error: "Tidak ada payload data yang diterima" });
    }
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ success: false, error: "Format JSON payload tidak valid" });
    }

    var webhookAuth = validateWebhookSecret_(payload);
    if (!webhookAuth.ok) {
      return jsonResponse_({ success: false, error: webhookAuth.error, code: webhookAuth.code });
    }

    action = String(payload.action || "");
    shouldLock = !isReadOnlyAction_(action);
    if (shouldLock) {
      try {
        locked = lock.tryLock(15000);
      } catch (lockErr) {
        locked = false;
      }
      if (!locked) {
        return jsonResponse_({ success: false, error: "Server sedang sibuk. Silakan coba lagi." });
      }
    }
    var rateLimit = checkPublicRateLimit_(action, payload);
    if (!rateLimit.ok) {
      return jsonResponse_({ success: false, error: rateLimit.error, code: "RATE_LIMITED" });
    }

    Logger.log("[DIAG] doPost action=" + action + " bookingId=" + String(payload.bookingId || "") + " status=" + String(payload.status || "") + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification);

    // Resolve the authenticated actor once per request. appendLog_ reads this
    // context so every audit row is attributed to the real admin, not a
    // frontend-supplied name. Apps Script does not expose the caller IP or
    // User-Agent reliably, so those fields stay blank in webhook mode.
    var auditToken = "";
    try { auditToken = getSessionToken_(payload); } catch (auditErr) { auditToken = ""; }
    var incomingRequestId = String(payload.requestId || payload.request_id || "").trim();
    var safeRequestId = /^[A-Za-z0-9._:-]{1,100}$/.test(incomingRequestId) ? incomingRequestId : ("req-" + Utilities.getUuid());
    setAuditRequestContext_({
      requestId: safeRequestId,
      token: auditToken,
      actor: auditToken ? getSessionActor_(auditToken) : null,
      ipAddress: String(payload.ipAddress || payload.clientIp || ""),
      userAgent: String(payload.userAgent || payload.clientUserAgent || "").substring(0, 500)
    });

    if (action === "ping_test") return handlePing_();
    if (action === "get_booking_config") return handleGetBookingConfig_();
    if (action === "get_slots") return handleGetSlots_(payload);
    if (action === "admin_login") return handleAdminLogin_(payload);
    if (action === "admin_google_login") return handleAdminGoogleLogin_(payload);
    if (action === "get_auth_me") return handleGetAuthMe_(payload);
    if (action === "admin_logout") return handleAdminLogout_(payload);
    if (action === "get_admin_data") return handleGetAdminData_(payload);
    if (action === "get_logs") return handleGetLogs_(payload);
    if (action === "get_booking_status_history") return handleGetBookingStatusHistory_(payload);
    if (action === "list_admin_users") return handleListAdminUsers_(payload);
    if (action === "upload_profile_avatar") return handleUploadProfileAvatar_(payload);
    if (action === "create_admin_user") return handleCreateAdminUser_(payload);
    if (action === "update_admin_user") return handleUpdateAdminUser_(payload);
    if (action === "delete_admin_user") return handleDeleteAdminUser_(payload);
    if (action === "list_roles") return handleListRoles_(payload);
    if (action === "upsert_role") return handleUpsertRole_(payload);
    if (action === "delete_role") return handleDeleteRole_(payload);
    if (action === "revoke_admin_sessions") return handleRevokeAdminSessions_(payload);
    if (action === "list_admin_sessions") return handleListAdminSessions_(payload);
    if (action === "save_config") return handleSaveConfig_(payload);
    if (action === "create_booking") return handleCreateBooking_(payload);
    if (action === "admin_create_booking") return handleAdminCreateBooking_(payload);
    if (action === "update_status") return handleUpdateStatus_(payload);
    if (action === "update_booking_schedule") return handleUpdateBookingSchedule_(payload);
    if (action === "send_test_email") return handleSendTestEmail_(payload);
    if (action === "test_calendar_connection") return handleTestCalendarConnection_(payload);
    if (action === "sync_booking_calendar") return handleSyncBookingCalendar_(payload);
    if (action === "lookup_public_booking") return handleLookupPublicBooking_(payload);
    if (action === "public_cancel_booking") return handlePublicCancelBooking_(payload);
    if (action === "public_reschedule_booking") return handlePublicRescheduleBooking_(payload);

    return jsonResponse_({ success: false, error: "Action tidak dikenal: " + action });
  } catch (err) {
    var stack = err && err.stack ? err.stack : String(err);
    appendErrorLog_("ERROR", "doPost", "", String(err), stack);
    Logger.log("doPost error: " + stack);
    return jsonResponse_({ success: false, error: "Terjadi kesalahan server." });
  } finally {
    if (locked) lock.releaseLock();
  }
}

function handleGetSlots_(payload) {
  var date = String((payload && payload.date) || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return jsonResponse_({ success: false, code: 'VALIDATION_ERROR', error: 'Parameter date (YYYY-MM-DD) wajib diisi.' });
  try {
    var config = getSystemConfig_();
    var bookings = getAllBookings_();
    var slots = generateSlotsForDate_(date, config, bookings, { actor: 'public' });
    return jsonResponse_({ success: true, date: date, slots: slots });
  } catch (err) {
    appendErrorLog_('ERROR', 'handleGetSlots_', date, String(err), err && err.stack ? err.stack : '');
    return jsonResponse_({ success: false, error: 'Gagal membaca slot.' });
  }
}

function handlePing_() {
  var ss = getSpreadsheet();
  var buildTimestamp = (typeof SCRIPT_BUILD_TIMESTAMP !== "undefined" && SCRIPT_BUILD_TIMESTAMP) ? String(SCRIPT_BUILD_TIMESTAMP) : "";
  var buildProgress = (typeof SCRIPT_BUILD_PROGRESS !== "undefined" && SCRIPT_BUILD_PROGRESS) ? String(SCRIPT_BUILD_PROGRESS) : "";
  var serverNow = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || "Asia/Jakarta", "EEE, yyyy-MM-dd HH:mm:ss z");
  return jsonResponse_({
    success: true,
    message: "Pong! Google Apps Script webhook aktif dan merespons normal." +
      (buildProgress ? " Build: " + buildProgress + "." : "") +
      (serverNow ? " Server time: " + serverNow + "." : ""),
    spreadsheetName: ss.getName(),
    version: APP_VERSION,
    buildId: SCRIPT_BUILD_ID,
    buildTimestamp: buildTimestamp,
    buildProgress: buildProgress,
    serverTime: serverNow,
    capabilities: getScriptCapabilities_(),
    timestamp: new Date().toISOString()
  });
}

function handleAdminLogin_(payload) {
  if (typeof isLegacyKeyAuthEnabled_ === "function" && !isLegacyKeyAuthEnabled_()) {
    return jsonResponse_({
      success: false,
      code: "LEGACY_AUTH_DISABLED",
      error: "Login kunci legacy dinonaktifkan. Gunakan Masuk dengan Google."
    });
  }

  var key = String(payload.key || "").trim();
  var cache = CacheService.getScriptCache();

  // --- Brute-force protection ---
  // Use a fixed lockout key; GAS has no per-IP concept so we lock the endpoint.
  var lockoutKey = LOGIN_LOCKOUT_CACHE_PREFIX + "global";
  if (cache.get(lockoutKey)) {
    return jsonResponse_({
      success: false,
      code: "LOCKED_OUT",
      error: "Terlalu banyak percobaan login gagal. Coba lagi dalam 15 menit."
    });
  }

  var attemptsKey = LOGIN_ATTEMPT_CACHE_PREFIX + "global";
  var attempts = Number(cache.get(attemptsKey) || "0");

  var expected = getAdminKey_();
  var viewerKey = typeof getViewerKey_ === "function" ? getViewerKey_() : "";
  var role = "";
  if (key && key === expected) role = "owner";
  else if (viewerKey && key === viewerKey) role = "viewer";
  if (!role) {
    attempts += 1;
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      cache.put(lockoutKey, "1", LOGIN_LOCKOUT_SECONDS);
      cache.remove(attemptsKey);
      appendLog_("AUTH_LOCKOUT", "System", "Admin login locked out after " + attempts + " failed attempts", "");
      appendErrorLog_("WARN", "handleAdminLogin_", "", "Login lockout triggered after " + attempts + " failed attempts", "");
      return jsonResponse_({
        success: false,
        code: "LOCKED_OUT",
        error: "Terlalu banyak percobaan login gagal. Endpoint dikunci selama 15 menit."
      });
    }
    cache.put(attemptsKey, String(attempts), LOGIN_LOCKOUT_SECONDS);
    appendLog_("AUTH_FAILED", "System", "Failed admin login attempt " + attempts + "/" + MAX_LOGIN_ATTEMPTS, "");
    return jsonResponse_({ success: false, code: "AUTH_FAILED", error: "Kunci akses admin salah." });
  }

  // Successful login: reset counter
  cache.remove(attemptsKey);
  cache.remove(lockoutKey);
  var config = getSystemConfig_();
  var token = createSession_(config, role);
  var expiresInSeconds = typeof getSessionTtlSeconds_ === "function" ? getSessionTtlSeconds_(config) : SESSION_TTL_SECONDS;
  appendLog_("AUTH_LOGIN_SUCCESS", role === "owner" ? "Admin" : "Admin (viewer)", "Legacy key login successful (" + role + ")", "", "success", {
    targetType: "session",
    outcome: "success"
  });
  return jsonResponse_({ success: true, token: token, role: role, expiresInSeconds: expiresInSeconds });
}

function handleAdminGoogleLogin_(payload) {
  var credential = String(payload.credential || payload.idToken || "").trim();
  if (!credential) {
    return jsonResponse_({ success: false, code: "AUTH_FAILED", error: "Google credential is required." });
  }
  var clientLimit = bumpPublicRateLimit_("google-login-client", publicClientKey_(payload), 20, 900);
  if (!clientLimit.ok) return jsonResponse_({ success: false, code: "RATE_LIMITED", error: "Terlalu banyak percobaan masuk. Silakan coba lagi nanti." });

  try {
    if (typeof ensureBootstrapSuperAdmin_ === "function") ensureBootstrapSuperAdmin_();
    var google = verifyGoogleIdToken_(credential);
    var emailLimit = bumpPublicRateLimit_("google-login-email", google.email, 8, 900);
    if (!emailLimit.ok) return jsonResponse_({ success: false, code: "RATE_LIMITED", error: "Terlalu banyak percobaan masuk untuk akun ini. Silakan coba lagi nanti." });
    var user = findAdminUserBySubject_(google.sub) || findAdminUserByEmail_(google.email);
    if (!user) {
      appendLog_("AUTH_LOGIN_FAILED", "System", "Unauthorized Google login attempt: " + google.email, "", "failed");
      return jsonResponse_({ success: false, code: "FORBIDDEN", error: "Akun ini tidak memiliki akses" });
    }

    if (user.status !== "active") {
      appendLog_("AUTH_LOGIN_FAILED", user.displayName || user.email, "Suspended account login attempt: " + user.email, "", "failed");
      return jsonResponse_({ success: false, code: "ACCOUNT_SUSPENDED", error: "Akun admin dinonaktifkan." });
    }

    var now = new Date().toISOString();
    var changed = false;
    if (!user.googleSubjectId) { user.googleSubjectId = google.sub; changed = true; }
    if (user.googleSubjectId !== google.sub && normalizeEmail_(user.email) === google.email) {
      user.googleSubjectId = google.sub; changed = true;
    }
    if (google.name && !user.displayName) { user.displayName = google.name; changed = true; }
    user.lastLoginAt = now;
    user.updatedAt = now;
    user.updatedBy = "system:google-login";
    writeAdminUserRow_(user);

    var role = getRoleById_(user.roleId);
    if (!role) {
      appendLog_("AUTH_LOGIN_FAILED", user.displayName || user.email, "Role not found for " + user.email, "", "failed");
      return jsonResponse_({ success: false, code: "FORBIDDEN", error: "Role akun admin tidak valid." });
    }

    var config = getSystemConfig_();
    var token = createUserSession_(config, user, role, {
      ipAddress: String(payload.ipAddress || ""),
      userAgent: String(payload.userAgent || "")
    });
    var expiresInSeconds = typeof getSessionTtlSeconds_ === "function" ? getSessionTtlSeconds_(config) : SESSION_TTL_SECONDS;
    appendLog_("AUTH_LOGIN_SUCCESS", user.displayName || user.email, "Google login successful for " + user.email, "", "success", {
      targetType: "user",
      targetId: user.id,
      outcome: "success",
      newValue: { roleId: role.id, email: user.email }
    });

    return jsonResponse_({
      success: true,
      token: token,
      expiresInSeconds: expiresInSeconds,
      user: safeUserPublic_(user, role)
    });
  } catch (err) {
    appendLog_("AUTH_LOGIN_FAILED", "System", "Google login failed: " + String(err && err.message ? err.message : err), "", "failed");
    return jsonResponse_({ success: false, code: "AUTH_FAILED", error: "Login Google gagal: " + String(err && err.message ? err.message : err) });
  }
}

function handleGetAuthMe_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();

  if (session.type === "user") {
    var user = findAdminUserById_(session.userId);
    var role = user ? getRoleById_(user.roleId) : null;
    if ((!user || (user.roleId && !role)) && typeof clearRbacCache_ === "function") {
      try { clearRbacCache_(); } catch (e) {}
      user = findAdminUserById_(session.userId);
      role = user ? getRoleById_(user.roleId) : null;
    }
    if (!user || user.status !== "active") return authRequired_("Sesi tidak valid atau akun dinonaktifkan.");
    if (!role) return authRequired_("Role akun tidak valid.");
    return jsonResponse_({
      success: true,
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName || "",
        username: user.username || "",
        roleId: role.id,
        roleName: role.name,
        status: user.status,
        permissions: role.permissions || []
      }
    });
  }

  // Legacy session
  return jsonResponse_({
    success: true,
    authenticated: true,
    legacy: true,
    user: {
      id: "legacy",
      email: "",
      displayName: session.role === "viewer" ? "Admin (legacy viewer)" : "Admin (legacy)",
      username: "",
      roleId: session.role === "viewer" ? "legacy_viewer" : "legacy_owner",
      roleName: session.role === "viewer" ? "Legacy Viewer" : "Legacy Owner",
      status: "active",
      permissions: session.role === "owner" ? ["*"] : []
    }
  });
}

function safeUserPublic_(user, role) {
  var rawAvatar = user.avatarUrl || "";
  var avatarUrl = rawAvatar;
  if (typeof resolveAvatarUrlForResponse_ === "function") {
    avatarUrl = resolveAvatarUrlForResponse_(rawAvatar);
  }
  return {
    id: user.id,
    googleSubjectId: user.googleSubjectId || "",
    email: user.email,
    displayName: user.displayName || "",
    username: user.username || "",
    roleId: user.roleId,
    roleName: role ? role.name : "",
    status: user.status,
    createdAt: user.createdAt || "",
    createdBy: user.createdBy || "",
    updatedAt: user.updatedAt || "",
    updatedBy: user.updatedBy || "",
    lastLoginAt: user.lastLoginAt || "",
    lastLoginIp: user.lastLoginIp || "",
    notes: user.notes || "",
    avatarUrl: avatarUrl || "",
    preferences: user.preferences && typeof user.preferences === "object" ? user.preferences : {},
    permissions: role && Array.isArray(role.permissions) ? role.permissions : []
  };
}

function handleListAdminUsers_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "users.view");
  if (!auth.ok) return auth.response;
  var roles = readRoles_();
  var roleMap = {};
  for (var i = 0; i < roles.length; i++) roleMap[roles[i].id] = roles[i];
  var users = getAdminUsers_().map(function (u) { return safeUserPublic_(u, roleMap[u.roleId]); });
  return jsonResponse_({ success: true, users: users });
}

function handleCreateAdminUser_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "users.create");
  if (!auth.ok) return auth.response;

  var email = normalizeEmail_(payload.email);
  var displayName = String(payload.displayName || "").trim();
  var username = normalizeUsername_(payload.username);
  var roleId = String(payload.roleId || "").trim();
  var status = String(payload.status || "active").trim().toLowerCase() === "suspended" ? "suspended" : "active";

  if (!email || email.indexOf("@") === -1) return jsonResponse_({ success: false, error: "Email Google wajib diisi." });
  if (!displayName) return jsonResponse_({ success: false, error: "Nama tampilan wajib diisi." });
  var usernameError = validateUsername_(username);
  if (usernameError) return jsonResponse_({ success: false, error: usernameError });
  var role = getRoleById_(roleId);
  if (!role) return jsonResponse_({ success: false, error: "Role tidak valid." });
  if (roleId === "role_super_admin") {
    var saAuth = requirePermission_(token, "users.assign_roles");
    if (!saAuth.ok) return saAuth.response;
  }

  var existing = findAdminUserByEmail_(email);
  if (existing) return jsonResponse_({ success: false, error: "Email sudah terdaftar sebagai akun admin." });
  if (isUsernameTaken_(username)) return jsonResponse_({ success: false, error: "Username sudah digunakan. Pilih username lain." });

  var actor = getSessionActor_(token);
  var now = new Date().toISOString();
  var user = {
    id: "usr-" + Utilities.getUuid(),
    googleSubjectId: "",
    email: email,
    displayName: displayName,
    username: username,
    roleId: roleId,
    status: status,
    createdAt: now,
    createdBy: actor && actor.email ? actor.email : (actor && actor.displayName ? actor.displayName : "Admin"),
    updatedAt: now,
    updatedBy: actor && actor.email ? actor.email : (actor && actor.displayName ? actor.displayName : "Admin"),
    lastLoginAt: "",
    lastLoginIp: "",
    notes: String(payload.notes || "").trim()
  };
  writeAdminUserRow_(user);
  appendLog_(
    roleId === "role_super_admin" ? "SUPERADMIN_CREATED" : "USER_CREATED",
    actor ? (actor.displayName || actor.email || "Admin") : "Admin",
    "Created admin user " + email + " role=" + roleId,
    "",
    "success",
    {
      targetType: "user",
      targetId: user.id,
      outcome: "success",
      newValue: { email: email, roleId: roleId, status: status }
    }
  );
  var notifyByEmail = payload.notifyByEmail !== false;
  if (notifyByEmail && typeof sendAdminInviteEmail_ === "function") {
    var inviteConfig = typeof getSystemConfig_ === "function" ? getSystemConfig_() : null;
    sendAdminInviteEmail_(user, role, actor, inviteConfig);
  }
  return jsonResponse_({ success: true, user: safeUserPublic_(user, role) });
}

function handleUpdateAdminUser_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var sessionUser = findAdminUserById_(session.userId);
    if (!sessionUser || sessionUser.status !== "active") return authRequired_("Akun admin dinonaktifkan.");
  }

  var userId = String(payload.userId || payload.id || "").trim();
  var user = findAdminUserById_(userId);
  if (!user) return jsonResponse_({ success: false, error: "User admin tidak ditemukan." });

  var actor = getSessionActor_(token);
  var isSelf = !!(actor && actor.userId && String(actor.userId) === String(user.id));
  var wantsRole = payload.roleId !== undefined;
  var wantsStatus = payload.status !== undefined;
  var wantsNotes = payload.notes !== undefined;
  var wantsDisplayName = payload.displayName !== undefined;
  var wantsUsername = payload.username !== undefined;
  var wantsPreferences = payload.preferences !== undefined;

  if (!isSelf && !sessionHasPermission_(token, "users.edit")) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  if (isSelf && !sessionHasPermission_(token, "users.edit") && (wantsRole || wantsStatus || wantsNotes)) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  if (wantsPreferences && !isSelf) {
    return forbidden_("Preferensi hanya dapat diubah oleh pemilik akun.");
  }

  var before = JSON.parse(JSON.stringify(user));

  if (wantsDisplayName) {
    user.displayName = String(payload.displayName || "").trim();
    if (!user.displayName) return jsonResponse_({ success: false, error: "Nama tampilan wajib diisi." });
  }
  if (wantsUsername) {
    user.username = normalizeUsername_(payload.username);
  } else {
    user.username = normalizeUsername_(user.username);
  }
  var usernameError = validateUsername_(user.username);
  if (usernameError) return jsonResponse_({ success: false, error: usernameError });
  if (isUsernameTaken_(user.username, user.id)) {
    return jsonResponse_({ success: false, error: "Username sudah digunakan. Pilih username lain." });
  }

  if (wantsNotes) user.notes = String(payload.notes || "").trim();
  if (wantsPreferences) user.preferences = sanitizeUserPreferences_(payload.preferences);

  if (wantsRole) {
    var roleAuth = requirePermission_(token, "users.assign_roles");
    if (!roleAuth.ok) return roleAuth.response;
    var nextRoleId = String(payload.roleId || "").trim();
    var nextRole = getRoleById_(nextRoleId);
    if (!nextRole) return jsonResponse_({ success: false, error: "Role tidak valid." });
    user.roleId = nextRoleId;
  }

  if (wantsStatus) {
    var statusAuth = requirePermission_(token, "users.suspend");
    if (!statusAuth.ok) return statusAuth.response;
    user.status = String(payload.status).toLowerCase() === "suspended" ? "suspended" : "active";
  }

  // Prevent removing/demoting last active Super Admin
  if (before.roleId === "role_super_admin" && (user.roleId !== "role_super_admin" || user.status !== "active")) {
    var users = getAdminUsers_();
    var activeSAs = 0;
    for (var i = 0; i < users.length; i++) {
      var u = users[i];
      var isTarget = u.id === user.id;
      var roleIdToCheck = isTarget ? user.roleId : u.roleId;
      var statusToCheck = isTarget ? user.status : u.status;
      if (roleIdToCheck === "role_super_admin" && statusToCheck === "active") activeSAs++;
    }
    if (activeSAs < 1) {
      return jsonResponse_({ success: false, error: "Tidak dapat menurunkan/menonaktifkan Super Admin aktif terakhir." });
    }
  }

  user.updatedAt = new Date().toISOString();
  user.updatedBy = actor && actor.email ? actor.email : (actor && actor.displayName ? actor.displayName : "Admin");
  writeAdminUserRow_(user);

  var roleOrStatusChanged = before.roleId !== user.roleId || before.status !== user.status;
  if (roleOrStatusChanged) {
    // Revoke existing sessions so the new role/status takes effect immediately.
    revokeUserSessions_(user.id, "role or status changed");
  } else if (String(before.displayName || "") !== String(user.displayName || "") || normalizeUsername_(before.username) !== normalizeUsername_(user.username)) {
    if (typeof refreshUserSessionProfiles_ === "function") {
      refreshUserSessionProfiles_(user.id, { displayName: user.displayName, username: user.username, email: user.email });
    }
  }

  var action = "USER_UPDATED";
  if (before.status !== user.status) action = user.status === "suspended" ? "USER_SUSPENDED" : "USER_ACTIVATED";
  if (before.roleId !== user.roleId) action = "USER_ROLE_CHANGED";
  appendLog_(
    action,
    actor ? (actor.displayName || actor.email || "Admin") : "Admin",
    "Updated admin user " + user.email + " (" + user.id + ")",
    "",
    "success",
    {
      targetType: "user",
      targetId: user.id,
      outcome: "success",
      previousValue: { roleId: before.roleId, status: before.status, displayName: before.displayName, username: normalizeUsername_(before.username) },
      newValue: { roleId: user.roleId, status: user.status, displayName: user.displayName, username: normalizeUsername_(user.username) }
    }
  );

  var role = getRoleById_(user.roleId);
  return jsonResponse_({ success: true, user: safeUserPublic_(user, role) });
}

function handleDeleteAdminUser_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "users.delete");
  if (!auth.ok) return auth.response;

  var userId = String(payload.userId || payload.id || "").trim();
  var user = findAdminUserById_(userId);
  if (!user) return jsonResponse_({ success: false, error: "User admin tidak ditemukan." });

  var actor = getSessionActor_(token);
  if (actor && actor.userId === user.id) {
    return jsonResponse_({ success: false, error: "Tidak dapat menghapus akun Anda sendiri." });
  }

  // Never delete the last active Super Admin (also covers the bootstrap owner).
  var users = getAdminUsers_();
  var remainingSuperAdmins = 0;
  for (var i = 0; i < users.length; i++) {
    if (users[i].id === user.id) continue;
    if (users[i].roleId === "role_super_admin" && users[i].status === "active") remainingSuperAdmins++;
  }
  if (user.roleId === "role_super_admin" && remainingSuperAdmins < 1) {
    return jsonResponse_({ success: false, error: "Tidak dapat menghapus Super Admin aktif terakhir." });
  }

  revokeUserSessions_(user.id, "account deleted");
  var sheet = getAdminUsersSheet_();
  var data = sheet.getDataRange().getValues();
  for (var r = data.length - 1; r >= 1; r--) {
    if (String(data[r][0] || "") === user.id) sheet.deleteRow(r + 1);
  }
  if (typeof clearRbacCache_ === "function") clearRbacCache_();
  appendLog_("USER_DELETED", actor ? (actor.displayName || actor.email || "Admin") : "Admin", "Deleted admin user " + user.email + " (" + user.id + ")", "", "success", {
    targetType: "user",
    targetId: user.id,
    outcome: "success",
    previousValue: { email: user.email, roleId: user.roleId, status: user.status }
  });
  return jsonResponse_({ success: true });
}

function handleListRoles_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "roles.view");
  if (!auth.ok) return auth.response;
  return jsonResponse_({ success: true, roles: readRoles_() });
}

function handleUpsertRole_(payload) {
  var token = getSessionToken_(payload);
  var isCreate = !String(payload.id || payload.roleId || "").trim();
  var auth = requirePermission_(token, isCreate ? "roles.create" : "roles.edit");
  if (!auth.ok) return auth.response;
  var permAuth = requirePermission_(token, "roles.assign_permissions");
  if (!permAuth.ok) return permAuth.response;

  var rolesSheet = getRolesSheet_();
  var permsSheet = getRolePermissionsSheet_();
  var roles = readRoles_();
  var roleId = String(payload.id || payload.roleId || "").trim();
  if (!roleId) roleId = "role_" + Utilities.getUuid().slice(0, 8);
  var existing = null;
  for (var i = 0; i < roles.length; i++) if (roles[i].id === roleId) existing = roles[i];
  if (existing && existing.protected && roleId === "role_super_admin") {
    // Allow name/desc update but keep full permissions/protected
  }

  var name = String(payload.name || (existing ? existing.name : "")).trim();
  var description = String(payload.description || (existing ? existing.description : "")).trim();
  if (!name) return jsonResponse_({ success: false, error: "Nama role wajib diisi." });
  var permissions = Array.isArray(payload.permissions) ? payload.permissions.map(function (p) { return String(p); }).filter(function (p) { return PERMISSION_IDS_.indexOf(p) !== -1; }) : (existing ? existing.permissions : []);
  if (roleId === "role_super_admin") permissions = PERMISSION_IDS_.slice();

  var actor = getSessionActor_(token);
  var now = new Date().toISOString();
  var data = rolesSheet.getDataRange().getValues();
  var rowFound = -1;
  for (var r = 1; r < data.length; r++) if (String(data[r][0] || "") === roleId) { rowFound = r + 1; break; }
  var rowValues = [roleId, name, description, existing ? existing.isSystem : false, existing ? existing.protected : false, existing ? existing.createdAt : now, existing ? existing.createdBy : (actor ? actor.email || actor.displayName : "Admin"), now, actor ? actor.email || actor.displayName : "Admin"];
  if (rowFound > 0) rolesSheet.getRange(rowFound, 1, 1, rowValues.length).setValues([rowValues]);
  else rolesSheet.appendRow(rowValues);

  // replace permissions
  var permData = permsSheet.getDataRange().getValues();
  for (var p = permData.length - 1; p >= 1; p--) {
    if (String(permData[p][0] || "") === roleId) permsSheet.deleteRow(p + 1);
  }
  for (var k = 0; k < permissions.length; k++) permsSheet.appendRow([roleId, permissions[k]]);
  if (typeof clearRbacCache_ === "function") clearRbacCache_();

  // Permission changes take effect immediately: revoke sessions for users on this role.
  var roleUsers = getAdminUsers_();
  for (var ru = 0; ru < roleUsers.length; ru++) {
    if (roleUsers[ru].roleId === roleId) revokeUserSessions_(roleUsers[ru].id, "role permissions changed");
  }

  appendLog_(
    isCreate ? "ROLE_CREATED" : "ROLE_UPDATED",
    actor ? (actor.displayName || actor.email || "Admin") : "Admin",
    "Upserted role " + name + " (" + roleId + ")",
    "",
    "success",
    {
      targetType: "role",
      targetId: roleId,
      outcome: "success",
      previousValue: existing ? { name: existing.name, permissions: existing.permissions } : null,
      newValue: { name: name, permissions: permissions }
    }
  );
  return jsonResponse_({ success: true, role: { id: roleId, name: name, description: description, permissions: permissions, isSystem: existing ? existing.isSystem : false, protected: existing ? existing.protected : false } });
}

function handleDeleteRole_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "roles.delete");
  if (!auth.ok) return auth.response;
  var roleId = String(payload.roleId || payload.id || "").trim();
  var role = getRoleById_(roleId);
  if (!role) return jsonResponse_({ success: false, error: "Role tidak ditemukan." });
  if (role.protected || roleId === "role_super_admin") return jsonResponse_({ success: false, error: "Role terlindungi tidak dapat dihapus." });
  var users = getAdminUsers_();
  for (var i = 0; i < users.length; i++) if (users[i].roleId === roleId) return jsonResponse_({ success: false, error: "Role masih digunakan oleh akun admin." });

  var rolesSheet = getRolesSheet_();
  var data = rolesSheet.getDataRange().getValues();
  for (var r = data.length - 1; r >= 1; r--) if (String(data[r][0] || "") === roleId) rolesSheet.deleteRow(r + 1);
  var permsSheet = getRolePermissionsSheet_();
  var permData = permsSheet.getDataRange().getValues();
  for (var p = permData.length - 1; p >= 1; p--) if (String(permData[p][0] || "") === roleId) permsSheet.deleteRow(p + 1);
  if (typeof clearRbacCache_ === "function") clearRbacCache_();
  var actor = getSessionActor_(token);
  appendLog_("ROLE_DELETED", actor ? (actor.displayName || actor.email || "Admin") : "Admin", "Deleted role " + role.name + " (" + roleId + ")", "", "success", {
    targetType: "role",
    targetId: roleId,
    outcome: "success",
    previousValue: { name: role.name, permissions: role.permissions }
  });
  return jsonResponse_({ success: true });
}

function handleAdminLogout_(payload) {
  var token = getSessionToken_(payload);
  if (token) {
    var actor = getSessionActor_(token);
    CacheService.getScriptCache().remove(getSessionCacheKey_(token));
    if (typeof markSessionRevoked_ === "function") markSessionRevoked_(token);
    appendLog_("AUTH_LOGOUT", actor ? (actor.displayName || actor.email || "Admin") : "Admin", "Admin logged out", "", "success", {
      targetType: "session",
      outcome: "success"
    });
  }
  return jsonResponse_({ success: true });
}

function handleListAdminSessions_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "system.manage_sessions");
  if (!auth.ok) return auth.response;

  var userId = String(payload.userId || "").trim();
  var sheet = getAdminSessionsSheet_();
  var data = sheet.getDataRange().getValues();
  var now = Date.now();
  var sessions = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (userId && String(row[1] || "") !== userId) continue;
    var expiresAt = String(row[4] || "");
    var revokedAt = String(row[5] || "");
    var expired = new Date(expiresAt).getTime() <= now;
    if (revokedAt || expired) continue;
    sessions.push({
      tokenPreview: String(row[0] || "").slice(0, 8) + "…",
      userId: String(row[1] || ""),
      email: String(row[2] || ""),
      createdAt: String(row[3] || ""),
      expiresAt: expiresAt,
      ipAddress: String(row[6] || ""),
      userAgent: String(row[7] || "")
    });
  }
  return jsonResponse_({ success: true, sessions: sessions });
}

function handleRevokeAdminSessions_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "system.manage_sessions");
  if (!auth.ok) return auth.response;

  var userId = String(payload.userId || "").trim();
  if (!userId) return jsonResponse_({ success: false, error: "User ID wajib diisi." });
  if (userId === auth.user.id) {
    return jsonResponse_({ success: false, error: "Tidak dapat mencabut sesi akun Anda sendiri dari sini. Gunakan Keluar." });
  }
  var removed = revokeUserSessions_(userId, "administrative revocation");
  appendLog_("AUTH_SESSION_REVOKED", "Admin", "Revoked sessions for user " + userId, "", "success", {
    targetType: "user",
    targetId: userId,
    outcome: "success",
    newValue: { revokedSessions: removed }
  });
  return jsonResponse_({ success: true, revoked: removed });
}

function handleGetAdminData_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var auth = requirePermission_(token, "dashboard.view");
    if (!auth.ok) return auth.response;
  } else if (!sessionHasPermission_(token, "dashboard.view")) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  try {
    autoCompleteExpiredBookings_(getSystemConfig_());
  } catch (autoErr) {
    appendErrorLog_("WARN", "handleGetAdminData_:autoComplete", "", autoErr.toString(), autoErr && autoErr.stack ? autoErr.stack : "");
  }

  var authUser = null;
  if (session.type === "user") {
    var u = findAdminUserById_(session.userId);
    var r = u ? getRoleById_(u.roleId) : null;
    if (u && r) authUser = safeUserPublic_(u, r);
  }

  // Config is required to render the admin shell (date formats, branding,
  // purposes). Bookings are only included for roles allowed to see them, so a
  // dashboard-only role cannot dump every reservation.
  var canReadBookings = sessionHasPermission_(token, "bookings.view") || sessionHasPermission_(token, "calendar.view");

  return jsonResponse_({
    success: true,
    version: APP_VERSION,
    config: getSystemConfig_(),
    bookings: canReadBookings ? getAllBookings_() : [],
    auth: authUser ? { user: authUser } : undefined
  });
}

function handleGetLogs_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var auth = requirePermission_(token, "audit.view");
    if (!auth.ok) return auth.response;
  } else if (!sessionHasPermission_(token, "audit.view")) {
    return forbidden_("Anda tidak memiliki izin untuk tindakan ini.");
  }
  try {
    var result = getActivityLogs_({
      limit: payload.limit,
      offset: payload.offset,
      action: payload.actionFilter,
      actor: payload.actor,
      search: payload.search,
      from: payload.from,
      to: payload.to,
      outcome: payload.outcome,
      targetType: payload.targetType
    });
    return jsonResponse_({ success: true, logs: result.logs, total: result.total });
  } catch (err) {
    appendErrorLog_("ERROR", "handleGetLogs_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal membaca log aktivitas." });
  }
}

function parseHistoryMeta_(raw) {
  var out = { how: '', source: '', previousStatus: '', status: '' };
  var text = String(raw == null ? '' : raw).trim();
  if (!text) return out;
  try {
    var obj = JSON.parse(text);
    if (obj && typeof obj === 'object') {
      if (obj.how) out.how = String(obj.how);
      if (obj.source) out.source = String(obj.source);
      if (obj.previousStatus) out.previousStatus = String(obj.previousStatus);
      if (obj.status) out.status = String(obj.status);
      return out;
    }
  } catch (e) {}
  if (/^[a-z_]+$/.test(text)) out.status = text;
  return out;
}

function handleGetBookingStatusHistory_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "bookings.view");
  if (!auth.ok) return auth.response;
  var bookingId = String(payload.bookingId || "").trim();
  if (!bookingId) return jsonResponse_({ success: false, error: "ID booking wajib diisi." });

  try {
    var result = getActivityLogs_({ limit: 200, offset: 0, search: bookingId });
    var logs = (result && result.logs) || [];
    var history = [];
    for (var i = 0; i < logs.length; i++) {
      var log = logs[i] || {};
      if (String(log.bookingId || '') !== bookingId && String(log.targetId || '') !== bookingId) continue;
      var action = String(log.action || '');
      if (action !== 'BOOKING_CREATE' && action !== 'BOOKING_CREATED' && action !== 'STATUS_CHANGE' && action !== 'BOOKING_STATUS_CHANGED') continue;
      var meta = parseHistoryMeta_(log.newValue || log.details || '');
      var prev = parseHistoryMeta_(log.previousValue || '');
      var status = meta.status || (action === 'BOOKING_CREATE' || action === 'BOOKING_CREATED' ? 'pending' : '');
      var previousStatus = prev.status || meta.previousStatus || '';
      history.push({
        id: String(log.id || ''),
        timestamp: String(log.timestamp || ''),
        action: action,
        status: status,
        previousStatus: previousStatus,
        actor: String(log.actor || ''),
        how: meta.how || '',
        source: meta.source || '',
        details: String(log.details || '')
      });
    }
    history.sort(function(a, b) { return String(a.timestamp).localeCompare(String(b.timestamp)); });
    return jsonResponse_({ success: true, history: history });
  } catch (err) {
    appendErrorLog_("ERROR", "handleGetBookingStatusHistory_", bookingId, String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal membaca riwayat status booking." });
  }
}

function handleSaveConfig_(payload) {
  var token = getSessionToken_(payload);
  var session = getSession_(token);
  if (!session) return authRequired_();
  if (session.type === "user") {
    var auth = requirePermission_(token, "config.edit");
    if (!auth.ok) return auth.response;
  } else {
    if (!hasWriteAccess_(token)) return writeAccessRequired_();
  }
  var config = payload.config;
  if (!config || typeof config !== "object") {
    return jsonResponse_({ success: false, error: "Payload konfigurasi tidak valid." });
  }

  var saved;
  try {
    saved = saveSystemConfig_(config);
  } catch (saveErr) {
    appendErrorLog_("ERROR", "handleSaveConfig_", "", saveErr.toString(), saveErr && saveErr.stack ? saveErr.stack : "");
    return jsonResponse_({
      success: false,
      error: "Gagal menulis konfigurasi ke sheet Settings: " + saveErr.toString() + " [build " + SCRIPT_BUILD_ID + "]"
    });
  }

  // Return the value read back from the Settings sheet, not just the payload
  // we attempted to write. The dashboard then reflects exactly what persisted.
  var persisted = getSystemConfig_();
  var verified = !!persisted &&
    String(persisted.updatedAt || "") === String(saved.updatedAt || "") &&
    !!persisted.emailTemplates;
  if (!verified) {
    appendErrorLog_(
      "ERROR",
      "handleSaveConfig_:verify",
      "",
      "Konfigurasi tidak terbaca kembali dari sheet Settings setelah disimpan.",
      "savedUpdatedAt=" + saved.updatedAt + " persistedUpdatedAt=" + (persisted && persisted.updatedAt)
    );
    return jsonResponse_({
      success: false,
      error: "Konfigurasi tidak terbaca kembali dari sheet Settings setelah disimpan. Periksa sheet Settings (baris " + SETTINGS_CONFIG_KEY + ") dan izin akses spreadsheet.",
      config: persisted
    });
  }
  appendLog_("CONFIG_UPDATE", "Admin", "Configuration saved from dashboard", "", "success", {
    targetType: "config",
    targetId: "system",
    outcome: "success",
    newValue: { updatedAt: saved.updatedAt }
  });
  return jsonResponse_({ success: true, config: persisted, savedAt: saved.updatedAt, verified: true });
}

var IDEMPOTENCY_TTL_SECONDS = 21600;
var IDEMPOTENCY_LEDGER_MAX_RESPONSE_CHARS = 45000;
var IDEMPOTENCY_LEDGER_PRUNE_LIMIT = 25;

function getIdempotencyKey_(payload, booking) {
  var key = String((payload && payload.idempotencyKey) || (booking && booking.idempotencyKey) || '').trim();
  return key ? key.slice(0, 128) : '';
}
function idemCanonicalValue_(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    var list = [];
    for (var i = 0; i < value.length; i++) list.push(idemCanonicalValue_(value[i]));
    return list;
  }
  var out = {};
  var keys = Object.keys(value).sort();
  for (var k = 0; k < keys.length; k++) {
    var key = keys[k];
    if (key === 'clientId' || key === 'idempotencyKey') continue;
    if (value[key] === undefined) continue;
    out[key] = idemCanonicalValue_(value[key]);
  }
  return out;
}
function idemFingerprint_(action, payload) {
  try {
    var canonical = JSON.stringify(idemCanonicalValue_(payload || {}));
    var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, action + ':' + canonical, Utilities.Charset.UTF_8);
    return action + ':' + Utilities.base64EncodeWebSafe(digest);
  } catch (e) {
    return action + ':' + String(JSON.stringify(payload || {}).length);
  }
}
function idemCacheKey_(scope, key) {
  var raw = scope + ':' + key;
  try { return 'idem:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw)).slice(0, 120); }
  catch (e) { return 'idem:' + raw.replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 200); }
}
function idemLedgerFind_(cacheKey) {
  try {
    var sheet = getIdempotencyLedgerSheet_();
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '') !== cacheKey) continue;
      var expiresAt = Date.parse(String(data[i][7] || ''));
      if (!isFinite(expiresAt) || expiresAt <= Date.now()) return { found: false };
      var body = null;
      try { body = JSON.parse(String(data[i][5] || '')); } catch (parseErr) { body = null; }
      if (!body) return { found: false };
      return {
        found: true,
        fingerprint: String(data[i][4] || ''),
        body: body,
        expiresAt: expiresAt
      };
    }
  } catch (e) {}
  return { found: false };
}
function idemGet_(action, scope, payload) {
  var key = getIdempotencyKey_(payload, payload && payload.booking);
  if (!key) return { key: '' };
  var cacheKey = idemCacheKey_(scope + ':' + action, key);
  var fp = idemFingerprint_(action, payload);
  var base = { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope };
  try {
    var cache = CacheService.getScriptCache();
    var raw = cache.get(cacheKey);
    if (raw) {
      var obj = JSON.parse(raw);
      if (obj && obj.expiresAt && obj.expiresAt <= Date.now()) {
        try { cache.remove(cacheKey); } catch (removeErr) {}
      } else if (obj && obj.fp && obj.fp !== fp) {
        return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, conflict: true };
      } else if (obj && obj.body) {
        return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, hit: true, body: obj.body };
      }
    }
  } catch (e) {}
  var ledger = idemLedgerFind_(cacheKey);
  if (ledger.found) {
    if (ledger.fingerprint && ledger.fingerprint !== fp) {
      return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, conflict: true };
    }
    try {
      var ttl = Math.max(1, Math.min(IDEMPOTENCY_TTL_SECONDS, Math.ceil((ledger.expiresAt - Date.now()) / 1000)));
      CacheService.getScriptCache().put(cacheKey, JSON.stringify({ fp: ledger.fingerprint, body: ledger.body, expiresAt: ledger.expiresAt }), ttl);
    } catch (cacheErr) {}
    return { key: key, cacheKey: cacheKey, fp: fp, action: action, scope: scope, hit: true, body: ledger.body };
  }
  return base;
}
function idemPruneLedger_(sheet, keepRow) {
  try {
    var data = sheet.getDataRange().getValues();
    var now = Date.now();
    var removed = 0;
    for (var i = data.length - 1; i >= 1 && removed < IDEMPOTENCY_LEDGER_PRUNE_LIMIT; i--) {
      if (i + 1 === keepRow) continue;
      var expiresAt = Date.parse(String(data[i][7] || ''));
      if (isFinite(expiresAt) && expiresAt > now) continue;
      if (!String(data[i][0] || '')) continue;
      sheet.deleteRow(i + 1);
      removed++;
    }
  } catch (e) {}
}
function idemPut_(ctx, body) {
  if (!ctx || !ctx.key || !ctx.cacheKey || !ctx.fp || ctx.hit || ctx.conflict) return;
  var expiresAt = Date.now() + IDEMPOTENCY_TTL_SECONDS * 1000;
  try {
    CacheService.getScriptCache().put(ctx.cacheKey, JSON.stringify({ fp: ctx.fp, body: body, expiresAt: expiresAt }), IDEMPOTENCY_TTL_SECONDS);
  } catch (e) {}
  try {
    var json = JSON.stringify(body);
    // shortcut: oversized responses stay cache-only, upgrade to chunked storage if responses grow past 45k chars.
    if (json.length > IDEMPOTENCY_LEDGER_MAX_RESPONSE_CHARS) return;
    var sheet = getIdempotencyLedgerSheet_();
    var data = sheet.getDataRange().getValues();
    var existingRow = 0;
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '') === ctx.cacheKey) { existingRow = i + 1; break; }
    }
    var row = [
      ctx.cacheKey,
      ctx.key,
      ctx.action || '',
      ctx.scope || '',
      ctx.fp,
      json,
      new Date().toISOString(),
      new Date(expiresAt).toISOString()
    ];
    if (existingRow) sheet.getRange(existingRow, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    idemPruneLedger_(sheet, existingRow);
  } catch (e) {
    Logger.log("idemPut_ ledger warning: " + String(e));
  }
}

function handleCreateBooking_(payload) {
  var config = getSystemConfig_();
  var dryRun = payload && (payload.dryRun === true || payload.dryRun === 'true' || (payload.booking && (payload.booking.dryRun === true || payload.booking.dryRun === 'true')));
  var idem = dryRun ? { key: '' } : idemGet_('create_booking', String((payload && payload.booking && payload.booking.email) || '').trim().toLowerCase(), payload);
  if (idem.conflict) return jsonResponse_({ success: false, code: 'IDEMPOTENCY_CONFLICT', error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
  if (idem.hit) return jsonResponse_(idem.body);
  var result = buildValidatedBooking_(payload.booking || {}, { actor: "public", config: config, bookingsList: getAllBookings_() });
  if (!result.ok) {
    return jsonResponse_({ success: false, code: 'VALIDATION_ERROR', error: result.error });
  }
  if (dryRun) {
    return jsonResponse_({ success: true, dryRun: true, valid: true, booking: result.booking, message: 'Dry run OK. Booking not created.' });
  }

  var booking = result.booking;
  var existing = findBookingById_(booking.id);
  if (existing) {
    // Idempotent retry: same visitor, same id -> return the saved state without
    // appending a duplicate. A different email must never learn another
    // visitor's confirmation code, so it gets a fresh id instead.
    if (String(existing.email || "").toLowerCase() === String(booking.email || "").toLowerCase()) {
      var retried = mergeBookingState_(booking, existing);
      return jsonResponse_({
        success: true,
        duplicate: true,
        booking: retried,
        message: "Reservasi ini sudah tersimpan sebelumnya."
      });
    }
    booking.id = generateBookingId_(config);
  }

  getBookingSheet_().appendRow(bookingToRow_(booking));

  var sideEffects = {
    committed: true,
    notification: { visitor: "skipped", admin: "skipped" },
    calendar: "skipped"
  };
  var visitorTemplate = booking.status === "approved" ? "approvalNotification" : "pendingRegistration";
  try {
    var visitorEmailResult = sendTemplateEmail_(visitorTemplate, booking, config, null, { actor: "Public", returnStatus: true });
    sideEffects.notification.visitor = visitorEmailResult && visitorEmailResult.status ? visitorEmailResult.status : "failed";
  } catch (visitorEmailErr) {
    sideEffects.notification.visitor = "failed";
    appendErrorLog_("WARN", "handleCreateBooking_:visitor_email", booking.id, String(visitorEmailErr), visitorEmailErr && visitorEmailErr.stack ? visitorEmailErr.stack : "");
  }
  try {
    var adminEmailResult = sendAdminBookingNotification_(booking, config, { returnStatus: true });
    sideEffects.notification.admin = adminEmailResult && adminEmailResult.status ? adminEmailResult.status : "failed";
  } catch (adminEmailErr) {
    sideEffects.notification.admin = "failed";
    appendErrorLog_("WARN", "handleCreateBooking_:admin_email", booking.id, String(adminEmailErr), adminEmailErr && adminEmailErr.stack ? adminEmailErr.stack : "");
  }
  try {
    var calendarResult = syncBookingCalendarLifecycle_(booking, config, "", { returnStatus: true });
    booking = calendarResult && calendarResult.booking ? calendarResult.booking : booking;
    sideEffects.calendar = calendarResult && calendarResult.status ? calendarResult.status : "failed";
  } catch (calendarErr) {
    sideEffects.calendar = "failed";
    appendErrorLog_("WARN", "handleCreateBooking_:calendar", booking.id, String(calendarErr), calendarErr && calendarErr.stack ? calendarErr.stack : "");
  }
  try {
    appendLog_("BOOKING_CREATE", "Public", "New booking from " + booking.visitorName + " for " + booking.visitDate, booking.id, "success", {
      targetType: "booking",
      targetId: booking.id,
      outcome: "success",
      previousValue: JSON.stringify({ status: "" }),
      newValue: JSON.stringify({ status: booking.status || "pending", how: "public_submit", source: "public_form" })
    });
  } catch (auditErr) {
    appendErrorLog_("WARN", "handleCreateBooking_:audit", booking.id, String(auditErr), auditErr && auditErr.stack ? auditErr.stack : "");
  }

  var warnings = [];
  if (sideEffects.notification.visitor === "failed" || sideEffects.notification.admin === "failed") warnings.push("NOTIFICATION_FAILED");
  if (sideEffects.calendar === "failed") warnings.push("CALENDAR_SYNC_FAILED");
  var out = {
    success: true,
    booking: booking,
    message: booking.status === "approved"
      ? "Kunjungan Anda otomatis terkonfirmasi."
      : "Permohonan kunjungan diterima dan menunggu persetujuan admin.",
    sideEffects: sideEffects
  };
  if (warnings.length) out.warnings = warnings;
  idemPut_(idem, out);
  return jsonResponse_(out);
}

function handleAdminCreateBooking_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "bookings.create");
  if (!auth.ok) return auth.response;

  var config = getSystemConfig_();
  var result = buildValidatedBooking_(payload.booking || {}, { actor: "admin", config: config, bookingsList: getAllBookings_() });
  if (!result.ok) {
    return jsonResponse_({ success: false, error: result.error });
  }

  var booking = result.booking;
  var existing = findBookingById_(booking.id);
  if (existing) {
    if (String(existing.email || "").toLowerCase() === String(booking.email || "").toLowerCase()) {
      var retried = mergeBookingState_(booking, existing);
      return jsonResponse_({
        success: true,
        duplicate: true,
        booking: retried,
        message: "Reservasi ini sudah tersimpan sebelumnya."
      });
    }
    booking.id = generateBookingId_(config);
  }

  getBookingSheet_().appendRow(bookingToRow_(booking));

  try {
    if (booking.status === "approved") {
      sendTemplateEmail_("approvalNotification", booking, config, null, { actor: "Admin" });
    } else {
      sendTemplateEmail_("pendingRegistration", booking, config, null, { actor: "Admin" });
    }
    sendAdminBookingNotification_(booking, config);
    booking = syncBookingCalendarLifecycle_(booking, config, "");
    var adminActor = (auth && auth.user) ? auth.user : "Admin";
    appendLog_("BOOKING_CREATE", adminActor, "Manual booking created for " + booking.visitorName + " on " + booking.visitDate, booking.id, "success", {
      targetType: "booking",
      targetId: booking.id,
      outcome: "success",
      previousValue: JSON.stringify({ status: "" }),
      newValue: JSON.stringify({ status: booking.status || "pending", visitDate: booking.visitDate, timeSlotStart: booking.timeSlotStart, how: "manual", source: "admin_create" })
    });
  } catch (notifyErr) {
    appendErrorLog_("WARN", "handleAdminCreateBooking_:notify", booking.id, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
    Logger.log("Notification warning (admin booking saved): " + notifyErr.toString());
  }

  return jsonResponse_({
    success: true,
    booking: booking,
    message: "Reservasi berhasil ditambahkan."
  });
}

function handleUpdateStatus_(payload) {
  var token = getSessionToken_(payload);
  var targetId = String(payload.bookingId || "").trim();
  var newStatus = String(payload.status || "").trim();
  var adminNotes = payload.adminNotes === undefined ? undefined : String(payload.adminNotes);
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handleUpdateStatus_ bookingId=" + targetId + " status=" + newStatus + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);

  var statusPermission = "bookings.edit";
  if (newStatus === "approved") statusPermission = "bookings.approve";
  else if (newStatus === "declined") statusPermission = "bookings.decline";
  else if (newStatus === "cancelled") statusPermission = "bookings.cancel";
  else if (newStatus === "completed") statusPermission = "bookings.complete";
  var auth = requirePermission_(token, statusPermission);
  if (!auth.ok) return auth.response;
  var actor = (auth && auth.user) ? auth.user : "Admin";

  if (!targetId) {
    return jsonResponse_({ success: false, error: "ID booking wajib diisi." });
  }
  if (VALID_STATUSES.indexOf(newStatus) === -1) {
    return jsonResponse_({ success: false, error: "Status booking tidak valid." });
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;

    var currentBooking = rowToBooking_(data[i]);
    var config = getSystemConfig_();
    if (typeof canTransitionBookingStatus_ === "function") {
      var transitionCheck = canTransitionBookingStatus_(config, currentBooking.status, newStatus, adminNotes);
      if (transitionCheck && transitionCheck.ok === false) {
        return jsonResponse_({ success: false, error: transitionCheck.error || "Perubahan status tidak diizinkan." });
      }
    }

    sheet.getRange(i + 1, 13).setValue(newStatus);
    if (adminNotes !== undefined) {
      sheet.getRange(i + 1, 14).setValue(adminNotes);
    }
    data[i][12] = newStatus;
    if (adminNotes !== undefined) data[i][13] = adminNotes;

    var updated = rowToBooking_(data[i]);

    try {
      Logger.log("[DIAG] handleUpdateStatus_ notify branch bookingId=" + targetId + " newStatus=" + newStatus + " skipNotification=" + skipNotification);
      if (!skipNotification) {
        if (newStatus === "approved") {
          Logger.log("[DIAG] handleUpdateStatus_ SENDING approvalNotification bookingId=" + targetId);
          var approvalSent = sendTemplateEmail_("approvalNotification", updated, config, null, { actor: actor });
          if (approvalSent) { /* template send already gated; no flag needed */ }
        } else if (newStatus === "completed") {
          var canThank = !updated.thankYouSent;
          if (canThank && typeof shouldSendThankYou_ === "function") canThank = shouldSendThankYou_(config, updated.status);
          if (canThank) {
            var thankSent = sendTemplateEmail_("thankYouNote", updated, config, null, { actor: actor });
            if (thankSent) {
              sheet.getRange(i + 1, 17).setValue(true);
              updated.thankYouSent = true;
            }
          }
        } else if (newStatus === "declined") {
          if (!updated.adminNotes && adminNotes) updated.adminNotes = adminNotes;
          sendTemplateEmail_("rejectionNotification", updated, config, null, { actor: actor });
        }
      } else {
        var skippedReason = "Dilewati oleh admin (skip notification)";
        if (newStatus === "approved") logLifecycleEmail_("approvalNotification", updated, "skipped", actor, skippedReason);
        if (newStatus === "completed") logLifecycleEmail_("thankYouNote", updated, "skipped", actor, skippedReason);
        if (newStatus === "declined") logLifecycleEmail_("rejectionNotification", updated, "skipped", actor, skippedReason);
      }
      updated = syncBookingCalendarLifecycle_(updated, config, currentBooking.status);
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateStatus_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Notification warning (status updated): " + notifyErr.toString());
    }

    appendLog_("STATUS_CHANGE", actor, "Booking " + targetId + " -> " + newStatus + " (manual, admin_dashboard)", targetId, "success", {
      targetType: "booking",
      targetId: targetId,
      outcome: "success",
      previousValue: JSON.stringify({ status: currentBooking.status }),
      newValue: JSON.stringify({ status: newStatus, previousStatus: currentBooking.status, how: "manual", source: "admin_dashboard", adminNotes: adminNotes || "" })
    });
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}

function handleUpdateBookingSchedule_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "bookings.reschedule");
  if (!auth.ok) return auth.response;

  var config = getSystemConfig_();

  var targetId = String(payload.bookingId || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handleUpdateBookingSchedule_ bookingId=" + targetId + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);

  if (!targetId) {
    return jsonResponse_({ success: false, error: "ID booking wajib diisi." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return jsonResponse_({ success: false, error: "Tanggal kunjungan tidak valid." });
  }
  if (!/^\d{2}:\d{2}$/.test(timeSlotStart)) {
    return jsonResponse_({ success: false, error: "Slot waktu kunjungan tidak valid." });
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();

  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;

    var booking = rowToBooking_(data[i]);
    var canEditPending = booking.status === "pending" && config.allowPendingScheduleEdit === true;
    var canEditApproved = booking.status === "approved" && config.allowApprovedScheduleEdit === true;
    if (!canEditPending && !canEditApproved) {
      if (booking.status === "pending") {
        return jsonResponse_({ success: false, error: "Pengubahan jadwal reservasi menunggu tidak diaktifkan." });
      }
      if (booking.status === "approved") {
        return jsonResponse_({ success: false, error: "Pengubahan jadwal reservasi yang sudah disetujui tidak diaktifkan." });
      }
      return jsonResponse_({ success: false, error: "Hanya reservasi berstatus Menunggu atau Disetujui yang dapat diubah jadwalnya." });
    }

    var allBookings = getAllBookings_();
    var bookingsExcludingTarget = [];
    for (var j = 0; j < allBookings.length; j++) {
      if (allBookings[j].id !== targetId) bookingsExcludingTarget.push(allBookings[j]);
    }

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "admin", purpose: booking.purpose });
    var selectedSlot = null;
    for (var k = 0; k < slots.length; k++) {
      if (slots[k].start === timeSlotStart) {
        selectedSlot = slots[k];
        break;
      }
    }
    if (!selectedSlot) {
      return jsonResponse_({ success: false, error: "Slot waktu yang dipilih tidak tersedia pada tanggal tersebut." });
    }
    if (!selectedSlot.isAvailable) {
      return jsonResponse_({ success: false, error: selectedSlot.reason || "Slot waktu yang dipilih tidak tersedia." });
    }

    if (visitDate === String(booking.visitDate || "") && selectedSlot.start === String(booking.timeSlotStart || "") && selectedSlot.end === String(booking.timeSlotEnd || "")) {
      return jsonResponse_({ success: true, booking: rowToBooking_(data[i]), unchanged: true });
    }

    var visitorCount = Number(booking.visitorCount) || 1;
    var policies = normalizeOperationPolicies_(config.operationPolicies);
    var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
    var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
    var eventDayForCap = specialEventDaysEnabled ? findSpecialEventDay_(visitDate, config.specialEventDays) : null;
    var publishedEventForCap = eventDayForCap && eventDayForCap.isPublished !== false ? eventDayForCap : null;
    var eventCoverageForCap = publishedEventForCap && publishedEventForCap.coverage === "time_window" ? "time_window" : "full_day";
    var isEventPurposeForCap = !!publishedEventForCap && String(booking.purpose || "") === String(publishedEventForCap.purposeId || "");
    var usesEventOverridesForCap = !!publishedEventForCap && (eventCoverageForCap === "full_day" ? true : isEventPurposeForCap);
    var maxPerSlot = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsPerSlot) ? publishedEventForCap.maxVisitorsPerSlot : config.maxVisitorsPerSlot) || 10;
    var maxPerDay = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsTotal) ? publishedEventForCap.maxVisitorsTotal : config.maxVisitorsPerDay) || 25;
    var slotUsed = Number(selectedSlot.currentBookedVisitors) || 0;
    var dayUsed = 0;
    for (var du = 0; du < bookingsExcludingTarget.length; du++) {
      var db = bookingsExcludingTarget[du];
      if (db.visitDate === visitDate && (db.status === "approved" || db.status === "pending")) {
        dayUsed += Number(db.visitorCount) || 0;
      }
    }

    var slotCapAllowed =
      slotUsed + visitorCount <= maxPerSlot ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
      policies.slotCapacityOverride.allowAdmin;
    if (!slotCapAllowed) {
      var remainingSlot = Math.max(0, maxPerSlot - slotUsed);
      return jsonResponse_({ success: false, error: "Sisa kapasitas slot ini hanya " + remainingSlot + " orang." });
    }

    var dayCapAllowed =
      dayUsed + visitorCount <= maxPerDay ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
      policies.dailyCapacityOverride.allowAdmin;
    if (!dayCapAllowed) {
      return jsonResponse_({ success: false, error: "Kapasitas harian pada tanggal tersebut sudah terpenuhi." });
    }

    var previousVisitDate = booking.visitDate;
    var previousStart = booking.timeSlotStart;
    var previousEnd = booking.timeSlotEnd;

    sheet.getRange(i + 1, 7).setValue(visitDate);
    sheet.getRange(i + 1, 8).setValue(selectedSlot.start);
    sheet.getRange(i + 1, 9).setValue(selectedSlot.end);
    data[i][6] = visitDate;
    data[i][7] = selectedSlot.start;
    data[i][8] = selectedSlot.end;

    var updated = rowToBooking_(data[i]);

    try {
      if (!skipNotification) {
        sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config, "Admin");
      } else {
        logLifecycleEmail_("scheduleChange", updated, "skipped", "Admin", "Dilewati oleh admin (skip notification)");
      }
      updated = syncBookingCalendarLifecycle_(updated, config, booking.status);
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateBookingSchedule_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Schedule change notification warning: " + notifyErr.toString());
    }

    appendLog_("SCHEDULE_CHANGE", "Admin", "Booking " + targetId + " schedule changed from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId, "success", {
      targetType: "booking",
      targetId: targetId,
      outcome: "success",
      previousValue: { visitDate: previousVisitDate, timeSlotStart: previousStart, timeSlotEnd: previousEnd },
      newValue: { visitDate: visitDate, timeSlotStart: selectedSlot.start, timeSlotEnd: selectedSlot.end }
    });
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}


/* ========================= PUBLIC SELF-SERVICE ========================== */

function getPublicLang_(payload) {
  var raw = String((payload && (payload.lang || payload.locale)) || "id").toLowerCase();
  return raw.indexOf("en") === 0 ? "en" : "id";
}

function publicMsg_(lang, id, en) {
  return lang === "en" ? en : id;
}

function getPublicManageableBooking_(payload, config) {
  var cfg = config || getSystemConfig_();
  var lang = getPublicLang_(payload);
  var workflow = typeof normalizeApprovalWorkflow_ === "function"
    ? normalizeApprovalWorkflow_(cfg.approvalWorkflow)
    : (cfg.approvalWorkflow || {});
  if (workflow.publicSelfServiceEnabled !== true) {
    return { ok: false, error: publicMsg_(lang, "Layanan mandiri publik tidak tersedia.", "Public self-service is not available.") };
  }

  var bookingId = String(payload.bookingId || "").trim();
  var confirmationCode = String(payload.confirmationCode || "").trim();
  if (!bookingId || !confirmationCode) {
    return { ok: false, error: publicMsg_(lang, "ID reservasi dan kode konfirmasi wajib diisi.", "Booking ID and confirmation code are required.") };
  }

  var booking = findBookingById_(bookingId);
  if (!booking || String(booking.confirmationCode || "").trim() !== confirmationCode) {
    // Failed attempts are throttled by checkPublicRateLimit_ and logged so
    // brute-force probing leaves an audit trail.
    try {
      var safeBookingId = String(bookingId || "").substring(0, 80);
      appendLog_("PUBLIC_SELF_SERVICE_DENIED", "Public", "Self-service lookup failed for booking " + safeBookingId, "", "failed", {
        targetType: "booking",
        targetId: safeBookingId,
        outcome: "failed"
      });
    } catch (logErr) {
      // never let logging break the response
    }
    return { ok: false, error: publicMsg_(lang, "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.", "Booking not found or confirmation code does not match.") };
  }

  return { ok: true, booking: booking, config: cfg, workflow: workflow, lang: lang };
}

function sanitizePublicManagedBooking_(booking) {
  if (!booking) return null;
  return {
    id: booking.id,
    createdAt: booking.createdAt,
    visitorName: booking.visitorName,
    organization: booking.organization || "",
    visitDate: booking.visitDate,
    timeSlotStart: booking.timeSlotStart,
    timeSlotEnd: booking.timeSlotEnd,
    visitorCount: booking.visitorCount,
    purpose: booking.purpose,
    donationNotes: booking.donationNotes || "",
    status: booking.status
  };
}

function handleLookupPublicBooking_(payload) {
  var result = getPublicManageableBooking_(payload);
  if (!result.ok) return jsonResponse_({ success: false, error: result.error });
  var booking = result.booking;
  var workflow = result.workflow;
  var canCancel = workflow.publicCancelEnabled === true &&
    (booking.status === "pending" || (booking.status === "approved" && workflow.allowCancelApproved !== false));
  var canReschedule = workflow.publicRescheduleEnabled === true &&
    (booking.status === "pending" || booking.status === "approved");
  return jsonResponse_({
    success: true,
    booking: sanitizePublicManagedBooking_(booking),
    permissions: {
      canCancel: canCancel,
      canReschedule: canReschedule
    }
  });
}

function handlePublicCancelBooking_(payload) {
  var dryRun = payload && (payload.dryRun === true || payload.dryRun === 'true');
  var idem = dryRun ? { key: '' } : idemGet_('public_cancel_booking', String(payload && payload.bookingId || ''), payload);
  if (idem.conflict) return jsonResponse_({ success: false, code: 'IDEMPOTENCY_CONFLICT', error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
  if (idem.hit) return jsonResponse_(idem.body);
  var lookup = getPublicManageableBooking_(payload);
  if (!lookup.ok) return jsonResponse_({ success: false, error: lookup.error });

  var workflow = lookup.workflow;
  var config = lookup.config;
  var lang = lookup.lang || getPublicLang_(payload);
  if (workflow.publicCancelEnabled !== true) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Pembatalan publik tidak diaktifkan.", "Public cancellation is not enabled.") });
  }

  var targetId = String(lookup.booking.id || "").trim();
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;
    var current = rowToBooking_(data[i]);
    // Re-verify confirmation code against current row.
    if (String(current.confirmationCode || "").trim() !== String(payload.confirmationCode || "").trim()) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.", "Booking not found or confirmation code does not match.") });
    }
    if (current.status === "cancelled") {
      var out0 = { success: true, booking: sanitizePublicManagedBooking_(current), message: publicMsg_(lang, "Reservasi sudah dibatalkan.", "This booking has already been cancelled.") };
      idemPut_(idem, out0);
      return jsonResponse_(out0);
    }
    if (current.status !== "pending" && !(current.status === "approved" && workflow.allowCancelApproved !== false)) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi ini tidak dapat dibatalkan melalui layanan mandiri.", "This booking cannot be cancelled through self-service.") });
    }

    var reason = String(payload.reason || "").trim();
    if (workflow.requireCancelReason === true && !reason) {
      return jsonResponse_({ success: false, code: 'VALIDATION_ERROR', error: publicMsg_(lang, "Alasan pembatalan wajib diisi.", "A cancellation reason is required.") });
    }
    if (dryRun) {
      return jsonResponse_({ success: true, dryRun: true, valid: true, booking: sanitizePublicManagedBooking_(current), action: 'cancel', message: publicMsg_(lang, 'Dry run OK. Reservasi belum dibatalkan.', 'Dry run OK. Booking not cancelled.') });
    }
    var nextNotes = reason ? reason : (current.adminNotes || "");

    sheet.getRange(i + 1, 13).setValue("cancelled");
    if (nextNotes !== (current.adminNotes || "")) {
      sheet.getRange(i + 1, 14).setValue(nextNotes);
    }
    data[i][12] = "cancelled";
    if (nextNotes !== (current.adminNotes || "")) data[i][13] = nextNotes;

    var updated = rowToBooking_(data[i]);
    var sideEffects = { committed: true, notification: "skipped", calendar: "skipped" };
    try {
      var calendarResult = syncBookingCalendarLifecycle_(updated, config, current.status, { returnStatus: true });
      updated = calendarResult && calendarResult.booking ? calendarResult.booking : updated;
      sideEffects.calendar = calendarResult && calendarResult.status ? calendarResult.status : "failed";
    } catch (syncErr) {
      sideEffects.calendar = "failed";
      appendErrorLog_("WARN", "handlePublicCancelBooking_:sync", targetId, String(syncErr), syncErr && syncErr.stack ? syncErr.stack : "");
    }
    try {
      if (typeof sendTemplateEmail_ === "function") {
        var cancellationEmailResult = sendTemplateEmail_("cancellation", updated, config, null, { actor: "Public", returnStatus: true });
        sideEffects.notification = cancellationEmailResult && cancellationEmailResult.status ? cancellationEmailResult.status : "failed";
      } else {
        sideEffects.notification = "failed";
        appendErrorLog_("WARN", "handlePublicCancelBooking_:email", targetId, "sendTemplateEmail_ is unavailable in this deployment.", "");
      }
    } catch (emailErr) {
      sideEffects.notification = "failed";
      appendErrorLog_("WARN", "handlePublicCancelBooking_:email", targetId, String(emailErr), emailErr && emailErr.stack ? emailErr.stack : "");
    }
    appendLog_("STATUS_CHANGE", "Public", "Booking " + targetId + " cancelled by visitor self-service", targetId);
    var out = { success: true, booking: sanitizePublicManagedBooking_(updated), message: publicMsg_(lang, "Reservasi berhasil dibatalkan.", "Booking cancelled successfully."), sideEffects: sideEffects };
    var warnings = [];
    if (sideEffects.notification === "failed") warnings.push("NOTIFICATION_FAILED");
    if (sideEffects.calendar === "failed") warnings.push("CALENDAR_SYNC_FAILED");
    if (warnings.length) out.warnings = warnings;
    idemPut_(idem, out);
    return jsonResponse_(out);
  }

  return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan.", "Booking not found.") });
}

function handlePublicRescheduleBooking_(payload) {
  var idem = idemGet_('public_reschedule_booking', String(payload && payload.bookingId || ''), payload);
  if (idem.conflict) return jsonResponse_({ success: false, error: 'Idempotency key sudah dipakai dengan payload berbeda.' });
  if (idem.hit) return jsonResponse_(idem.body);
  var lookup = getPublicManageableBooking_(payload);
  if (!lookup.ok) return jsonResponse_({ success: false, error: lookup.error });

  var workflow = lookup.workflow;
  var config = lookup.config;
  var lang = lookup.lang || getPublicLang_(payload);
  if (workflow.publicRescheduleEnabled !== true) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Perubahan jadwal publik tidak diaktifkan.", "Public rescheduling is not enabled.") });
  }

  var targetId = String(lookup.booking.id || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();
  var skipNotification = payload.skipNotification === true || payload.skipNotification === "true";
  Logger.log("[DIAG] handlePublicUpdateBooking_ bookingId=" + targetId + " rawSkipNotification=" + String(payload.skipNotification) + " type=" + typeof payload.skipNotification + " skipNotification=" + skipNotification);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Tanggal kunjungan tidak valid.", "Invalid visit date.") });
  }
  if (!/^\d{2}:\d{2}$/.test(timeSlotStart)) {
    return jsonResponse_({ success: false, error: publicMsg_(lang, "Slot waktu kunjungan tidak valid.", "Invalid visit time slot.") });
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== targetId) continue;
    var booking = rowToBooking_(data[i]);
    if (String(booking.confirmationCode || "").trim() !== String(payload.confirmationCode || "").trim()) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan atau kode konfirmasi tidak sesuai.", "Booking not found or confirmation code does not match.") });
    }
    if (booking.status !== "pending" && booking.status !== "approved") {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi ini tidak dapat diubah jadwalnya melalui layanan mandiri.", "This booking cannot be rescheduled through self-service.") });
    }

    var allBookings = getAllBookings_();
    var bookingsExcludingTarget = [];
    for (var j = 0; j < allBookings.length; j++) {
      if (allBookings[j].id !== targetId) bookingsExcludingTarget.push(allBookings[j]);
    }

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "public", purpose: booking.purpose });
    var selectedSlot = null;
    for (var k = 0; k < slots.length; k++) {
      if (slots[k].start === timeSlotStart) { selectedSlot = slots[k]; break; }
    }
    if (!selectedSlot) {
      return jsonResponse_({ success: false, error: publicMsg_(lang, "Slot waktu yang dipilih tidak tersedia pada tanggal tersebut.", "The selected time slot is not available on that date.") });
    }
    if (!selectedSlot.isAvailable) {
      return jsonResponse_({ success: false, error: selectedSlot.reason || publicMsg_(lang, "Slot waktu yang dipilih tidak tersedia.", "The selected time slot is not available.") });
    }

    var visitorCount = Number(booking.visitorCount) || 1;
    var policies = normalizeOperationPolicies_(config.operationPolicies);
    var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
    var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
    var eventDayForCap = specialEventDaysEnabled ? findSpecialEventDay_(visitDate, config.specialEventDays) : null;
    var publishedEventForCap = eventDayForCap && eventDayForCap.isPublished !== false ? eventDayForCap : null;
    var eventCoverageForCap = publishedEventForCap && publishedEventForCap.coverage === "time_window" ? "time_window" : "full_day";
    var isEventPurposeForCap = !!publishedEventForCap && String(booking.purpose || "") === String(publishedEventForCap.purposeId || "");
    var usesEventOverridesForCap = !!publishedEventForCap && (eventCoverageForCap === "full_day" ? true : isEventPurposeForCap);
    var maxPerSlot = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsPerSlot) ? publishedEventForCap.maxVisitorsPerSlot : config.maxVisitorsPerSlot) || 10;
    var maxPerDay = Number((usesEventOverridesForCap && publishedEventForCap && publishedEventForCap.maxVisitorsTotal) ? publishedEventForCap.maxVisitorsTotal : config.maxVisitorsPerDay) || 25;
    var slotUsed = Number(selectedSlot.currentBookedVisitors) || 0;
    var dayUsed = 0;
    for (var du = 0; du < bookingsExcludingTarget.length; du++) {
      var db = bookingsExcludingTarget[du];
      if (db.visitDate === visitDate && (db.status === "approved" || db.status === "pending")) {
        dayUsed += Number(db.visitorCount) || 0;
      }
    }
    var slotCapAllowed =
      slotUsed + visitorCount <= maxPerSlot ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false);
    if (!slotCapAllowed) {
      var remainingSlot = Math.max(0, maxPerSlot - slotUsed);
      return jsonResponse_({ success: false, error: "Sisa kapasitas slot ini hanya " + remainingSlot + " orang." });
    }
    var dayCapAllowed =
      dayUsed + visitorCount <= maxPerDay ||
      (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false);
    if (!dayCapAllowed) {
      return jsonResponse_({ success: false, error: "Kapasitas harian pada tanggal tersebut sudah terpenuhi." });
    }

    var previousVisitDate = booking.visitDate;
    var previousStart = booking.timeSlotStart;
    var previousEnd = booking.timeSlotEnd;

    sheet.getRange(i + 1, 7).setValue(visitDate);
    sheet.getRange(i + 1, 8).setValue(selectedSlot.start);
    sheet.getRange(i + 1, 9).setValue(selectedSlot.end);
    data[i][6] = visitDate;
    data[i][7] = selectedSlot.start;
    data[i][8] = selectedSlot.end;

    var updated = rowToBooking_(data[i]);
    var sideEffects = { committed: true, notification: "skipped", calendar: "skipped" };
    if (!skipNotification) {
      try {
        Logger.log("[DIAG] handlePublicUpdateBooking_ SENDING scheduleChange bookingId=" + targetId);
        var scheduleEmailResult = sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config, "Public", { returnStatus: true });
        sideEffects.notification = scheduleEmailResult && scheduleEmailResult.status ? scheduleEmailResult.status : "failed";
      } catch (emailErr) {
        sideEffects.notification = "failed";
        appendErrorLog_("WARN", "handlePublicRescheduleBooking_:email", targetId, String(emailErr), emailErr && emailErr.stack ? emailErr.stack : "");
      }
    } else {
      logLifecycleEmail_("scheduleChange", updated, "skipped", "Public", "Dilewati oleh pengunjung (skip notification)");
    }
    try {
      var calendarResult = syncBookingCalendarLifecycle_(updated, config, booking.status, { returnStatus: true });
      updated = calendarResult && calendarResult.booking ? calendarResult.booking : updated;
      sideEffects.calendar = calendarResult && calendarResult.status ? calendarResult.status : "failed";
    } catch (calendarErr) {
      sideEffects.calendar = "failed";
      appendErrorLog_("WARN", "handlePublicRescheduleBooking_:calendar", targetId, String(calendarErr), calendarErr && calendarErr.stack ? calendarErr.stack : "");
    }
    appendLog_("SCHEDULE_CHANGE", "Public", "Booking " + targetId + " rescheduled by visitor self-service from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId);
    var out = { success: true, booking: sanitizePublicManagedBooking_(updated), message: publicMsg_(lang, "Jadwal reservasi berhasil diperbarui.", "Booking schedule updated successfully."), sideEffects: sideEffects };
    var warnings = [];
    if (sideEffects.notification === "failed") warnings.push("NOTIFICATION_FAILED");
    if (sideEffects.calendar === "failed") warnings.push("CALENDAR_SYNC_FAILED");
    if (warnings.length) out.warnings = warnings;
    idemPut_(idem, out);
    return jsonResponse_(out);
  }

  return jsonResponse_({ success: false, error: publicMsg_(lang, "Reservasi tidak ditemukan.", "Booking not found.") });
}
/* ================================ AUTH ================================= */

function getSessionTtlSeconds_(config) {
  try {
    var cfg = config || getSystemConfig_();
    var sec = cfg && cfg.securitySettings ? normalizeSecuritySettings_(cfg.securitySettings) : null;
    var hours = sec && Number(sec.sessionTimeoutHours);
    if (isFinite(hours) && hours > 0) return Math.min(72, Math.max(1, Math.floor(hours))) * 60 * 60;
  } catch (e) {}
  return SESSION_TTL_SECONDS;
}

function getSessionToken_(payload) {
  if (!payload) return "";
  return String(payload.token || payload.sessionToken || "");
}

function createLegacySession_(config, role) {
  var token = Utilities.getUuid().replace(/-/g, "");
  var ttl = getSessionTtlSeconds_(config);
  var cacheTtl = Math.min(21600, Math.max(60, ttl));
  var session = { type: "legacy", role: role === "viewer" ? "viewer" : "owner" };
  CacheService.getScriptCache().put(
    getSessionCacheKey_(token),
    JSON.stringify(session),
    cacheTtl
  );
  if (typeof registerSession_ === "function") registerSession_(token, session, ttl, {});
  return token;
}

function createUserSession_(config, user, role, meta) {
  var token = Utilities.getUuid().replace(/-/g, "");
  var ttl = getSessionTtlSeconds_(config);
  var permissions = role && Array.isArray(role.permissions) ? role.permissions : [];
  var session = {
    type: "user",
    userId: user.id,
    googleSubjectId: user.googleSubjectId || "",
    email: user.email,
    displayName: user.displayName || "",
    username: user.username || "",
    roleId: user.roleId || (role ? role.id : ""),
    roleName: role ? role.name : "",
    permissions: permissions,
    role: isSuperAdminRoleId_(user.roleId) || hasAnyWritePermission_(permissions) ? "owner" : "viewer"
  };
  var cacheTtl = Math.min(21600, Math.max(60, ttl));
  CacheService.getScriptCache().put(
    getSessionCacheKey_(token),
    JSON.stringify(session),
    cacheTtl
  );
  if (typeof registerSession_ === "function") registerSession_(token, session, ttl, meta || {});
  return token;
}

// Backward-compatible alias for existing callers.
function createSession_(config, role) {
  return createLegacySession_(config, role);
}

function getSession_(token) {
  if (!token) return null;
  var raw = CacheService.getScriptCache().get(getSessionCacheKey_(token));
  if (!raw) {
    if (typeof rehydrateUserSessionFromRegistry_ === "function") {
      var rehydrated = rehydrateUserSessionFromRegistry_(token);
      if (rehydrated) return rehydrated;
    }
    return null;
  }
  if (raw === "1") return { type: "legacy", role: "owner", permissions: [] };
  try {
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { type: "legacy", role: "owner", permissions: [] };
    if (parsed.type === "user") {
      parsed.permissions = Array.isArray(parsed.permissions) ? parsed.permissions : [];
      parsed.role = parsed.role === "viewer" ? "viewer" : "owner";
      return parsed;
    }
    return {
      type: "legacy",
      role: parsed.role === "viewer" ? "viewer" : "owner",
      permissions: []
    };
  } catch (e) {
    return { type: "legacy", role: "owner", permissions: [] };
  }
}

function isSuperAdminRoleId_(roleId) {
  return String(roleId || "") === "role_super_admin";
}

function hasAnyWritePermission_(permissions) {
  for (var i = 0; i < (permissions || []).length; i++) {
    var p = String(permissions[i] || "");
    if (p.indexOf(".view") === -1) return true;
  }
  return false;
}

/**
 * Legacy sessions stored the literal "1"; treat them as full owners so an
 * upgrade does not log anybody out.
 */
function getSessionRole_(token) {
  var session = getSession_(token);
  return session ? session.role : "";
}

function isValidSession_(token) {
  return getSession_(token) !== null;
}

function getSessionActor_(token) {
  var session = getSession_(token);
  if (!session) return null;
  if (session.type === "user") {
    return {
      userId: session.userId || "",
      googleSubjectId: session.googleSubjectId || "",
      email: session.email || "",
      displayName: session.displayName || "",
      username: session.username || "",
      roleId: session.roleId || "",
      roleName: session.roleName || ""
    };
  }
  return {
    userId: "",
    googleSubjectId: "",
    email: "",
    displayName: session.role === "viewer" ? "Admin (legacy viewer)" : "Admin (legacy)",
    username: "",
    roleId: session.role === "viewer" ? "legacy_viewer" : "legacy_owner",
    roleName: session.role === "viewer" ? "Legacy Viewer" : "Legacy Owner"
  };
}

function hasWriteAccess_(token) {
  var session = getSession_(token);
  if (!session) return false;
  if (session.type === "user") {
    // Owner-level legacy compatibility for existing callers: any non-view-only permission grants write in old checks.
    return session.role === "owner" || hasAnyWritePermission_(session.permissions);
  }
  return session.role === "owner";
}

function sessionHasPermission_(token, permission) {
  var session = getSession_(token);
  if (!session) return false;
  if (session.type !== "user") {
    // Legacy sessions: owner has full access, viewer has read-only style permissions.
    if (session.role === "owner") return true;
    return String(permission || "").indexOf(".view") !== -1 || String(permission || "").indexOf(".export") !== -1;
  }
  if (isSuperAdminRoleId_(session.roleId)) return true;
  return (session.permissions || []).indexOf(permission) !== -1;
}

function requirePermission_(token, permission) {
  var session = getSession_(token);
  if (!session) {
    logAccessDenied_(permission, "Sesi tidak valid");
    return { ok: false, response: authRequired_() };
  }
  if (session.type === "user") {
    var user = findAdminUserById_(session.userId);
    var role = user ? getRoleById_(user.roleId) : null;
    // Transient RBAC cache/sheet misses should not kick an active session out.
    if ((!user || (user.roleId && !role)) && typeof clearRbacCache_ === "function") {
      try { clearRbacCache_(); } catch (e) {}
      user = findAdminUserById_(session.userId);
      role = user ? getRoleById_(user.roleId) : null;
    }

    if (!user) {
      logAccessDenied_(permission, "Akun admin tidak ditemukan");
      return { ok: false, response: authRequired_("Akun admin tidak ditemukan.") };
    }
    if (user.status !== "active") {
      logAccessDenied_(permission, "Akun dinonaktifkan");
      return { ok: false, response: forbidden_("Akun admin dinonaktifkan.") };
    }

    var perms = role && Array.isArray(role.permissions) ? role.permissions : [];
    if (!isSuperAdminRoleId_(user.roleId) && perms.indexOf(permission) === -1) {
      logAccessDenied_(permission, "Izin tidak dimiliki");
      return { ok: false, response: forbidden_("Anda tidak memiliki izin untuk tindakan ini.") };
    }
    // Re-read the role on every request so permission changes apply immediately.
    session.permissions = perms;
    session.roleName = role ? role.name : session.roleName;
    session.roleId = user.roleId;
    return { ok: true, session: session, user: user, role: role };
  }
  // Legacy session fallback
  if (!sessionHasPermission_(token, permission)) {
    logAccessDenied_(permission, "Sesi legacy tidak memiliki izin");
    return { ok: false, response: forbidden_("Anda tidak memiliki izin untuk tindakan ini.") };
  }
  return { ok: true, session: session, user: null, role: null };
}

function logAccessDenied_(permission, reason) {
  try {
    appendLog_(
      "AUTH_ACCESS_DENIED",
      "System",
      "Akses ditolak untuk izin " + String(permission || "-") + (reason ? " (" + reason + ")" : ""),
      "",
      "failed"
    );
  } catch (e) {
    // Never let audit logging break authorization.
  }
}

function writeAccessRequired_() {
  return forbidden_("Akun ini hanya memiliki akses baca. Hubungi pemilik sistem untuk melakukan perubahan.");
}

function forbidden_(message) {
  return jsonResponse_({
    success: false,
    code: "FORBIDDEN",
    error: message || "Anda tidak memiliki izin untuk tindakan ini."
  });
}

function authRequired_(message) {
  return jsonResponse_({
    success: false,
    code: "AUTH_REQUIRED",
    error: message || "Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali."
  });
}

/* ============================== CONFIG ================================= */

function upsertSettingRow_(sheet, key, value, description) {
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(key)) {
      sheet.getRange(i + 1, 2).setValue(value);
      if (description !== undefined) sheet.getRange(i + 1, 3).setValue(description);
      sheet.getRange(i + 1, 4).setValue(new Date());
      return;
    }
  }
  sheet.appendRow([key, value, description || "", new Date()]);
}

/**
 * Reads the Settings sheet into a `key -> { value, lastUpdated }` map.
 * One sheet read per call keeps the chunked helpers cheap.
 */
function readSettingsMap_() {
  var sheet = getSettingsSheet_();
  var data = sheet.getDataRange().getValues();
  var map = {};
  for (var i = 1; i < data.length; i++) {
    var key = String(data[i][0] || "");
    if (!key) continue;
    var raw = data[i][1];
    map[key] = {
      value: raw === null || raw === undefined ? "" : String(raw),
      lastUpdated: data[i][3] || null
    };
  }
  return map;
}

/** Joins `<KEY>` with `<KEY>__PART2`, `<KEY>__PART3`, ... written by writeSettingValue_. */
function readSettingValue_(map, key) {
  var entry = map[key];
  if (!entry) return null;
  var value = entry.value;
  for (var part = 2; part <= SETTINGS_MAX_CHUNKS; part++) {
    var chunk = map[key + SETTINGS_CHUNK_SUFFIX + part];
    if (!chunk) break;
    value += chunk.value;
  }
  return value;
}

/**
 * Writes a settings value of any length. Values longer than SETTINGS_CHUNK_SIZE
 * are spread over consecutive `__PARTn` rows because a single Sheets cell can
 * hold at most 50,000 characters. `save_config` therefore never fails on size.
 */
function writeSettingValue_(sheet, key, value, description) {
  var text = value === null || value === undefined ? "" : String(value);
  var parts = [];
  for (var offset = 0; offset < text.length; offset += SETTINGS_CHUNK_SIZE) {
    parts.push(text.substring(offset, offset + SETTINGS_CHUNK_SIZE));
  }
  if (parts.length === 0) parts.push("");

  upsertSettingRow_(sheet, key, parts[0], description);
  for (var p = 1; p < parts.length; p++) {
    upsertSettingRow_(
      sheet,
      key + SETTINGS_CHUNK_SUFFIX + (p + 1),
      parts[p],
      description + " (bagian " + (p + 1) + ")"
    );
  }

  // Remove leftovers when a value shrinks from e.g. 3 chunks to 1.
  var data = sheet.getDataRange().getValues();
  var prefix = key + SETTINGS_CHUNK_SUFFIX;
  for (var i = data.length - 1; i >= 1; i--) {
    var existing = String(data[i][0] || "");
    if (existing.indexOf(prefix) !== 0) continue;
    var index = Number(existing.substring(prefix.length));
    if (!isFinite(index) || index >= parts.length + 1) sheet.deleteRow(i + 1);
  }
}

function getSystemConfig_() {
  var parsed = null;
  var lastUpdated = null;
  try {
    var map = readSettingsMap_();
    var configRaw = readSettingValue_(map, SETTINGS_CONFIG_KEY);
    if (configRaw !== null) {
      try {
        parsed = JSON.parse(configRaw || "{}");
      } catch (e) {
        Logger.log("Konfigurasi tersimpan tidak valid: " + e.toString());
        parsed = null;
      }
      lastUpdated = map[SETTINGS_CONFIG_KEY].lastUpdated;
    }

    for (var key in map) {
      if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
      if (key.indexOf(SETTINGS_EMAIL_TEMPLATE_PREFIX) !== 0) continue;
      var templateKey = key.substring(SETTINGS_EMAIL_TEMPLATE_PREFIX.length);
      if (templateKey.indexOf(SETTINGS_CHUNK_SUFFIX) !== -1) continue;
      try {
        var templateValue = JSON.parse(readSettingValue_(map, key) || "{}");
        if (!parsed) parsed = {};
        if (!parsed.emailTemplates || typeof parsed.emailTemplates !== "object") parsed.emailTemplates = {};
        parsed.emailTemplates[templateKey] = templateValue;
      } catch (tplErr) {
        Logger.log("Template email tersimpan tidak valid (" + templateKey + "): " + tplErr.toString());
      }
    }
  } catch (err) {
    Logger.log("getSystemConfig_ warning: " + err.toString());
  }

  var merged = mergeConfig_(DEFAULT_CONFIG, parsed || {});
  merged.visitPurposes = normalizeVisitPurposes_(merged.visitPurposes);
  merged.visitorFormPolicy = normalizeVisitorFormPolicy_(merged.visitorFormPolicy);
  merged.approvalWorkflow = normalizeApprovalWorkflow_(merged.approvalWorkflow);
  merged.notificationSettings = normalizeNotificationSettings_(merged.notificationSettings, merged);
  merged.calendarSettings = normalizeCalendarEventSettings_(merged.calendarSettings, merged);
  merged.publicContent = normalizePublicContent_(merged.publicContent);
  merged.automationSettings = normalizeAutomationSettings_(merged.automationSettings, merged);
  merged.securitySettings = normalizeSecuritySettings_(merged.securitySettings);
  if (merged.notificationSettings) {
    merged.emailNotificationVisitor = merged.notificationSettings.visitorEnabled !== false;
    merged.emailNotificationAdmin = merged.notificationSettings.adminEnabled !== false;
  }
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.operatingHoursByDay = normalizeOperatingHoursByDay_(merged.operatingHoursByDay);
  merged.recurringBlockedDates = normalizeRecurringBlockedDates_(merged.recurringBlockedDates);
  merged.specialEventDays = normalizeSpecialEventDays_(merged.specialEventDays);
  merged.dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers_(merged.dateSpecificTimeSlotBlockers);
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
  merged.capacityThresholds = normalizeCapacityThresholds_(merged.capacityThresholds);
  merged.timezone = normalizeTimezone_(merged.timezone);
  merged.timezone = normalizeTimezone_(merged.timezone);
  // Older Settings rows may not have updatedAt inside the JSON. Fall back to
  // the row's "Last Updated" cell so the public client can still tell that the
  // sheet config is newer than its local cache.
  var hasValidTimestamp = merged.updatedAt && !isNaN(new Date(merged.updatedAt).getTime());
  if (!hasValidTimestamp && lastUpdated) {
    var fallbackDate = new Date(lastUpdated);
    if (!isNaN(fallbackDate.getTime())) merged.updatedAt = fallbackDate.toISOString();
  }
  return merged;
}

function compactConfigForStorage_(config) {
  var storable = {};
  var key;
  for (key in config) {
    if (Object.prototype.hasOwnProperty.call(config, key)) storable[key] = config[key];
  }

  // Email templates are stored in dedicated Settings rows (one per template)
  // to avoid exceeding the 50,000 character limit of a single sheet cell.
  delete storable.emailTemplates;

  // Drop values equal to defaults to keep the main config row compact.
  if (storable.googleSheetWebhookUrl === DEFAULT_CONFIG.googleSheetWebhookUrl) {
    delete storable.googleSheetWebhookUrl;
  }
  if (storable.googleSheetId === DEFAULT_CONFIG.googleSheetId) {
    delete storable.googleSheetId;
  }
  if (storable.googleOAuthClientId === DEFAULT_CONFIG.googleOAuthClientId) {
    delete storable.googleOAuthClientId;
  }
  try {
    if (JSON.stringify(storable.visitPurposes || []) === JSON.stringify(DEFAULT_CONFIG.visitPurposes || [])) {
      delete storable.visitPurposes;
    }
  } catch (e) {
    // Keep visitPurposes if comparison fails.
  }
  try {
    if (JSON.stringify(storable.timeSlotBlockers || []) === JSON.stringify(DEFAULT_CONFIG.timeSlotBlockers || [])) {
      delete storable.timeSlotBlockers;
    }
  } catch (e) {
    // Keep timeSlotBlockers if comparison fails.
  }
  try {
    if (JSON.stringify(storable.dateSpecificTimeSlotBlockers || []) === JSON.stringify(DEFAULT_CONFIG.dateSpecificTimeSlotBlockers || [])) {
      delete storable.dateSpecificTimeSlotBlockers;
    }
  } catch (e) {}
  try {
    if (normalizeTimezone_(storable.timezone) === normalizeTimezone_(DEFAULT_CONFIG.timezone)) {
      delete storable.timezone;
    }
  } catch (e) {}
  try {
    if (JSON.stringify(storable.operatingHoursByDay || {}) === JSON.stringify(DEFAULT_CONFIG.operatingHoursByDay || {})) {
      delete storable.operatingHoursByDay;
    }
  } catch (e) {
    // Keep operatingHoursByDay if comparison fails.
  }
  try {
    if (JSON.stringify(storable.recurringBlockedDates || []) === JSON.stringify(DEFAULT_CONFIG.recurringBlockedDates || [])) {
      delete storable.recurringBlockedDates;
    }
  } catch (e) {
    // Keep recurringBlockedDates if comparison fails.
  }
  try {
    if (JSON.stringify(storable.visitorFormPolicy || {}) === JSON.stringify(DEFAULT_CONFIG.visitorFormPolicy || {})) {
      delete storable.visitorFormPolicy;
    }
  } catch (e) {
    // Keep visitorFormPolicy if comparison fails.
  }
  try {
    if (JSON.stringify(storable.approvalWorkflow || {}) === JSON.stringify(DEFAULT_CONFIG.approvalWorkflow || {})) {
      delete storable.approvalWorkflow;
    }
  } catch (e) {
    // Keep approvalWorkflow if comparison fails.
  }
  try { if (JSON.stringify(storable.notificationSettings || {}) === JSON.stringify(DEFAULT_CONFIG.notificationSettings || {})) delete storable.notificationSettings; } catch (e) {}
  try { if (JSON.stringify(storable.calendarSettings || {}) === JSON.stringify(DEFAULT_CONFIG.calendarSettings || {})) delete storable.calendarSettings; } catch (e) {}
  try { if (JSON.stringify(storable.publicContent || {}) === JSON.stringify(DEFAULT_CONFIG.publicContent || {})) delete storable.publicContent; } catch (e) {}
  try { if (JSON.stringify(storable.automationSettings || {}) === JSON.stringify(DEFAULT_CONFIG.automationSettings || {})) delete storable.automationSettings; } catch (e) {}
  try { if (JSON.stringify(storable.securitySettings || {}) === JSON.stringify(DEFAULT_CONFIG.securitySettings || {})) delete storable.securitySettings; } catch (e) {}
  try {
    if (JSON.stringify(storable.operationPolicies || {}) === JSON.stringify(DEFAULT_CONFIG.operationPolicies || {})) {
      delete storable.operationPolicies;
    }
  } catch (e) {
    // Keep operationPolicies if comparison fails.
  }
  try {
    if (normalizeCompletionMode_(storable.completionMode) === normalizeCompletionMode_(DEFAULT_CONFIG.completionMode)) {
      delete storable.completionMode;
    }
  } catch (e) {
    // Keep completionMode if comparison fails.
  }
  try {
    var defaultAdvance = normalizeMaxBookingAdvanceDays_(DEFAULT_CONFIG.maxBookingAdvanceDays);
    if (normalizeMaxBookingAdvanceDays_(storable.maxBookingAdvanceDays) === defaultAdvance) {
      delete storable.maxBookingAdvanceDays;
    }
  } catch (e) {
    // Keep maxBookingAdvanceDays if comparison fails.
  }
  try {
    if (JSON.stringify(normalizeCapacityThresholds_(storable.capacityThresholds)) === JSON.stringify(normalizeCapacityThresholds_(DEFAULT_CONFIG.capacityThresholds))) {
      delete storable.capacityThresholds;
    }
  } catch (e) {
    // Keep capacityThresholds if comparison fails.
  }

  return storable;
}

function saveSystemConfig_(config) {
  var merged = mergeConfig_(DEFAULT_CONFIG, config || {});
  merged.operatingDays = normalizeOperatingDays_(merged.operatingDays);
  merged.visitPurposes = normalizeVisitPurposes_(merged.visitPurposes);
  merged.visitorFormPolicy = normalizeVisitorFormPolicy_(merged.visitorFormPolicy);
  merged.approvalWorkflow = normalizeApprovalWorkflow_(merged.approvalWorkflow);
  merged.notificationSettings = normalizeNotificationSettings_(merged.notificationSettings, merged);
  merged.calendarSettings = normalizeCalendarEventSettings_(merged.calendarSettings, merged);
  merged.publicContent = normalizePublicContent_(merged.publicContent);
  merged.automationSettings = normalizeAutomationSettings_(merged.automationSettings, merged);
  merged.securitySettings = normalizeSecuritySettings_(merged.securitySettings);
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers_(merged.dateSpecificTimeSlotBlockers);
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
  merged.capacityThresholds = normalizeCapacityThresholds_(merged.capacityThresholds);
  merged.updatedAt = new Date().toISOString();

  var storable = compactConfigForStorage_(merged);
  var sheet = getSettingsSheet_();

  // Chunked write: a payload larger than one cell is spread over __PARTn rows,
  // so an oversized legacy value can still be replaced successfully.
  writeSettingValue_(
    sheet,
    SETTINGS_CONFIG_KEY,
    JSON.stringify(storable),
    "System configuration JSON (without email template bodies)"
  );

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "cancellation", "rejectionNotification", "visitReminder", "thankYouNote"];
  var templates = merged.emailTemplates || {};
  for (var i = 0; i < templateKeys.length; i++) {
    var templateKey = templateKeys[i];
    var template = templates[templateKey] || (DEFAULT_CONFIG.emailTemplates && DEFAULT_CONFIG.emailTemplates[templateKey]) || {};
    writeSettingValue_(
      sheet,
      SETTINGS_EMAIL_TEMPLATE_PREFIX + templateKey,
      JSON.stringify(template),
      "Email template: " + templateKey
    );
  }

  return merged;
}

/**
 * Google Sheets cells and older localStorage payloads can store day numbers as
 * strings ("0", "2"). `indexOf(2)` never matches "2", which makes every day
 * look closed. Normalize to unique integers between 0 (Sunday) and 6 (Saturday).
 */
function normalizeOperatingDays_(value) {
  var days = [];
  if (!Array.isArray(value)) return days;

  for (var i = 0; i < value.length; i++) {
    var day = Number(value[i]);
    if (isFinite(day) && day >= 0 && day <= 6 && Math.floor(day) === day) {
      if (days.indexOf(day) === -1) days.push(day);
    }
  }

  days.sort(function (a, b) { return a - b; });
  return days;
}

/** Rejects unknown display formats so a bad value never breaks emails. */
function normalizeDateFormat_(value) {
  var format = String(value || "").trim();
  return SUPPORTED_DATE_FORMATS.indexOf(format) === -1 ? "D MMMM YYYY" : format;
}

function normalizeTimeFormat_(value) {
  var format = String(value || "").trim();
  return SUPPORTED_TIME_FORMATS.indexOf(format) === -1 ? "HH:mm" : format;
}

function normalizeTimezone_(value) {
  var tz = String(value || "").trim().toUpperCase();
  if (tz === "GMT+7" || tz === "UTC+7" || tz === "ASIA/JAKARTA") return "WIB";
  if (tz === "GMT+8" || tz === "UTC+8" || tz === "ASIA/MAKASSAR") return "WITA";
  if (tz === "GMT+9" || tz === "UTC+9" || tz === "ASIA/JAYAPURA") return "WIT";
  if (["WIB", "WITA", "WIT"].indexOf(tz) !== -1) return tz;
  return "WIB";
}

function normalizeBookingCodePrefix_(value) {
  var prefix = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return prefix || "RANS";
}

function normalizeConfirmationCodePrefix_(value) {
  var prefix = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return prefix || "KNF";
}

function normalizeMaxBookingAdvanceDays_(value) {
  var n = Number(value);
  if (!isFinite(n)) n = Number(DEFAULT_CONFIG.maxBookingAdvanceDays);
  if (!isFinite(n)) n = 90;
  n = Math.floor(n);
  if (n < 1) n = 1;
  if (n > 365) n = 365;
  return n;
}

function normalizeCapacityThresholds_(value) {
  var defaults = (DEFAULT_CONFIG && DEFAULT_CONFIG.capacityThresholds) || { moderateAt: 60, nearlyFullAt: 80, fullAt: 100 };
  var raw = value && typeof value === "object" && !Array.isArray(value) ? value : {};
  function clamp(n, fallback) {
    var num = Math.floor(Number(n));
    if (!isFinite(num)) return fallback;
    if (num < 1) num = 1;
    if (num > 100) num = 100;
    return num;
  }
  var moderateAt = clamp(raw.moderateAt, defaults.moderateAt);
  var nearlyFullAt = clamp(raw.nearlyFullAt, defaults.nearlyFullAt);
  var fullAt = clamp(raw.fullAt, defaults.fullAt);
  if (moderateAt >= nearlyFullAt) moderateAt = Math.max(1, nearlyFullAt - 1);
  if (nearlyFullAt >= fullAt) nearlyFullAt = Math.max(moderateAt + 1, fullAt - 1);
  if (moderateAt >= nearlyFullAt) moderateAt = Math.max(1, nearlyFullAt - 1);
  return { moderateAt: moderateAt, nearlyFullAt: nearlyFullAt, fullAt: fullAt };
}

function normalizeCompletionMode_(value) {
  return String(value || "") === "manual" ? "manual" : "automatic";
}

function normalizeTimeHHmm_(value) {
  var text = String(value || "").trim();
  var match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return "";
  var hh = Math.min(23, Math.max(0, Number(match[1])));
  var mm = Math.min(59, Math.max(0, Number(match[2])));
  return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
}

function slugifyBlockerId_(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function normalizeTimeSlotBlockers_(value, legacyStart, legacyEnd) {
  var defaults = Array.isArray(DEFAULT_CONFIG.timeSlotBlockers) && DEFAULT_CONFIG.timeSlotBlockers.length
    ? DEFAULT_CONFIG.timeSlotBlockers
    : [{ id: "istirahat-balita", label: "Istirahat & Makan Siang Balita", startTime: "11:00", endTime: "13:00" }];

  function normalizeList(arr) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var item = arr[i];
      if (!item || typeof item !== "object") continue;
      var label = String(item.label || "").trim() || "Waktu Tidak Tersedia";
      var id = String(item.id || "").trim() || slugifyBlockerId_(label) || ("blocker-" + (out.length + 1));
      id = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("blocker-" + (out.length + 1));
      var baseId = id;
      var n = 2;
      while (seen[id]) id = baseId + "-" + (n++);
      seen[id] = true;
      var startTime = normalizeTimeHHmm_(item.startTime || item.start);
      var endTime = normalizeTimeHHmm_(item.endTime || item.end);
      if (!startTime || !endTime) continue;
      if (timeToMinutes_(startTime) >= timeToMinutes_(endTime)) continue;
      out.push({ id: id, label: label, startTime: startTime, endTime: endTime });
    }
    return out;
  }

  if (Array.isArray(value)) {
    return normalizeList(value);
  }

  var legacyS = normalizeTimeHHmm_(legacyStart);
  var legacyE = normalizeTimeHHmm_(legacyEnd);
  if (legacyS && legacyE && timeToMinutes_(legacyS) < timeToMinutes_(legacyE)) {
    return [{
      id: (defaults[0] && defaults[0].id) || "istirahat-balita",
      label: (defaults[0] && defaults[0].label) || "Istirahat & Makan Siang Balita",
      startTime: legacyS,
      endTime: legacyE
    }];
  }

  return JSON.parse(JSON.stringify(defaults));
}

function normalizeDateSpecificTimeSlotBlockers_(value) {
  if (!Array.isArray(value)) return [];
  var seen = {};
  var out = [];
  for (var i = 0; i < value.length; i++) {
    var item = value[i];
    if (!item || typeof item !== "object") continue;
    var date = String(item.date || "").trim().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    var startTime = normalizeTimeHHmm_(item.startTime || item.start);
    var endTime = normalizeTimeHHmm_(item.endTime || item.end);
    if (!startTime || !endTime) continue;
    if (timeToMinutes_(startTime) >= timeToMinutes_(endTime)) continue;
    var reason = String(item.reason || item.label || "").trim() || "Waktu Tidak Tersedia";
    var id = String(item.id || "").trim() || slugifyBlockerId_(date + "-" + startTime + "-" + endTime) || ("date-blocker-" + (out.length + 1));
    id = id.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("date-blocker-" + (out.length + 1));
    var baseId = id; var n = 2;
    while (seen[id]) id = baseId + "-" + (n++);
    seen[id] = true;
    out.push({ id: id, date: date, startTime: startTime, endTime: endTime, reason: reason });
  }
  return out;
}

function normalizeOperationPolicies_(value) {
  var defaults = DEFAULT_CONFIG.operationPolicies || {
    blockedSlotOverride: { enabled: false, allow: "admin", enforceSlotCapacity: false, enforceDailyCapacity: false },
    leadTimeOverride: { allowAdmin: false },
    slotCapacityOverride: { allowAdmin: false },
    dailyCapacityOverride: { allowAdmin: false }
  };
  defaults = JSON.parse(JSON.stringify(defaults));
  if (!value || typeof value !== "object") return defaults;
  var raw = value || {};
  var b = raw.blockedSlotOverride && typeof raw.blockedSlotOverride === "object" ? raw.blockedSlotOverride : {};
  var allowRaw = String(b.allow != null ? b.allow : defaults.blockedSlotOverride.allow);
  var allow = (allowRaw === "none" || allowRaw === "public" || allowRaw === "admin" || allowRaw === "both")
    ? allowRaw
    : defaults.blockedSlotOverride.allow;

  var lead = raw.leadTimeOverride && typeof raw.leadTimeOverride === "object" ? raw.leadTimeOverride : {};
  var slotCap = raw.slotCapacityOverride && typeof raw.slotCapacityOverride === "object" ? raw.slotCapacityOverride : {};
  var dayCap = raw.dailyCapacityOverride && typeof raw.dailyCapacityOverride === "object" ? raw.dailyCapacityOverride : {};

  return {
    blockedSlotOverride: {
      enabled: b.enabled === true || b.enabled === "true",
      allow: allow,
      enforceSlotCapacity: b.enforceSlotCapacity === true || b.enforceSlotCapacity === "true",
      enforceDailyCapacity: b.enforceDailyCapacity === true || b.enforceDailyCapacity === "true"
    },
    leadTimeOverride: { allowAdmin: lead.allowAdmin === true || lead.allowAdmin === "true" },
    slotCapacityOverride: { allowAdmin: slotCap.allowAdmin === true || slotCap.allowAdmin === "true" },
    dailyCapacityOverride: { allowAdmin: dayCap.allowAdmin === true || dayCap.allowAdmin === "true" }
  };
}

function normalizeVisitorFormPolicy_(value) {
  var defaults = (DEFAULT_CONFIG && DEFAULT_CONFIG.visitorFormPolicy) || {
    organization: "optional",
    donationNotes: "optional",
    preventDuplicateSubmissions: true,
    duplicateSubmissionScope: "email_date"
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return JSON.parse(JSON.stringify(defaults));
  }
  var raw = value || {};
  function normReq(v, fb) {
    var s = String(v == null ? "" : v).trim();
    return (s === "required" || s === "optional" || s === "hidden") ? s : fb;
  }
  function normScope(v) {
    var s = String(v == null ? "" : v).trim();
    return (s === "email_slot" || s === "whatsapp_date") ? s : "email_date";
  }
  var prevent = defaults.preventDuplicateSubmissions;
  if (raw.preventDuplicateSubmissions !== undefined) {
    prevent = raw.preventDuplicateSubmissions === true || raw.preventDuplicateSubmissions === "true";
  }
  return {
    organization: normReq(raw.organization, defaults.organization || "optional"),
    donationNotes: normReq(raw.donationNotes, defaults.donationNotes || "optional"),
    preventDuplicateSubmissions: prevent,
    duplicateSubmissionScope: normScope(raw.duplicateSubmissionScope || defaults.duplicateSubmissionScope)
  };
}

function normalizeApprovalWorkflow_(value) {
  var defaults = (DEFAULT_CONFIG && DEFAULT_CONFIG.approvalWorkflow) || {
    autoApproveConditions: { enabled: false, allowedPurposeIds: [], allowedDays: [] },
    requireDeclineReason: false,
    requireCancelReason: false,
    allowCancelApproved: true,
    pendingSlaNotifyHours: 0
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return JSON.parse(JSON.stringify(defaults));
  }
  var raw = value || {};
  var condRaw = raw.autoApproveConditions && typeof raw.autoApproveConditions === "object" && !Array.isArray(raw.autoApproveConditions)
    ? raw.autoApproveConditions
    : {};

  var maxVisitorCount;
  if (condRaw.maxVisitorCount !== null && condRaw.maxVisitorCount !== undefined && condRaw.maxVisitorCount !== "") {
    var mv = Math.floor(Number(condRaw.maxVisitorCount));
    if (isFinite(mv) && mv > 0) maxVisitorCount = Math.min(100000, mv);
  }

  var allowedPurposeIds = [];
  if (Array.isArray(condRaw.allowedPurposeIds)) {
    var seenP = {};
    for (var pi = 0; pi < condRaw.allowedPurposeIds.length; pi++) {
      var pid = String(condRaw.allowedPurposeIds[pi] || "").trim();
      if (pid && !seenP[pid]) { seenP[pid] = true; allowedPurposeIds.push(pid); }
    }
  }

  var allowedDays = [];
  if (Array.isArray(condRaw.allowedDays)) {
    var seenD = {};
    for (var di = 0; di < condRaw.allowedDays.length; di++) {
      var dv = Math.floor(Number(condRaw.allowedDays[di]));
      if (isFinite(dv) && dv >= 0 && dv <= 6 && !seenD[dv]) { seenD[dv] = true; allowedDays.push(dv); }
    }
    allowedDays.sort(function (a, b) { return a - b; });
  }

  var pendingSla = 0;
  if (raw.pendingSlaNotifyHours !== null && raw.pendingSlaNotifyHours !== undefined && raw.pendingSlaNotifyHours !== "") {
    var sla = Math.floor(Number(raw.pendingSlaNotifyHours));
    if (isFinite(sla) && sla >= 0) pendingSla = Math.min(100000, sla);
  }

  var cond = {
    enabled: condRaw.enabled === true || condRaw.enabled === "true",
    allowedPurposeIds: allowedPurposeIds,
    allowedDays: allowedDays
  };
  if (maxVisitorCount !== undefined) cond.maxVisitorCount = maxVisitorCount;

  return {
    autoApproveConditions: cond,
    requireDeclineReason: raw.requireDeclineReason === true || raw.requireDeclineReason === "true",
    requireCancelReason: raw.requireCancelReason === true || raw.requireCancelReason === "true",
    allowCancelApproved: raw.allowCancelApproved === undefined ? (defaults.allowCancelApproved !== false) : (raw.allowCancelApproved === true || raw.allowCancelApproved === "true"),
    pendingSlaNotifyHours: pendingSla,
    publicSelfServiceEnabled: raw.publicSelfServiceEnabled === undefined ? (defaults.publicSelfServiceEnabled === true) : (raw.publicSelfServiceEnabled === true || raw.publicSelfServiceEnabled === "true"),
    publicCancelEnabled: raw.publicCancelEnabled === undefined ? (defaults.publicCancelEnabled !== false) : (raw.publicCancelEnabled === true || raw.publicCancelEnabled === "true"),
    publicRescheduleEnabled: raw.publicRescheduleEnabled === undefined ? (defaults.publicRescheduleEnabled !== false) : (raw.publicRescheduleEnabled === true || raw.publicRescheduleEnabled === "true")
  };
}

function getEffectiveBaseApprovalMode_(config, purposeId) {
  var purposes = normalizeVisitPurposes_(config.visitPurposes);
  var selected = null;
  for (var i = 0; i < purposes.length; i++) {
    if (purposes[i].id === String(purposeId || "").trim()) { selected = purposes[i]; break; }
  }
  var mode = selected ? String(selected.approvalMode || "").trim() : "";
  if (mode === "manual" || mode === "auto_confirm") return mode;
  return String(config.approvalMode || "manual") === "auto_confirm" ? "auto_confirm" : "manual";
}

function matchesAutoApproveConditions_(config, input) {
  var workflow = normalizeApprovalWorkflow_(config.approvalWorkflow);
  var cond = workflow.autoApproveConditions || {};
  if (!cond.enabled) return false;

  if (cond.maxVisitorCount !== undefined && cond.maxVisitorCount > 0) {
    if ((Number(input.visitorCount) || 0) > cond.maxVisitorCount) return false;
  }
  if (cond.allowedPurposeIds && cond.allowedPurposeIds.length > 0) {
    var pid = String(input.purpose || "").trim();
    var okPurpose = false;
    for (var i = 0; i < cond.allowedPurposeIds.length; i++) {
      if (cond.allowedPurposeIds[i] === pid) { okPurpose = true; break; }
    }
    if (!okPurpose) return false;
  }
  if (cond.allowedDays && cond.allowedDays.length > 0) {
    var parts = String(input.visitDate || "").split("-");
    if (parts.length !== 3) return false;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return false;
    var dow = d.getDay();
    var okDay = false;
    for (var j = 0; j < cond.allowedDays.length; j++) {
      if (Number(cond.allowedDays[j]) === dow) { okDay = true; break; }
    }
    if (!okDay) return false;
  }
  return true;
}

function resolveInitialBookingStatus_(config, input) {
  if (matchesAutoApproveConditions_(config, input)) return "approved";
  var base = getEffectiveBaseApprovalMode_(config, input.purpose);
  return base === "auto_confirm" ? "approved" : "pending";
}

function canTransitionBookingStatus_(config, currentStatus, nextStatus, adminNotes) {
  var notes = String(adminNotes == null ? "" : adminNotes).trim();
  if (String(currentStatus || "") === String(nextStatus || "")) return { ok: true };
  var workflow = normalizeApprovalWorkflow_(config.approvalWorkflow);
  if (nextStatus === "declined" && workflow.requireDeclineReason && !notes) {
    return { ok: false, error: "Catatan/alasan wajib diisi saat menolak reservasi." };
  }
  if (nextStatus === "cancelled" && workflow.requireCancelReason && !notes) {
    return { ok: false, error: "Catatan/alasan wajib diisi saat membatalkan reservasi." };
  }
  if (currentStatus === "approved" && nextStatus === "cancelled" && workflow.allowCancelApproved === false) {
    return { ok: false, error: "Reservasi yang sudah disetujui tidak dapat dibatalkan berdasarkan kebijakan saat ini." };
  }
  return { ok: true };
}

function normalizeOperatingHoursByDay_(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  var result = {};
  for (var day = 0; day <= 6; day++) {
    var key = String(day);
    var entry = value[key];
    if (!entry || typeof entry !== "object") continue;
    var start = normalizeTimeHHmm_(entry.start);
    var end = normalizeTimeHHmm_(entry.end);
    if (!start || !end) continue;
    if (timeToMinutes_(start) >= timeToMinutes_(end)) continue;
    result[key] = { start: start, end: end };
  }
  return result;
}

function getEffectiveOperatingHoursForDay_(dayOfWeek, config) {
  var globalStart = normalizeTimeHHmm_(config.operatingHoursStart) || "09:00";
  var globalEnd = normalizeTimeHHmm_(config.operatingHoursEnd) || "16:30";
  var byDay = config.operatingHoursByDay && typeof config.operatingHoursByDay === "object"
    ? config.operatingHoursByDay
    : {};
  var override = byDay[String(dayOfWeek)];
  if (override && typeof override === "object") {
    var start = normalizeTimeHHmm_(override.start);
    var end = normalizeTimeHHmm_(override.end);
    if (start && end && timeToMinutes_(start) < timeToMinutes_(end)) {
      return { start: start, end: end };
    }
  }
  return { start: globalStart, end: globalEnd };
}

function normalizeRecurringBlockedDates_(value) {
  if (!Array.isArray(value)) return [];
  var seen = {};
  var result = [];
  for (var i = 0; i < value.length; i++) {
    var raw = value[i];
    if (!raw || typeof raw !== "object") continue;
    var type = String(raw.type || "").trim();
    var id = String(raw.id || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40) || ("recurring-" + (i + 1));
    var baseId = id;
    var n = 2;
    while (seen[id]) id = baseId + "-" + (n++);
    var reason = String(raw.reason || "").trim().slice(0, 120) || "Agenda internal berulang";
    var months;
    if (Array.isArray(raw.months) && raw.months.length > 0) {
      var mset = {};
      var mlist = [];
      for (var mi = 0; mi < raw.months.length; mi++) {
        var mv = Math.floor(Number(raw.months[mi]));
        if (isFinite(mv) && mv >= 1 && mv <= 12 && !mset[mv]) {
          mset[mv] = true;
          mlist.push(mv);
        }
      }
      mlist.sort(function (a, b) { return a - b; });
      if (mlist.length > 0) months = mlist;
    }

    if (type === "day_of_month") {
      var day = Math.floor(Number(raw.day));
      if (!isFinite(day) || day < 1 || day > 31) continue;
      seen[id] = true;
      var ruleDom = { id: id, type: "day_of_month", day: day, reason: reason };
      if (months) ruleDom.months = months;
      result.push(ruleDom);
      continue;
    }

    if (type === "nth_weekday") {
      var weekday = Math.floor(Number(raw.weekday));
      var nth = Math.floor(Number(raw.nth));
      if (!isFinite(weekday) || weekday < 0 || weekday > 6) continue;
      if (!isFinite(nth) || nth === 0 || nth < -1 || nth > 5) continue;
      seen[id] = true;
      var ruleNth = { id: id, type: "nth_weekday", weekday: weekday, nth: nth, reason: reason };
      if (months) ruleNth.months = months;
      result.push(ruleNth);
    }
  }
  return result;
}

function normalizeSpecialEventDays_(value) {
  if (!Array.isArray(value)) return [];
  var seenIds = {};
  var seenDates = {};
  var result = [];
  for (var i = 0; i < value.length; i++) {
    var raw = value[i];
    if (!raw || typeof raw !== "object") continue;
    var date = String(raw.date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    if (seenDates[date]) continue;
    var title = String(raw.title || "").trim().slice(0, 120);
    var purposeId = String(raw.purposeId || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
    if (!title || !purposeId) continue;
    var coverage = raw.coverage === "time_window" ? "time_window" : "full_day";
    var startTime = normalizeTimeHHmm_(raw.startTime);
    var endTime = normalizeTimeHHmm_(raw.endTime);
    var hasValidWindow = !!(startTime && endTime && timeToMinutes_(startTime) < timeToMinutes_(endTime));
    if (coverage === "time_window" && !hasValidWindow) continue;

    var id = String(raw.id || "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || ("event-" + date + "-" + (i + 1));
    var baseId = id;
    var n = 2;
    while (seenIds[id]) { id = baseId + "-" + n; n++; }
    seenIds[id] = true;
    seenDates[date] = true;
    var ev = {
      id: id,
      date: date,
      title: title,
      purposeId: purposeId,
      isPublished: raw.isPublished !== false,
      coverage: coverage
    };
    var description = String(raw.description || "").trim().slice(0, 500);
    if (description) ev.description = description;
    if (hasValidWindow) {
      ev.startTime = startTime;
      ev.endTime = endTime;
    }
    var slotInterval = Math.floor(Number(raw.slotIntervalMinutes));
    if (isFinite(slotInterval) && slotInterval >= 5 && slotInterval <= 480) ev.slotIntervalMinutes = slotInterval;
    var maxSlot = Math.floor(Number(raw.maxVisitorsPerSlot));
    if (isFinite(maxSlot) && maxSlot >= 1 && maxSlot <= 1000) ev.maxVisitorsPerSlot = maxSlot;
    var maxTotal = Math.floor(Number(raw.maxVisitorsTotal));
    if (isFinite(maxTotal) && maxTotal >= 1 && maxTotal <= 100000) ev.maxVisitorsTotal = maxTotal;
    result.push(ev);
  }
  return result;
}

function findSpecialEventDay_(dateStr, eventDays) {
  var date = String(dateStr || "").trim();
  if (!date) return null;
  var list = normalizeSpecialEventDays_(eventDays);
  for (var i = 0; i < list.length; i++) {
    if (list[i].date === date) return list[i];
  }
  return null;
}

function nthWeekdayOfMonth_(year, monthIndex, weekday, nth) {
  if (nth === -1) {
    var last = new Date(year, monthIndex + 1, 0);
    var lastDow = last.getDay();
    var diff = (lastDow - weekday + 7) % 7;
    return last.getDate() - diff;
  }
  var first = new Date(year, monthIndex, 1);
  var firstDow = first.getDay();
  var offset = (weekday - firstDow + 7) % 7;
  var day = 1 + offset + (nth - 1) * 7;
  var daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return day <= daysInMonth ? day : null;
}

function matchesRecurringBlockedDate_(dateStr, rule) {
  var parts = String(dateStr || "").split("-");
  if (parts.length !== 3) return false;
  var year = Number(parts[0]);
  var monthIndex = Number(parts[1]) - 1;
  var dayOfMonth = Number(parts[2]);
  if (!isFinite(year) || !isFinite(monthIndex) || !isFinite(dayOfMonth)) return false;
  var d = new Date(year, monthIndex, dayOfMonth);
  if (isNaN(d.getTime())) return false;
  var month1 = monthIndex + 1;
  var weekday = d.getDay();

  if (rule.months && rule.months.length > 0) {
    var monthOk = false;
    for (var i = 0; i < rule.months.length; i++) {
      if (Number(rule.months[i]) === month1) { monthOk = true; break; }
    }
    if (!monthOk) return false;
  }

  if (rule.type === "day_of_month") {
    return dayOfMonth === Number(rule.day);
  }
  if (rule.type === "nth_weekday") {
    if (weekday !== Number(rule.weekday)) return false;
    var targetDay = nthWeekdayOfMonth_(year, monthIndex, Number(rule.weekday), Number(rule.nth));
    return targetDay === dayOfMonth;
  }
  return false;
}

function findRecurringBlockedDate_(dateStr, rules) {
  var normalized = normalizeRecurringBlockedDates_(rules);
  for (var i = 0; i < normalized.length; i++) {
    if (matchesRecurringBlockedDate_(dateStr, normalized[i])) return normalized[i];
  }
  return null;
}

function normalizeNotificationSettings_(value, config) {
  var baseConfig = config || {};
  var defaults = {
    visitorEnabled: baseConfig.emailNotificationVisitor !== false,
    adminEnabled: baseConfig.emailNotificationAdmin !== false,
    visitorEvents: { pendingRegistration: true, approval: true, scheduleChange: true, cancellation: true, rejection: true, reminder: true, thankYou: true },
    adminEvents: { newBooking: true, pendingSla: true, dailyDigest: false },
    adminRecipients: []
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  function boolVal(v, fb) { return v === undefined ? fb : (v === true || v === "true"); }
  function normEmailList(list) {
    var out = [];
    var seen = {};
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var email = String(list[i] || "").trim().toLowerCase();
      if (!email || email.indexOf("@") === -1 || seen[email]) continue;
      seen[email] = true;
      out.push(email);
      if (out.length >= 20) break;
    }
    return out;
  }
  var veRaw = raw.visitorEvents && typeof raw.visitorEvents === "object" ? raw.visitorEvents : {};
  var aeRaw = raw.adminEvents && typeof raw.adminEvents === "object" ? raw.adminEvents : {};
  return {
    visitorEnabled: boolVal(raw.visitorEnabled, defaults.visitorEnabled),
    adminEnabled: boolVal(raw.adminEnabled, defaults.adminEnabled),
    visitorEvents: {
      pendingRegistration: boolVal(veRaw.pendingRegistration, true),
      approval: boolVal(veRaw.approval, true),
      scheduleChange: boolVal(veRaw.scheduleChange, true),
      cancellation: boolVal(veRaw.cancellation, true),
      rejection: boolVal(veRaw.rejection, true),
      reminder: boolVal(veRaw.reminder, true),
      thankYou: boolVal(veRaw.thankYou, true)
    },
    adminEvents: {
      newBooking: boolVal(aeRaw.newBooking, true),
      pendingSla: boolVal(aeRaw.pendingSla, true),
      dailyDigest: boolVal(aeRaw.dailyDigest, false)
    },
    adminRecipients: normEmailList(raw.adminRecipients)
  };
}

function normalizeCalendarEventSettings_(value, config) {
  var baseConfig = config || {};
  var defaults = {
    enabled: true,
    titleTemplate: "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)",
    descriptionTemplate: "RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}",
    location: String(baseConfig.location || ""),
    reminderMinutes: 0,
    calendarId: ""
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  var reminder = Number(raw.reminderMinutes);
  return {
    enabled: raw.enabled === undefined ? defaults.enabled : (raw.enabled === true || raw.enabled === "true"),
    titleTemplate: String(raw.titleTemplate == null ? defaults.titleTemplate : raw.titleTemplate).trim() || defaults.titleTemplate,
    descriptionTemplate: String(raw.descriptionTemplate == null ? defaults.descriptionTemplate : raw.descriptionTemplate).trim() || defaults.descriptionTemplate,
    location: String(raw.location == null ? defaults.location : raw.location).trim(),
    reminderMinutes: isFinite(reminder) ? Math.min(10080, Math.max(0, Math.floor(reminder))) : defaults.reminderMinutes,
    calendarId: String(raw.calendarId == null ? defaults.calendarId : raw.calendarId).trim()
  };
}

function normalizePublicContent_(value) {
  var defaults = {
    maintenanceBannerEnabled: false,
    maintenanceBannerMessage: "",
    heroTitle: "",
    heroSubtitle: "",
    guidelinesText: "",
    faqText: "",
    donationWishlistText: "",
    visitEtiquetteText: "",
    mapUrl: "",
    contactHoursText: "",
    successMessage: "",
    donationLinkUrl: "",
    bookingUrl: "",
    whatsappShareTemplate: "",
    successConfettiEnabled: true,
    successConfettiStyle: "fireworks"
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  function str(v, max) { return String(v == null ? "" : v).trim().slice(0, max); }
  var confettiStyle = String(raw.successConfettiStyle == null ? defaults.successConfettiStyle : raw.successConfettiStyle).trim();
  if (confettiStyle !== "fireworks" && confettiStyle !== "cannon" && confettiStyle !== "side") confettiStyle = defaults.successConfettiStyle;
  return {
    maintenanceBannerEnabled: raw.maintenanceBannerEnabled === true || raw.maintenanceBannerEnabled === "true",
    maintenanceBannerMessage: str(raw.maintenanceBannerMessage, 500),
    heroTitle: str(raw.heroTitle, 160),
    heroSubtitle: str(raw.heroSubtitle, 500),
    guidelinesText: str(raw.guidelinesText, 4000),
    faqText: str(raw.faqText, 4000),
    donationWishlistText: str(raw.donationWishlistText, 4000),
    visitEtiquetteText: str(raw.visitEtiquetteText, 4000),
    mapUrl: str(raw.mapUrl, 500),
    contactHoursText: str(raw.contactHoursText, 1000),
    successMessage: str(raw.successMessage, 2000),
    donationLinkUrl: str(raw.donationLinkUrl, 500),
    bookingUrl: str(raw.bookingUrl, 500),
    whatsappShareTemplate: str(raw.whatsappShareTemplate, 1000),
    successConfettiEnabled: raw.successConfettiEnabled === undefined ? defaults.successConfettiEnabled : (raw.successConfettiEnabled === true || raw.successConfettiEnabled === "true"),
    successConfettiStyle: confettiStyle
  };
}

function normalizeAutomationSettings_(value, config) {
  var baseConfig = config || {};
  var legacyThankYou = Math.max(0, Number(baseConfig.thankYouDelayHours || 4) || 0);
  var defaults = {
    autoCompleteGraceHours: legacyThankYou,
    reminderEnabled: (Number(baseConfig.reminderLeadHours || 24) || 0) > 0,
    thankYouEnabled: true,
    thankYouDisabledStatuses: ["declined", "cancelled", "no_show"]
  };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  var grace = Number(raw.autoCompleteGraceHours);
  var disabled = defaults.thankYouDisabledStatuses.slice();
  if (Array.isArray(raw.thankYouDisabledStatuses)) {
    var allowed = { pending:1, approved:1, declined:1, completed:1, cancelled:1, no_show:1 };
    var seen = {};
    disabled = [];
    for (var i = 0; i < raw.thankYouDisabledStatuses.length; i++) {
      var st = String(raw.thankYouDisabledStatuses[i] || "").trim();
      if (allowed[st] && !seen[st]) { seen[st] = true; disabled.push(st); }
    }
  }
  return {
    autoCompleteGraceHours: (raw.autoCompleteGraceHours === undefined || !isFinite(grace)) ? legacyThankYou : Math.min(720, Math.max(0, Math.round(grace * 4) / 4)),
    reminderEnabled: raw.reminderEnabled === undefined ? defaults.reminderEnabled : (raw.reminderEnabled === true || raw.reminderEnabled === "true"),
    thankYouEnabled: raw.thankYouEnabled === undefined ? defaults.thankYouEnabled : (raw.thankYouEnabled === true || raw.thankYouEnabled === "true"),
    thankYouDisabledStatuses: disabled
  };
}

function normalizeSecuritySettings_(value) {
  var defaults = { sessionTimeoutHours: 12, consentVersion: "v1", auditRetentionDays: 0 };
  if (!value || typeof value !== "object" || Array.isArray(value)) return JSON.parse(JSON.stringify(defaults));
  var raw = value || {};
  var timeout = Number(raw.sessionTimeoutHours);
  var retention = Number(raw.auditRetentionDays);
  return {
    sessionTimeoutHours: (raw.sessionTimeoutHours === undefined || !isFinite(timeout)) ? defaults.sessionTimeoutHours : Math.min(72, Math.max(1, Math.floor(timeout))),
    consentVersion: String(raw.consentVersion == null ? defaults.consentVersion : raw.consentVersion).trim().slice(0, 40) || defaults.consentVersion,
    auditRetentionDays: (raw.auditRetentionDays === undefined || !isFinite(retention)) ? defaults.auditRetentionDays : Math.min(3650, Math.max(0, Math.floor(retention)))
  };
}

function getAdminRecipientEmails_(config) {
  var ns = normalizeNotificationSettings_(config.notificationSettings, config);
  var out = [];
  var seen = {};
  var primary = String(config.contactEmail || "").trim().toLowerCase();
  if (primary && primary.indexOf("@") !== -1) { out.push(primary); seen[primary] = true; }
  var extras = ns.adminRecipients || [];
  for (var i = 0; i < extras.length; i++) {
    var e = String(extras[i] || "").trim().toLowerCase();
    if (e && e.indexOf("@") !== -1 && !seen[e]) { seen[e] = true; out.push(e); }
  }
  return out;
}

function isVisitorEventEnabled_(config, eventKey) {
  var ns = normalizeNotificationSettings_(config.notificationSettings, config);
  if (!ns.visitorEnabled) return false;
  return ns.visitorEvents && ns.visitorEvents[eventKey] !== false;
}

function isAdminEventEnabled_(config, eventKey) {
  var ns = normalizeNotificationSettings_(config.notificationSettings, config);
  if (!ns.adminEnabled) return false;
  return ns.adminEvents && ns.adminEvents[eventKey] !== false;
}

function shouldSendThankYou_(config, status) {
  var as = normalizeAutomationSettings_(config.automationSettings, config);
  if (!as.thankYouEnabled) return false;
  var disabled = as.thankYouDisabledStatuses || [];
  for (var i = 0; i < disabled.length; i++) {
    if (String(disabled[i]) === String(status)) return false;
  }
  return true;
}

function mergeConfig_(base, override) {
  var result = {};
  var key;
  base = base || {};
  override = override || {};

  for (key in base) {
    if (Object.prototype.hasOwnProperty.call(base, key)) result[key] = base[key];
  }
  for (key in override) {
    if (Object.prototype.hasOwnProperty.call(override, key)) result[key] = override[key];
  }

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "cancellation", "rejectionNotification", "visitReminder", "thankYouNote"];
  var baseTemplates = base.emailTemplates || {};
  var overrideTemplates = override.emailTemplates || {};
  result.emailTemplates = {};

  for (var i = 0; i < templateKeys.length; i++) {
    var templateKey = templateKeys[i];
    var mergedTemplate = {};
    var baseTemplate = baseTemplates[templateKey] || {};
    var overrideTemplate = overrideTemplates[templateKey] || {};
    for (key in baseTemplate) {
      if (Object.prototype.hasOwnProperty.call(baseTemplate, key)) mergedTemplate[key] = baseTemplate[key];
    }
    for (key in overrideTemplate) {
      if (Object.prototype.hasOwnProperty.call(overrideTemplate, key)) mergedTemplate[key] = overrideTemplate[key];
    }
    result.emailTemplates[templateKey] = mergedTemplate;
  }

  var rawOperatingDays = Array.isArray(override.operatingDays)
    ? override.operatingDays
    : (Array.isArray(base.operatingDays) ? base.operatingDays : []);
  result.operatingDays = normalizeOperatingDays_(rawOperatingDays);
  result.dateFormat = normalizeDateFormat_(override.dateFormat || base.dateFormat);
  result.timeFormat = normalizeTimeFormat_(override.timeFormat || base.timeFormat);
  result.timezone = normalizeTimezone_(override.timezone || base.timezone || result.timezone);
  result.bookingCodePrefix = normalizeBookingCodePrefix_(override.bookingCodePrefix || base.bookingCodePrefix);
  result.confirmationCodePrefix = normalizeConfirmationCodePrefix_(override.confirmationCodePrefix || base.confirmationCodePrefix);
  result.googleOAuthClientId = String(override.googleOAuthClientId != null ? override.googleOAuthClientId : (base.googleOAuthClientId || "")).trim();
  result.allowPendingScheduleEdit = override.allowPendingScheduleEdit === true || override.allowPendingScheduleEdit === "true";
  result.allowApprovedScheduleEdit = override.allowApprovedScheduleEdit === true || override.allowApprovedScheduleEdit === "true";
  result.completionMode = normalizeCompletionMode_(override.completionMode != null ? override.completionMode : base.completionMode);
  result.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(override.maxBookingAdvanceDays != null ? override.maxBookingAdvanceDays : base.maxBookingAdvanceDays);
  result.capacityThresholds = normalizeCapacityThresholds_(override.capacityThresholds != null ? override.capacityThresholds : base.capacityThresholds);
  var _tbe = override.timeSlotBlockersEnabled !== undefined ? override.timeSlotBlockersEnabled : base.timeSlotBlockersEnabled;
  result.timeSlotBlockersEnabled = _tbe !== false && _tbe !== 'false';
  var _bde = override.blockedDatesEnabled !== undefined ? override.blockedDatesEnabled : base.blockedDatesEnabled;
  result.blockedDatesEnabled = _bde !== false && _bde !== 'false';
  result.blockedDates = Array.isArray(override.blockedDates)
    ? override.blockedDates.slice()
    : (Array.isArray(base.blockedDates) ? base.blockedDates.slice() : []);
  var overrideHasByDay = override.operatingHoursByDay && typeof override.operatingHoursByDay === "object" && !Array.isArray(override.operatingHoursByDay);
  var baseHasByDay = base.operatingHoursByDay && typeof base.operatingHoursByDay === "object" && !Array.isArray(base.operatingHoursByDay);
  result.operatingHoursByDay = normalizeOperatingHoursByDay_(
    overrideHasByDay ? override.operatingHoursByDay : (baseHasByDay ? base.operatingHoursByDay : {})
  );
  var overrideHasRecurring = Array.isArray(override.recurringBlockedDates);
  var baseHasRecurring = Array.isArray(base.recurringBlockedDates);
  var _rbe = override.recurringBlockedDatesEnabled !== undefined ? override.recurringBlockedDatesEnabled : base.recurringBlockedDatesEnabled;
  result.recurringBlockedDatesEnabled = _rbe !== false && _rbe !== 'false';
  result.recurringBlockedDates = normalizeRecurringBlockedDates_(
    overrideHasRecurring ? override.recurringBlockedDates : (baseHasRecurring ? base.recurringBlockedDates : [])
  );
  var overrideHasSpecialEvents = Array.isArray(override.specialEventDays);
  var baseHasSpecialEvents = Array.isArray(base.specialEventDays);
  var _see = override.specialEventDaysEnabled !== undefined ? override.specialEventDaysEnabled : base.specialEventDaysEnabled;
  result.specialEventDaysEnabled = _see !== false && _see !== 'false';
  result.specialEventDays = normalizeSpecialEventDays_(
    overrideHasSpecialEvents ? override.specialEventDays : (baseHasSpecialEvents ? base.specialEventDays : [])
  );
  result.visitPurposes = Array.isArray(override.visitPurposes)
    ? normalizeVisitPurposes_(override.visitPurposes)
    : (Array.isArray(base.visitPurposes) ? normalizeVisitPurposes_(base.visitPurposes) : normalizeVisitPurposes_([]));
  var overrideHasFormPolicy = override.visitorFormPolicy && typeof override.visitorFormPolicy === "object" && !Array.isArray(override.visitorFormPolicy);
  var baseHasFormPolicy = base.visitorFormPolicy && typeof base.visitorFormPolicy === "object" && !Array.isArray(base.visitorFormPolicy);
  result.visitorFormPolicy = normalizeVisitorFormPolicy_(
    overrideHasFormPolicy ? override.visitorFormPolicy : (baseHasFormPolicy ? base.visitorFormPolicy : {})
  );
  var overrideHasWorkflow = override.approvalWorkflow && typeof override.approvalWorkflow === "object" && !Array.isArray(override.approvalWorkflow);
  var baseHasWorkflow = base.approvalWorkflow && typeof base.approvalWorkflow === "object" && !Array.isArray(base.approvalWorkflow);
  result.approvalWorkflow = normalizeApprovalWorkflow_(
    overrideHasWorkflow ? override.approvalWorkflow : (baseHasWorkflow ? base.approvalWorkflow : {})
  );
  var overrideHasNotif = override.notificationSettings && typeof override.notificationSettings === "object" && !Array.isArray(override.notificationSettings);
  var baseHasNotif = base.notificationSettings && typeof base.notificationSettings === "object" && !Array.isArray(base.notificationSettings);
  result.notificationSettings = normalizeNotificationSettings_(
    overrideHasNotif ? override.notificationSettings : (baseHasNotif ? base.notificationSettings : {}),
    result
  );
  // Keep legacy flags in sync for backward compatibility.
  if (result.notificationSettings) {
    result.emailNotificationVisitor = result.notificationSettings.visitorEnabled !== false;
    result.emailNotificationAdmin = result.notificationSettings.adminEnabled !== false;
  }
  var overrideHasCal = override.calendarSettings && typeof override.calendarSettings === "object" && !Array.isArray(override.calendarSettings);
  var baseHasCal = base.calendarSettings && typeof base.calendarSettings === "object" && !Array.isArray(base.calendarSettings);
  result.calendarSettings = normalizeCalendarEventSettings_(
    overrideHasCal ? override.calendarSettings : (baseHasCal ? base.calendarSettings : {}),
    result
  );
  var overrideHasPublic = override.publicContent && typeof override.publicContent === "object" && !Array.isArray(override.publicContent);
  var baseHasPublic = base.publicContent && typeof base.publicContent === "object" && !Array.isArray(base.publicContent);
  result.publicContent = normalizePublicContent_(
    overrideHasPublic ? override.publicContent : (baseHasPublic ? base.publicContent : {})
  );
  var overrideHasAuto = override.automationSettings && typeof override.automationSettings === "object" && !Array.isArray(override.automationSettings);
  var baseHasAuto = base.automationSettings && typeof base.automationSettings === "object" && !Array.isArray(base.automationSettings);
  result.automationSettings = normalizeAutomationSettings_(
    overrideHasAuto ? override.automationSettings : (baseHasAuto ? base.automationSettings : {}),
    result
  );
  // Keep legacy reminder toggle in sync where possible (lead hours semantics preserved separately).
  if (result.automationSettings && result.automationSettings.reminderEnabled === false) {
    // preserve numeric lead hours value for UI/history; reminderEnabled gate handled by automation logic
  }
  var overrideHasSec = override.securitySettings && typeof override.securitySettings === "object" && !Array.isArray(override.securitySettings);
  var baseHasSec = base.securitySettings && typeof base.securitySettings === "object" && !Array.isArray(base.securitySettings);
  var prevSec = normalizeSecuritySettings_(baseHasSec ? base.securitySettings : {});
  var secRaw = prevSec;
  if (overrideHasSec) {
    // Public payloads expose only consentVersion; preserve admin-only fields when omitted.
    secRaw = {
      sessionTimeoutHours: Object.prototype.hasOwnProperty.call(override.securitySettings, 'sessionTimeoutHours') ? override.securitySettings.sessionTimeoutHours : prevSec.sessionTimeoutHours,
      consentVersion: Object.prototype.hasOwnProperty.call(override.securitySettings, 'consentVersion') ? override.securitySettings.consentVersion : prevSec.consentVersion,
      auditRetentionDays: Object.prototype.hasOwnProperty.call(override.securitySettings, 'auditRetentionDays') ? override.securitySettings.auditRetentionDays : prevSec.auditRetentionDays
    };
  }
  result.securitySettings = normalizeSecuritySettings_(secRaw);
  if (Array.isArray(override.timeSlotBlockers)) {
    result.timeSlotBlockers = normalizeTimeSlotBlockers_(override.timeSlotBlockers);
  } else {
    // Derive from merged legacy break fields. This preserves old configs with
    // custom break times and also restores defaults when storage omitted the
    // blockers array because it equaled defaults (legacy fields stay in sync).
    result.timeSlotBlockers = normalizeTimeSlotBlockers_(undefined, result.breakStartTime, result.breakEndTime);
  }
  var primaryBlocker = result.timeSlotBlockers[0];
  if (primaryBlocker) {
    result.breakStartTime = primaryBlocker.startTime;
    result.breakEndTime = primaryBlocker.endTime;
  }
  var overrideHasDateSpecificBlockers = Array.isArray(override.dateSpecificTimeSlotBlockers);
  var baseHasDateSpecificBlockers = Array.isArray(base.dateSpecificTimeSlotBlockers);
  result.dateSpecificTimeSlotBlockers = normalizeDateSpecificTimeSlotBlockers_(
    overrideHasDateSpecificBlockers
      ? override.dateSpecificTimeSlotBlockers
      : (baseHasDateSpecificBlockers ? base.dateSpecificTimeSlotBlockers : result.dateSpecificTimeSlotBlockers)
  );

  result.operationPolicies = normalizeOperationPolicies_(override.operationPolicies || base.operationPolicies);

  return result;
}

/* ============================== BOOKINGS =============================== */

/**
 * Normalizes visitor free-text before it is stored, emailed, or rendered in a
 * Calendar event. Control characters and angle brackets are stripped so
 * visitor input cannot inject HTML into notification emails.
 */
function sanitizeVisitorText_(value, maxLength) {
  var text = String(value == null ? "" : value)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .trim();
  if (maxLength && text.length > maxLength) text = text.substring(0, maxLength);
  return text;
}

/** Generates a high-entropy, human-readable public confirmation code. */
function generatePublicConfirmationCode_(config) {
  var prefix = normalizeConfirmationCodePrefix_(config.confirmationCodePrefix);
  var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var uuid = String(Utilities.getUuid()).replace(/-/g, "");
  var code = "";
  for (var i = 0; i < 8; i++) {
    var byte = parseInt(uuid.substr(i * 2, 2), 16);
    code += alphabet.charAt(byte % alphabet.length);
  }
  return prefix + "-" + code;
}

function getAllBookings_() {
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < data.length; i++) {
    if (data[i][0]) list.push(rowToBooking_(data[i]));
  }
  return list;
}

function getPublicBookings_() {
  // No booking ids are exposed: the self-service portal authenticates with
  // booking id + confirmation code, so the public feed must not enumerate ids.
  return getAllBookings_().map(function (b) {
    return {
      visitDate: b.visitDate,
      timeSlotStart: b.timeSlotStart,
      timeSlotEnd: b.timeSlotEnd,
      visitorCount: b.visitorCount,
      status: b.status
    };
  });
}

function findBookingById_(id) {
  if (!id) return null;
  var bookings = getAllBookings_();
  for (var i = 0; i < bookings.length; i++) {
    if (bookings[i].id === id) return bookings[i];
  }
  return null;
}

function mergeBookingState_(submitted, existing) {
  var merged = {};
  var key;
  for (key in submitted) {
    if (Object.prototype.hasOwnProperty.call(submitted, key)) merged[key] = submitted[key];
  }
  merged.status = existing.status;
  merged.confirmationCode = existing.confirmationCode;
  merged.createdAt = existing.createdAt;
  merged.reminderSent = existing.reminderSent;
  merged.thankYouSent = existing.thankYouSent;
  // Preserve server-owned calendar sync metadata on idempotent retries.
  if (existing.calendarEventId) merged.calendarEventId = existing.calendarEventId;
  else delete merged.calendarEventId;
  if (existing.calendarSyncedAt) merged.calendarSyncedAt = existing.calendarSyncedAt;
  else delete merged.calendarSyncedAt;
  if (existing.calendarId) merged.calendarId = existing.calendarId;
  else delete merged.calendarId;
  return merged;
}

function buildValidatedBooking_(input, options) {
  options = options || {};
  var actor = options.actor === "admin" ? "admin" : "public";
  var config = options.config || getSystemConfig_();
  var allBookings = options.bookingsList || getAllBookings_();
  var policies = normalizeOperationPolicies_(config.operationPolicies);
  var formPolicy = typeof normalizeVisitorFormPolicy_ === "function"
    ? normalizeVisitorFormPolicy_(config.visitorFormPolicy)
    : { organization: "optional", donationNotes: "optional", preventDuplicateSubmissions: true, duplicateSubmissionScope: "email_date" };

  var b = input || {};
  var name = sanitizeVisitorText_(b.visitorName, 0);
  var email = String(b.email || "").trim().toLowerCase();
  if (email.length > 254) email = email.substring(0, 254);
  var whatsapp = String(b.whatsapp || "").trim();
  if (whatsapp.length > 32) whatsapp = whatsapp.substring(0, 32);
  var phoneDigits = whatsapp.replace(/\D/g, "");
  var visitDate = String(b.visitDate || "").trim();
  var timeSlotStart = String(b.timeSlotStart || "").trim();
  var timeSlotEnd = String(b.timeSlotEnd || "").trim();
  var visitorCount = Math.floor(Number(b.visitorCount) || 1);
  var purpose = String(b.purpose || "silaturahmi").trim();
  var donationNotes = sanitizeVisitorText_(b.donationNotes, 1000);
  var organization = sanitizeVisitorText_(b.organization, 0);

  if (actor === "public") {
    var bot = b.botCheck && typeof b.botCheck === "object" ? b.botCheck : null;
    if (bot) {
      if (String(bot.website || "").trim()) {
        return { ok: false, error: "Validasi anti-bot gagal. Muat ulang halaman lalu coba lagi." };
      }
      var elapsed = Number(bot.elapsedMs);
      if (isFinite(elapsed) && elapsed >= 0 && elapsed < 2500) {
        return { ok: false, error: "Formulir dikirim terlalu cepat. Silakan periksa kembali data Anda lalu coba lagi." };
      }
    }
  }

  if (name.length < 3 || name.length > 120) {
    return { ok: false, error: "Nama lengkap wajib diisi (3-120 karakter)." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Alamat email tidak valid." };
  }
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return { ok: false, error: "Nomor WhatsApp tidak valid (9-15 digit)." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate)) {
    return { ok: false, error: "Tanggal kunjungan tidak valid." };
  }
  var visitParts = visitDate.split("-");
  var parsedVisitDate = new Date(Number(visitParts[0]), Number(visitParts[1]) - 1, Number(visitParts[2]));
  if (
    isNaN(parsedVisitDate.getTime()) ||
    parsedVisitDate.getFullYear() !== Number(visitParts[0]) ||
    parsedVisitDate.getMonth() !== Number(visitParts[1]) - 1 ||
    parsedVisitDate.getDate() !== Number(visitParts[2])
  ) {
    return { ok: false, error: "Tanggal kunjungan tidak valid." };
  }
  var maxAdvanceDays = normalizeMaxBookingAdvanceDays_(config.maxBookingAdvanceDays);
  var todayJakarta = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  var todayJakartaParts = todayJakarta.split("-");
  var todayJakartaDate = new Date(Number(todayJakartaParts[0]), Number(todayJakartaParts[1]) - 1, Number(todayJakartaParts[2]));
  var diffDays = Math.round((parsedVisitDate.getTime() - todayJakartaDate.getTime()) / 86400000);
  if (actor === "public" && diffDays > maxAdvanceDays) {
    return { ok: false, error: "Tanggal kunjungan hanya dapat dipilih hingga " + maxAdvanceDays + " hari ke depan." };
  }
  if (!/^\d{2}:\d{2}$/.test(timeSlotStart) || !/^\d{2}:\d{2}$/.test(timeSlotEnd)) {
    return { ok: false, error: "Slot waktu kunjungan tidak valid." };
  }
  if (organization.length > 150) {
    return { ok: false, error: "Nama organisasi terlalu panjang (maksimal 150 karakter)." };
  }
  if (donationNotes.length > 1000) {
    donationNotes = donationNotes.substring(0, 1000);
  }

  if (actor === "public" && formPolicy.organization === "hidden") organization = "";
  if (actor === "public" && formPolicy.donationNotes === "hidden") donationNotes = "";

  var purposeOptions = normalizeVisitPurposes_(config.visitPurposes);
  var validPurposes = [];
  var selectedPurpose = null;
  for (var pi = 0; pi < purposeOptions.length; pi++) validPurposes.push(purposeOptions[pi].id);
  if (validPurposes.indexOf(purpose) === -1) {
    purpose = validPurposes.indexOf("other") !== -1 ? "other" : (validPurposes[0] || "other");
  }
  for (var pj = 0; pj < purposeOptions.length; pj++) {
    if (purposeOptions[pj].id === purpose) { selectedPurpose = purposeOptions[pj]; break; }
  }

  if (actor === "public" && formPolicy.organization === "required" && !organization) {
    return { ok: false, error: "Nama organisasi/komunitas wajib diisi." };
  }
  if (actor === "public" && formPolicy.donationNotes === "required" && !donationNotes) {
    return { ok: false, error: "Catatan/donasi wajib diisi." };
  }
  if (selectedPurpose && selectedPurpose.requiresOrganization && !organization) {
    return { ok: false, error: "Nama organisasi/komunitas wajib diisi untuk tujuan kunjungan ini." };
  }
  if (selectedPurpose && selectedPurpose.requiresDonationNotes && !donationNotes) {
    return { ok: false, error: "Catatan/donasi wajib diisi untuk tujuan kunjungan ini." };
  }

  var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
  var specialEventDay = specialEventDaysEnabled ? findSpecialEventDay_(visitDate, config.specialEventDays) : null;
  if (specialEventDay && specialEventDay.isPublished !== false) {
    var eventCoverage = specialEventDay.coverage === "time_window" ? "time_window" : "full_day";
    var eventPurposeId = String(specialEventDay.purposeId || "");
    var isEventPurpose = purpose === eventPurposeId;
    var slotStartMin = timeToMinutes_(timeSlotStart);
    var slotEndMin = timeToMinutes_(timeSlotEnd);
    var evStartMin = timeToMinutes_(specialEventDay.startTime);
    var evEndMin = timeToMinutes_(specialEventDay.endTime);
    var hasEventWindow = !isNaN(evStartMin) && !isNaN(evEndMin) && evStartMin < evEndMin;

    if (eventCoverage === "full_day") {
      if (!isEventPurpose) {
        return { ok: false, error: "Tanggal ini khusus acara \"" + String(specialEventDay.title || "Acara Khusus") + "\". Pilih tujuan kunjungan acara tersebut." };
      }
    } else if (hasEventWindow && !isNaN(slotStartMin) && !isNaN(slotEndMin)) {
      var overlapsEventWindow = slotStartMin < evEndMin && slotEndMin > evStartMin;
      var insideEventWindow = slotStartMin >= evStartMin && slotEndMin <= evEndMin;
      if (isEventPurpose && !insideEventWindow) {
        return { ok: false, error: "Tujuan acara \"" + String(specialEventDay.title || "Acara Khusus") + "\" hanya dapat dipesan pada periode " + String(specialEventDay.startTime) + "-" + String(specialEventDay.endTime) + "." };
      }
      if (!isEventPurpose && overlapsEventWindow) {
        return { ok: false, error: "Periode " + String(specialEventDay.startTime) + "-" + String(specialEventDay.endTime) + " dikhususkan untuk acara \"" + String(specialEventDay.title || "Acara Khusus") + "\". Pilih slot di luar periode acara atau gunakan tujuan acara." };
      }
    }
  }

  var requestedId = String(b.id || "").trim();
  if (actor === "public" && formPolicy.preventDuplicateSubmissions) {
    var dupScope = String(formPolicy.duplicateSubmissionScope || "email_date");
    for (var di = 0; di < allBookings.length; di++) {
      var db = allBookings[di];
      if (!db) continue;
      if (requestedId && db.id === requestedId) continue; // allow idempotent same-request retry
      if (db.status !== "approved" && db.status !== "pending") continue;
      if (String(db.visitDate || "") !== visitDate) continue;
      var isDup = false;
      if (dupScope === "email_slot") {
        isDup = String(db.email || "").trim().toLowerCase() === email && String(db.timeSlotStart || "") === timeSlotStart;
      } else if (dupScope === "whatsapp_date") {
        var dbPhone = String(db.whatsapp || "").replace(/\D/g, "");
        isDup = dbPhone && dbPhone === phoneDigits;
      } else {
        isDup = String(db.email || "").trim().toLowerCase() === email;
      }
      if (isDup) {
        var dupMsg = "Anda sudah memiliki reservasi aktif pada tanggal tersebut. Hubungi pengurus jika perlu perubahan.";
        if (dupScope === "email_slot") dupMsg = "Anda sudah memiliki reservasi aktif untuk email dan slot waktu ini.";
        if (dupScope === "whatsapp_date") dupMsg = "Nomor WhatsApp ini sudah memiliki reservasi aktif pada tanggal tersebut.";
        return { ok: false, error: dupMsg };
      }
    }
  }

  var globalMaxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  var maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  var allowSlotOverMax = actor === "admin" && policies.slotCapacityOverride.allowAdmin;
  var purposeMin = (selectedPurpose && Number(selectedPurpose.minVisitors) > 0) ? Math.floor(Number(selectedPurpose.minVisitors)) : 1;
  if (purposeMin < 1) purposeMin = 1;
  var purposeMax = (selectedPurpose && Number(selectedPurpose.maxVisitors) > 0) ? Math.floor(Number(selectedPurpose.maxVisitors)) : globalMaxPerSlot;
  if (purposeMax < purposeMin) purposeMax = purposeMin;
  var effectiveMaxPerSlot = Math.min(globalMaxPerSlot, purposeMax);
  if (effectiveMaxPerSlot < purposeMin) effectiveMaxPerSlot = purposeMin;

  if (visitorCount < 1) {
    return { ok: false, error: "Jumlah pengunjung minimal 1 orang." };
  }
  if (visitorCount < purposeMin) {
    return { ok: false, error: "Jumlah pengunjung untuk tujuan ini minimal " + purposeMin + " orang." };
  }
  if (!allowSlotOverMax && visitorCount > effectiveMaxPerSlot) {
    var purposeMaxMsg = (effectiveMaxPerSlot === purposeMin)
      ? ("Jumlah pengunjung untuk tujuan ini harus " + effectiveMaxPerSlot + " orang.")
      : ("Jumlah pengunjung untuk tujuan ini harus antara " + purposeMin + " dan " + effectiveMaxPerSlot + " orang.");
    return { ok: false, error: purposeMaxMsg };
  }

  var slots = generateSlotsForDate_(visitDate, config, allBookings, { actor: actor, purpose: purpose });
  var selectedSlot = null;
  for (var i = 0; i < slots.length; i++) {
    if (slots[i].start === timeSlotStart) {
      selectedSlot = slots[i];
      break;
    }
  }
  if (!selectedSlot) {
    return { ok: false, error: "Slot waktu yang dipilih tidak tersedia pada tanggal tersebut." };
  }
  if (!selectedSlot.isAvailable) {
    return { ok: false, error: selectedSlot.reason || "Slot waktu yang dipilih tidak tersedia." };
  }

  var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
  var slotUsed = Number(selectedSlot.currentBookedVisitors) || 0;
  var slotCapAllowed =
    slotUsed + visitorCount <= globalMaxPerSlot ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
    (actor === "admin" && policies.slotCapacityOverride.allowAdmin);
  if (!slotCapAllowed) {
    var remainingSlot = Math.max(0, globalMaxPerSlot - slotUsed);
    return { ok: false, error: "Sisa kapasitas slot ini hanya " + remainingSlot + " orang." };
  }

  var activeVisitorsThatDay = 0;
  for (var j = 0; j < allBookings.length; j++) {
    var candidate = allBookings[j];
    if (
      candidate.visitDate === visitDate &&
      (candidate.status === "approved" || candidate.status === "pending")
    ) {
      activeVisitorsThatDay += Number(candidate.visitorCount) || 0;
    }
  }
  var dayCapAllowed =
    activeVisitorsThatDay + visitorCount <= maxPerDay ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceDailyCapacity === false) ||
    (actor === "admin" && policies.dailyCapacityOverride.allowAdmin);
  if (!dayCapAllowed) {
    var remainingDayCapacity = Math.max(0, maxPerDay - activeVisitorsThatDay);
    return {
      ok: false,
      error: "Kapasitas harian tersisa hanya " + remainingDayCapacity + " orang."
    };
  }

  var prefix = normalizeBookingCodePrefix_(config.bookingCodePrefix);
  var prefixPattern = new RegExp("^" + prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "-[A-Za-z0-9-]{4,48}$");
  var legacyPattern = /^RANS-[A-Za-z0-9-]{4,48}$/;
  var bookingId = (prefixPattern.test(requestedId) || legacyPattern.test(requestedId))
    ? requestedId
    : generateBookingId_(config);

  var initialStatus = "pending";
  if (typeof resolveInitialBookingStatus_ === "function") {
    initialStatus = resolveInitialBookingStatus_(config, { purpose: purpose, visitorCount: visitorCount, visitDate: visitDate });
  } else {
    initialStatus = config.approvalMode === "auto_confirm" ? "approved" : "pending";
  }

  var secSettings = typeof normalizeSecuritySettings_ === "function" ? normalizeSecuritySettings_(config.securitySettings) : { consentVersion: "v1", sessionTimeoutHours: 12 };
  var consentVersion = String(b.consentVersion || secSettings.consentVersion || "v1").trim().slice(0, 40) || "v1";

  return {
    ok: true,
    booking: {
      id: bookingId,
      createdAt: new Date().toISOString(),
      visitorName: name,
      email: email,
      whatsapp: whatsapp,
      organization: organization,
      visitDate: visitDate,
      timeSlotStart: selectedSlot.start,
      timeSlotEnd: selectedSlot.end,
      visitorCount: visitorCount,
      purpose: purpose,
      donationNotes: donationNotes,
      status: initialStatus,
      adminNotes: "",
      reminderSent: false,
      thankYouSent: false,
      confirmationCode: generatePublicConfirmationCode_(config),
      consentVersion: consentVersion
    }
  };
}

function generateBookingId_(config) {
  var cfg = config || getSystemConfig_();
  var codePrefix = normalizeBookingCodePrefix_(cfg.bookingCodePrefix);
  var prefix = codePrefix + "-" + Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyyMM") + "-";
  var existing = getAllBookings_();
  var used = {};
  for (var i = 0; i < existing.length; i++) used[existing[i].id] = true;
  for (var attempt = 0; attempt < 30; attempt++) {
    var candidate = prefix + String(Math.floor(100 + Math.random() * 900));
    if (!used[candidate]) return candidate;
  }
  return prefix + String(Date.now()).slice(-6);
}

function bookingToRow_(b) {
  return [
    b.id,
    new Date().toISOString(),
    b.visitorName,
    b.email,
    b.whatsapp,
    b.organization || "",
    b.visitDate,
    b.timeSlotStart,
    b.timeSlotEnd,
    b.visitorCount,
    b.purpose,
    b.donationNotes || "",
    b.status,
    b.adminNotes || "",
    b.confirmationCode,
    Boolean(b.reminderSent),
    Boolean(b.thankYouSent),
    b.consentVersion ? String(b.consentVersion) : "",
    b.calendarEventId ? String(b.calendarEventId) : "",
    b.calendarSyncedAt ? String(b.calendarSyncedAt) : "",
    b.calendarId ? String(b.calendarId) : "",
    b.actualVisitorCount === null || b.actualVisitorCount === undefined || b.actualVisitorCount === ""
      ? ""
      : Math.max(0, Math.floor(Number(b.actualVisitorCount) || 0)),
    b.attendanceStatus ? String(b.attendanceStatus) : "",
    b.attendedAt ? String(b.attendedAt) : "",
    b.attendanceNotes ? String(b.attendanceNotes) : ""
  ];
}

function rowToBooking_(row) {
  var booking = {
    id: String(row[0] || ""),
    createdAt: toIsoString_(row[1]),
    visitorName: String(row[2] || ""),
    email: String(row[3] || ""),
    whatsapp: String(row[4] || ""),
    organization: String(row[5] || ""),
    visitDate: formatDateString(row[6]),
    timeSlotStart: formatTimeString(row[7]),
    timeSlotEnd: formatTimeString(row[8]),
    visitorCount: Number(row[9]) || 1,
    purpose: normalizePurpose_(row[10]),
    donationNotes: String(row[11] || ""),
    status: normalizeStatus_(row[12]),
    adminNotes: String(row[13] || ""),
    confirmationCode: String(row[14] || ""),
    reminderSent: isTruthy_(row[15]),
    thankYouSent: isTruthy_(row[16])
  };
  var consentVersion = row.length > 17 ? String(row[17] || "").trim() : "";
  if (consentVersion) booking.consentVersion = consentVersion;
  var calendarEventId = row.length > 18 ? String(row[18] || "").trim() : "";
  if (calendarEventId) booking.calendarEventId = calendarEventId;
  var calendarSyncedAt = row.length > 19 ? String(row[19] || "").trim() : "";
  if (calendarSyncedAt) booking.calendarSyncedAt = calendarSyncedAt;
  var calendarId = row.length > 20 ? String(row[20] || "").trim() : "";
  if (calendarId) booking.calendarId = calendarId;
  var actualVisitorCountRaw = row.length > 21 ? row[21] : "";
  if (actualVisitorCountRaw !== "" && actualVisitorCountRaw !== null && actualVisitorCountRaw !== undefined) {
    var actualVisitorCount = Math.max(0, Math.floor(Number(actualVisitorCountRaw)));
    if (isFinite(actualVisitorCount)) booking.actualVisitorCount = actualVisitorCount;
  }
  var attendanceStatus = row.length > 22 ? String(row[22] || "").trim() : "";
  if (attendanceStatus === "checked_in" || attendanceStatus === "completed" || attendanceStatus === "no_show" || attendanceStatus === "unknown") {
    booking.attendanceStatus = attendanceStatus;
  }
  var attendedAt = row.length > 23 ? String(row[23] || "").trim() : "";
  if (attendedAt) booking.attendedAt = attendedAt;
  var attendanceNotes = row.length > 24 ? String(row[24] || "").trim() : "";
  if (attendanceNotes) booking.attendanceNotes = attendanceNotes;
  return booking;
}

function persistBookingCalendarFields_(bookingId, fields) {
  var id = String(bookingId || "").trim();
  if (!id) return null;
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) !== id) continue;
    var rowIndex = i + 1;
    var eventId = fields && fields.calendarEventId ? String(fields.calendarEventId).trim() : "";
    var syncedAt = fields && fields.calendarSyncedAt ? String(fields.calendarSyncedAt).trim() : "";
    var calendarId = fields && fields.calendarId ? String(fields.calendarId).trim() : "";
    sheet.getRange(rowIndex, 19).setValue(eventId);
    sheet.getRange(rowIndex, 20).setValue(syncedAt);
    sheet.getRange(rowIndex, 21).setValue(calendarId);
    var booking = rowToBooking_(data[i]);
    if (eventId) booking.calendarEventId = eventId;
    else delete booking.calendarEventId;
    if (syncedAt) booking.calendarSyncedAt = syncedAt;
    else delete booking.calendarSyncedAt;
    if (calendarId) booking.calendarId = calendarId;
    else delete booking.calendarId;
    return booking;
  }
  return null;
}

function normalizePurpose_(value) {
  var purpose = String(value || "").trim();
  return purpose || "silaturahmi";
}

function normalizeStatus_(value) {
  var status = String(value || "pending").trim();
  return VALID_STATUSES.indexOf(status) === -1 ? "pending" : status;
}

/* ========================= AVAILABILITY RULES ========================== */

function generateSlotsForDate_(dateStr, config, bookings, options) {
  var slots = [];
  options = options || {};
  var actor = options.actor === "admin" ? "admin" : "public";
  var purpose = options.purpose;
  var policies = normalizeOperationPolicies_(config.operationPolicies);
  var blockedPolicy = policies.blockedSlotOverride;
  var timeSlotBlockersEnabled = config.timeSlotBlockersEnabled !== false && config.timeSlotBlockersEnabled !== 'false';
  var blockedDatesEnabled = config.blockedDatesEnabled !== false && config.blockedDatesEnabled !== 'false';
  var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
  var eventDay = specialEventDaysEnabled ? findSpecialEventDay_(dateStr, config.specialEventDays) : null;
  var publishedEvent = eventDay && eventDay.isPublished !== false ? eventDay : null;
  var coverage = publishedEvent && publishedEvent.coverage === "time_window" ? "time_window" : "full_day";
  var purposeValue = String(purpose == null ? "" : purpose).trim();
  var isEventPurpose = !!publishedEvent && purposeValue !== "" && purposeValue === String(publishedEvent.purposeId || "");
  var fullDayEventApplies = !!publishedEvent && coverage === "full_day" && (purpose === undefined ? true : isEventPurpose);
  var timeWindowEventPurposeMode = !!publishedEvent && coverage === "time_window" && isEventPurpose;
  var usesEventOverrides = fullDayEventApplies || timeWindowEventPurposeMode;

  var partsForDow = String(dateStr || "").split("-");
  var dowForHours = -1;
  if (partsForDow.length === 3) {
    var dForHours = new Date(Number(partsForDow[0]), Number(partsForDow[1]) - 1, Number(partsForDow[2]));
    if (!isNaN(dForHours.getTime())) dowForHours = dForHours.getDay();
  }
  var effectiveHours = dowForHours >= 0
    ? getEffectiveOperatingHoursForDay_(dowForHours, config)
    : { start: config.operatingHoursStart || "09:00", end: config.operatingHoursEnd || "16:30" };
  var eventWindow = (publishedEvent && publishedEvent.startTime && publishedEvent.endTime)
    ? { start: publishedEvent.startTime, end: publishedEvent.endTime }
    : null;
  if ((fullDayEventApplies || timeWindowEventPurposeMode) && eventWindow) {
    effectiveHours = { start: eventWindow.start, end: eventWindow.end };
  }
  var startMinutes = timeToMinutes_(effectiveHours.start || config.operatingHoursStart || "09:00");
  var endMinutes = timeToMinutes_(effectiveHours.end || config.operatingHoursEnd || "16:30");
  var eventWindowMinutes = eventWindow ? { start: timeToMinutes_(eventWindow.start), end: timeToMinutes_(eventWindow.end) } : null;
  var blockers = [];
  if (!fullDayEventApplies && !timeWindowEventPurposeMode) {
    if (timeSlotBlockersEnabled) {
      blockers = normalizeTimeSlotBlockers_(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime);
    }
    if (blockedDatesEnabled) {
      var dateSpecific = normalizeDateSpecificTimeSlotBlockers_(config.dateSpecificTimeSlotBlockers);
      for (var ds = 0; ds < dateSpecific.length; ds++) {
        if (String(dateSpecific[ds].date || '') === String(dateStr || '')) {
          blockers.push({ id: dateSpecific[ds].id, label: dateSpecific[ds].reason || 'Waktu Tidak Tersedia', startTime: dateSpecific[ds].startTime, endTime: dateSpecific[ds].endTime });
        }
      }
    }
  }
  var interval = Number((usesEventOverrides && publishedEvent && publishedEvent.slotIntervalMinutes) ? publishedEvent.slotIntervalMinutes : config.slotIntervalMinutes) || 60;
  if (interval < 5) interval = 5;
  if (isNaN(startMinutes) || isNaN(endMinutes) || interval <= 0 || startMinutes >= endMinutes) {
    return slots;
  }

  var globalState = getGlobalAvailability_(dateStr, config, purpose);
  var activeForDate = [];
  for (var i = 0; i < bookings.length; i++) {
    var booking = bookings[i];
    if (booking.visitDate === dateStr && (booking.status === "approved" || booking.status === "pending")) {
      activeForDate.push(booking);
    }
  }

  var maxPerSlot = Number((usesEventOverrides && publishedEvent && publishedEvent.maxVisitorsPerSlot) ? publishedEvent.maxVisitorsPerSlot : config.maxVisitorsPerSlot) || 10;
  var maxPerDay = Number((usesEventOverrides && publishedEvent && publishedEvent.maxVisitorsTotal) ? publishedEvent.maxVisitorsTotal : config.maxVisitorsPerDay) || 25;
  if (maxPerSlot < 1) maxPerSlot = 1;
  if (maxPerDay < 1) maxPerDay = 1;
  var totalVisitors = 0;
  for (var j = 0; j < activeForDate.length; j++) {
    totalVisitors += Number(activeForDate[j].visitorCount) || 0;
  }
  var isDayFull = totalVisitors >= maxPerDay;

  var leadHours = Math.max(0, Number(config.leadTimeHours) || 0);
  var now = new Date();

  var current = startMinutes;
  while (current + interval <= endMinutes) {
    var slotStart = current;
    var slotEnd = current + interval;
    var startStr = minutesToTime_(slotStart);
    var endStr = minutesToTime_(slotEnd);
    var overlappingBlocker = null;
    for (var bi = 0; bi < blockers.length; bi++) {
      var bStart = timeToMinutes_(blockers[bi].startTime);
      var bEnd = timeToMinutes_(blockers[bi].endTime);
      if (isNaN(bStart) || isNaN(bEnd) || bStart >= bEnd) continue;
      if (slotStart < bEnd && slotEnd > bStart) {
        overlappingBlocker = blockers[bi];
        break;
      }
    }
    var overlapsTimeWindowEvent =
      !!publishedEvent &&
      coverage === "time_window" &&
      !isEventPurpose &&
      !!eventWindowMinutes &&
      !isNaN(eventWindowMinutes.start) &&
      !isNaN(eventWindowMinutes.end) &&
      slotStart < eventWindowMinutes.end &&
      slotEnd > eventWindowMinutes.start;
    var bookedVisitors = 0;

    for (var k = 0; k < activeForDate.length; k++) {
      if (formatTimeString(activeForDate[k].timeSlotStart) === startStr) {
        bookedVisitors += Number(activeForDate[k].visitorCount) || 0;
      }
    }

    var remaining = Math.max(0, maxPerSlot - bookedVisitors);
    var slotStartDate = new Date(dateStr + "T" + startStr + ":00+07:00");
    var tooSoon = !isNaN(slotStartDate.getTime()) &&
      slotStartDate.getTime() - now.getTime() < leadHours * 60 * 60 * 1000;

    var isAvailable = true;
    var reason = "";
    var warnings = [];
    var overridesApplied = {};

    if (!globalState.available) {
      isAvailable = false;
      reason = globalState.reason;
    } else if (overlapsTimeWindowEvent) {
      isAvailable = false;
      reason = "Khusus acara: " + (publishedEvent ? publishedEvent.title : "Acara khusus");
    } else {
      var blockedByBlocker = !!overlappingBlocker;
      var canUseBlockedSlotOverride =
        blockedByBlocker &&
        blockedPolicy.enabled &&
        ((actor === "public" && (blockedPolicy.allow === "public" || blockedPolicy.allow === "both")) ||
          (actor === "admin" && (blockedPolicy.allow === "admin" || blockedPolicy.allow === "both")));

      if (blockedByBlocker && !canUseBlockedSlotOverride) {
        isAvailable = false;
        reason = (overlappingBlocker && overlappingBlocker.label) || "Waktu Tidak Tersedia";
      } else {
        if (blockedByBlocker && canUseBlockedSlotOverride) {
          overridesApplied.blockedSlot = true;
          warnings.push("Masuk waktu blokir: " + ((overlappingBlocker && overlappingBlocker.label) || "Waktu blokir"));
        }

        if (tooSoon) {
          var canOverrideLead = actor === "admin" && policies.leadTimeOverride.allowAdmin;
          if (canOverrideLead) {
            overridesApplied.leadTime = true;
            warnings.push("Melewati batas minimal waktu pemesanan");
          } else {
            isAvailable = false;
            reason = leadHours > 0 ? "Minimal " + leadHours + " jam sebelumnya" : "Waktu sudah lewat";
          }
        }

        if (isAvailable && isDayFull) {
          var ignoredByBlockedSlotDay = overridesApplied.blockedSlot === true && blockedPolicy.enforceDailyCapacity === false;
          var canOverrideDay = actor === "admin" && policies.dailyCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlotDay || canOverrideDay) {
            overridesApplied.dailyCapacity = true;
            warnings.push("Melewati kuota harian");
          } else {
            isAvailable = false;
            reason = "Kapasitas Harian Terpenuhi";
          }
        }

        if (isAvailable && remaining <= 0) {
          var ignoredByBlockedSlotSlot = overridesApplied.blockedSlot === true && blockedPolicy.enforceSlotCapacity === false;
          var canOverrideSlot = actor === "admin" && policies.slotCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlotSlot || canOverrideSlot) {
            overridesApplied.slotCapacity = true;
            warnings.push("Melewati kuota per slot");
          } else {
            isAvailable = false;
            reason = "Slot Penuh";
          }
        }
      }
    }

    var warningText = "";
    if (warnings.length > 0) {
      var uniq = [];
      for (var wi = 0; wi < warnings.length; wi++) {
        if (uniq.indexOf(warnings[wi]) === -1) uniq.push(warnings[wi]);
      }
      warningText = uniq.join(" • ");
    }

    var slotObj = {
      start: startStr,
      end: endStr,
      formatted: startStr + " - " + endStr + " " + normalizeTimezone_(config.timezone),
      currentBookedVisitors: bookedVisitors,
      remainingCapacity: remaining,
      isAvailable: isAvailable,
      reason: reason
    };
    if (warningText) slotObj.warning = warningText;
    if (overridesApplied.blockedSlot || overridesApplied.leadTime || overridesApplied.slotCapacity || overridesApplied.dailyCapacity) {
      slotObj.overridesApplied = overridesApplied;
    }

    slots.push(slotObj);
    current += interval;
  }

  return slots;
}

function getGlobalAvailability_(dateStr, config, purpose) {
  var today = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  var parts = String(dateStr || "").split("-");
  var dow = -1;
  if (parts.length === 3) {
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!isNaN(date.getTime())) dow = date.getDay();
  }

  var operatingDays = normalizeOperatingDays_(config.operatingDays);
  var blockedDatesEnabled = config.blockedDatesEnabled !== false && config.blockedDatesEnabled !== 'false';
  var recurringBlockedDatesEnabled = config.recurringBlockedDatesEnabled !== false && config.recurringBlockedDatesEnabled !== 'false';
  var specialEventDaysEnabled = config.specialEventDaysEnabled !== false && config.specialEventDaysEnabled !== 'false';
  var blockedDates = blockedDatesEnabled && Array.isArray(config.blockedDates) ? config.blockedDates : [];
  var isPast = dateStr < today;
  var isClosedDay = dow < 0 || operatingDays.indexOf(dow) === -1;
  var blocked = null;
  for (var i = 0; i < blockedDates.length; i++) {
    if (blockedDates[i] && blockedDates[i].date === dateStr) {
      blocked = blockedDates[i];
      break;
    }
  }
  var recurringBlocked = null;
  if (!isClosedDay && recurringBlockedDatesEnabled) {
    recurringBlocked = findRecurringBlockedDate_(dateStr, config.recurringBlockedDates);
  }
  var eventDay = specialEventDaysEnabled ? findSpecialEventDay_(dateStr, config.specialEventDays) : null;
  var publishedEvent = eventDay && eventDay.isPublished !== false ? eventDay : null;
  var coverage = publishedEvent && publishedEvent.coverage === "time_window" ? "time_window" : "full_day";

  if (isPast) {
    var past = { available: false, reason: "Tanggal sudah lewat" };
    if (publishedEvent) { past.isEventDay = true; past.eventDay = publishedEvent; past.eventCoverage = coverage; }
    return past;
  }
  if (isClosedDay) {
    var closed = { available: false, reason: "Hari ini panti tutup untuk kunjungan publik" };
    if (publishedEvent) { closed.isEventDay = true; closed.eventDay = publishedEvent; closed.eventCoverage = coverage; }
    return closed;
  }
  if (blocked) {
    return { available: false, reason: blocked.reason ? "Tanggal ditutup: " + blocked.reason : "Tanggal ditutup untuk agenda internal" };
  }
  if (recurringBlocked) {
    return { available: false, reason: recurringBlocked.reason ? "Tanggal ditutup: " + recurringBlocked.reason : "Tanggal ditutup untuk agenda internal" };
  }
  if (publishedEvent) {
    var purposeValue = String(purpose == null ? "" : purpose).trim();
    var purposeMatchesEvent = purposeValue !== "" && purposeValue === String(publishedEvent.purposeId || "");
    var purposeIsNormal = purposeValue !== "" && !purposeMatchesEvent;

    if (coverage === "time_window") {
      return { available: true, reason: "", isEventDay: true, eventDay: publishedEvent, eventCoverage: coverage };
    }

    if (purposeIsNormal) {
      return { available: false, reason: "Khusus acara: " + publishedEvent.title, isEventDay: true, eventDay: publishedEvent, eventCoverage: coverage };
    }
    return { available: true, reason: "", isEventDay: true, eventDay: publishedEvent, eventCoverage: coverage };
  }
  return { available: true, reason: "" };
}

/* ================================ EMAIL ================================ */

function buildTemplateVars_(b, config, extra) {
  var tz = typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB");
  var vars = {
    visitorName: b.visitorName || "",
    bookingId: b.id || "",
    visitDate: formatDisplayDate_(b.visitDate, config.dateFormat),
    timeSlot: formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat) + " " + tz,
    timezone: tz,
    visitorCount: String(b.visitorCount || ""),
    purpose: getPurposeLabel_(b.purpose, config),
    donationNotes: b.donationNotes || "-",
    adminNotes: b.adminNotes || "-",
    orgName: config.organizationName || ORG_NAME,
    orgAddress: config.location || ORG_ADDRESS,
    orgPhone: config.contactPhone || ORG_PHONE,
    confirmationCode: b.confirmationCode || "",
    bookingURL: (config.publicContent && String(config.publicContent.bookingUrl || "").trim()) ? String(config.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/",
    bookingUrl: (config.publicContent && String(config.publicContent.bookingUrl || "").trim()) ? String(config.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/",
    logoUrl: ((config.publicContent && String(config.publicContent.bookingUrl || "").trim()) ? String(config.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/").replace(/\/+$/, "") + "/assets/img/rans-logo.png",
    previousVisitDate: "",
    previousTimeSlot: ""
  };
  if (extra && typeof extra === "object") {
    for (var key in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, key)) vars[key] = extra[key];
    }
  }
  return vars;
}

function renderTemplate_(template, vars) {
  return String(template || "").replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, function (match, key) {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "";
  });
}

function visitorEventKeyForTemplate_(templateKey) {
  var map = {
    pendingRegistration: "pendingRegistration",
    approvalNotification: "approval",
    scheduleChange: "scheduleChange",
    cancellation: "cancellation",
    rejectionNotification: "rejection",
    visitReminder: "reminder",
    thankYouNote: "thankYou"
  };
  return map[String(templateKey || "")] || "";
}

function lifecycleEmailMeta_(templateKey) {
  var map = {
    pendingRegistration: { action: "EMAIL_PENDING_REGISTRATION", label: "Registrasi Masuk" },
    approvalNotification: { action: "EMAIL_APPROVAL", label: "Jadwal Disetujui" },
    scheduleChange: { action: "EMAIL_SCHEDULE_CHANGE", label: "Perubahan Jadwal" },
    cancellation: { action: "EMAIL_CANCELLATION", label: "Batal Jadwal" },
    rejectionNotification: { action: "EMAIL_REJECTION", label: "Jadwal Ditolak" },
    visitReminder: { action: "EMAIL_REMINDER", label: "Pengingat (Reminder)" },
    thankYouNote: { action: "EMAIL_THANK_YOU", label: "Terima Kasih (Post-Visit)" }
  };
  return map[String(templateKey || "")] || null;
}

function notificationAuditReasonCode_(status, reason) {
  if (status === "failed") return "provider_error";
  if (status === "sent") return "provider_accepted";
  if (status !== "skipped") return "unknown";
  var text = String(reason || "").toLowerCase();
  if (/dinonaktifkan|disabled/.test(text)) return "notification_disabled";
  if (/tidak valid|kosong|invalid/.test(text)) return "recipient_unavailable";
  return "not_attempted";
}

function logLifecycleEmail_(templateKey, booking, status, actor, reason) {
  var meta = lifecycleEmailMeta_(templateKey);
  if (!meta) return;
  var who = actor || "System";
  var bookingId = booking && booking.id ? String(booking.id) : "";
  var reasonCode = notificationAuditReasonCode_(status, reason);
  // Keep visitor identity and message content out of audit details. Booking ID
  // remains a separate, permission-protected target field for reconciliation.
  var detail = "channel=visitor;provider=gmail;template=" + String(templateKey) + ";evidence=" + reasonCode;
  appendLog_(meta.action, who, detail, bookingId, status);
}

function logAdminBookingNotification_(booking, status, attempted, failed, reasonCode) {
  var bookingId = booking && booking.id ? String(booking.id) : "";
  var detail = "channel=admin;provider=gmail;attempted=" + Number(attempted || 0) +
    ";failed=" + Number(failed || 0) + ";evidence=" + String(reasonCode || notificationAuditReasonCode_(status, ""));
  appendLog_("EMAIL_ADMIN_BOOKING", "System", detail, bookingId, status);
}

function sendTemplateEmail_(templateKey, booking, config, extraVars, options) {
  options = options || {};
  var actor = options.actor || "System";
  var lifecycle = !!lifecycleEmailMeta_(templateKey);
  var returnStatus = options.returnStatus === true;
  function result(status) { return returnStatus ? { status: status } : (status === "ok"); }

  if (!booking || !booking.email || booking.email.indexOf("@") === -1) {
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Email penerima tidak valid/kosong");
    return result("skipped");
  }

  var eventKey = visitorEventKeyForTemplate_(templateKey);
  if (!options.bypassVisitorEventCheck && eventKey) {
    if (typeof isVisitorEventEnabled_ === "function" && !isVisitorEventEnabled_(config, eventKey)) {
      if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Notifikasi event dinonaktifkan");
      return result("skipped");
    }
    if (typeof isVisitorEventEnabled_ !== "function" && config.emailNotificationVisitor === false) {
      if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Notifikasi email pengunjung dinonaktifkan");
      return result("skipped");
    }
  } else if (typeof isVisitorEventEnabled_ !== "function" && config.emailNotificationVisitor === false && !options.bypassVisitorEventCheck) {
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "skipped", actor, "Notifikasi email pengunjung dinonaktifkan");
    return result("skipped");
  }

  var templates = config.emailTemplates || {};
  var template = templates[templateKey] || {};
  var vars = buildTemplateVars_(booking, config, extraVars || null);
  var subject = renderTemplate_(template.subject || "", vars);
  var body = renderTemplate_(template.body || "", vars);

  if (!subject) subject = "Informasi Kunjungan " + (config.organizationName || ORG_NAME) + " - " + booking.id;
  if (!body) body = "Halo " + booking.visitorName + ",\n\nTerima kasih atas kunjungan Anda ke " + (config.organizationName || ORG_NAME) + ".";

  try {
    GmailApp.sendEmail(booking.email, subject, body, {
      htmlBody: bodyToHtml_(body, config),
      name: config.organizationName || ORG_NAME
    });
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "sent", actor, "Subjek: " + subject);
    return result("ok");
  } catch (e) {
    var errMsg = (e && e.message) ? e.message : String(e);
    if (lifecycle) logLifecycleEmail_(templateKey, booking, "failed", actor, "Gagal kirim: " + errMsg);
    return result("failed");
  }
}

function sendAdminBookingNotification_(booking, config, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function result(status, attempted, failed, reasonCode) {
    logAdminBookingNotification_(booking, status === "ok" ? "sent" : status, attempted, failed, reasonCode);
    return returnStatus ? { status: status, attempted: attempted || 0, failed: failed || 0 } : ((attempted || 0) > 0);
  }
  if (typeof isAdminEventEnabled_ === "function" && !isAdminEventEnabled_(config, "newBooking")) return result("skipped", 0, 0, "notification_disabled");
  if (typeof isAdminEventEnabled_ !== "function" && config.emailNotificationAdmin === false) return result("skipped", 0, 0, "notification_disabled");

  var recipients = typeof getAdminRecipientEmails_ === "function"
    ? getAdminRecipientEmails_(config)
    : [String(config.contactEmail || ADMIN_EMAIL || "").trim()].filter(function (e) { return e && e.indexOf("@") !== -1; });
  if (!recipients.length) return result("skipped", 0, 0, "recipient_unavailable");

  var subject = "[Notifikasi Admin] Booking Kunjungan Baru: " + booking.visitorName + " (" + formatDisplayDate_(booking.visitDate, config.dateFormat) + ")";
  var body =
    "Ada reservasi kunjungan baru:\n\n" +
    "ID: " + booking.id + "\n" +
    "Nama: " + booking.visitorName + "\n" +
    "Email: " + booking.email + "\n" +
    "WhatsApp: " + booking.whatsapp + "\n" +
    "Organisasi: " + (booking.organization || "-") + "\n" +
    "Tanggal: " + formatDisplayDate_(booking.visitDate, config.dateFormat) + "\n" +
    "Waktu: " + formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat) + " " + (typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB")) + "\n" +
    "Jumlah: " + booking.visitorCount + " orang\n" +
    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
    "Catatan Donasi: " + (booking.donationNotes || "-") + "\n" +
    "Status: " + booking.status + "\n\n" +
    "Buka Dashboard Admin untuk memverifikasi reservasi ini.";

  var failed = 0;
  for (var i = 0; i < recipients.length; i++) {
    try {
      GmailApp.sendEmail(recipients[i], subject, body, { name: "RAnS Booking Bot" });
    } catch (e) {
      failed++;
      // continue to other recipients
    }
  }
  return result(failed ? "failed" : "ok", recipients.length, failed, failed ? "provider_error" : "provider_accepted");
}

function sendAdminInviteEmail_(user, role, actor, config) {
  try {
    if (!user || !user.email || String(user.email).indexOf("@") === -1) return false;
    var cfg = config || (typeof getSystemConfig_ === "function" ? getSystemConfig_() : {});
    var orgName = String(cfg.organizationName || ORG_NAME || "Rumah Anak Surga Semarang");
    var baseUrl = String((cfg.publicContent && cfg.publicContent.bookingUrl) || "https://rans-booking.pages.dev/").trim().replace(/\/+$/, "");
    var bunaUrl = baseUrl + "/buna/";
    var recipientName = String(user.displayName || user.email || "Pengurus");
    var roleName = String((role && role.name) || user.roleId || "Admin");
    var inviter = String((actor && (actor.displayName || actor.email)) || "Super Admin");
    var subject = "[" + orgName + "] Anda diundang sebagai Pengurus / Admin Portal";
    var body =
      "Halo " + recipientName + ",\n\n" +
      "Anda telah ditambahkan sebagai pengguna pada Portal Pengurus / Buna " + orgName + ".\n\n" +
      "Detail akses:\n" +
      "- Email: " + String(user.email) + "\n" +
      "- Peran: " + roleName + "\n" +
      "- Status: " + (String(user.status) === "suspended" ? "Ditangguhkan" : "Aktif") + "\n" +
      "- Diundang oleh: " + inviter + "\n\n" +
      "Silakan masuk ke portal admin melalui tautan berikut:\n" +
      bunaUrl + "\n\n" +
      "Gunakan akun Google dengan email yang terdaftar untuk masuk. Jika Anda belum memiliki akses atau merasa ini keliru, silakan hubungi pengurus " + orgName + ".\n\n" +
      "Salam hormat,\n" +
      orgName;
    var htmlBody =
      '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
        '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
          '<div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">' +
            '<p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">' + escapeHtml(orgName) + '</p>' +
            '<h2 style="margin:0;font-size:20px;line-height:1.3;">Undangan Akses Portal Pengurus</h2>' +
          '</div>' +
          '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
            '<p style="margin:0 0 12px;">Halo <strong>' + escapeHtml(recipientName) + '</strong>,</p>' +
            '<p style="margin:0 0 16px;">Anda telah ditambahkan sebagai pengguna pada <strong>Portal Pengurus / Buna</strong> ' + escapeHtml(orgName) + '.</p>' +
            '<div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">' +
              '<p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Detail Akses</p>' +
              '<ul style="margin:0;padding-left:18px;">' +
                '<li><strong>Email:</strong> ' + escapeHtml(String(user.email)) + '</li>' +
                '<li><strong>Peran:</strong> ' + escapeHtml(roleName) + '</li>' +
                '<li><strong>Status:</strong> ' + escapeHtml(String(user.status) === "suspended" ? "Ditangguhkan" : "Aktif") + '</li>' +
                '<li><strong>Diundang oleh:</strong> ' + escapeHtml(inviter) + '</li>' +
              '</ul>' +
            '</div>' +
            '<p style="margin:0 0 16px;">Silakan masuk menggunakan akun Google dengan email yang terdaftar.</p>' +
            '<p style="margin:0 0 20px;"><a href="' + escapeHtml(bunaUrl) + '" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Buka Portal Pengurus (/buna)</a></p>' +
            '<p style="margin:0;font-size:12px;color:#64748b;">Jika tombol tidak berfungsi, buka tautan ini: <a href="' + escapeHtml(bunaUrl) + '" style="color:#BD428D;text-decoration:none;">' + escapeHtml(bunaUrl) + '</a></p>' +
          '</div>' +
          '<div style="padding:0 24px 24px;font-size:12px;line-height:1.7;color:#64748b;">' +
            '<hr style="border:none;border-top:1px solid #f1c4d6;margin:0 0 16px;" />' +
            '<p style="margin:0;">Jika Anda merasa tidak seharusnya menerima email ini, silakan hubungi pengurus ' + escapeHtml(orgName) + '.</p>' +
          '</div>' +
        '</div>' +
      '</div>';
    GmailApp.sendEmail(String(user.email), subject, body, {
      htmlBody: htmlBody,
      name: orgName
    });
    if (typeof appendLog_ === "function") {
      appendLog_("ADMIN_INVITE_EMAIL", inviter, "Sent admin invite email to " + String(user.email) + " role=" + roleName, "", "success", {
        targetType: "user",
        targetId: String(user.id || ""),
        outcome: "success"
      });
    }
    return true;
  } catch (e) {
    if (typeof appendLog_ === "function") {
      appendLog_("ADMIN_INVITE_EMAIL", "System", "Failed to send admin invite email to " + String(user && user.email || ""), "", "failed", {
        targetType: "user",
        targetId: String(user && user.id || ""),
        outcome: "failed"
      });
    }
    return false;
  }
}

function handleSendTestEmail_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "emails.send_test");
  if (!auth.ok) return auth.response;

  var config = getSystemConfig_();
  var toEmail = String(config.contactEmail || "").trim().toLowerCase();
  if (!toEmail || toEmail.indexOf("@") === -1) {
    return jsonResponse_({ success: false, error: "Email Pengurus belum dikonfigurasi." });
  }

  var subjectTemplate = String(payload.subject || "");
  var bodyTemplate = String(payload.body || "");
  if (!subjectTemplate && !bodyTemplate) {
    return jsonResponse_({ success: false, error: "Subjek atau isi email uji coba kosong." });
  }

  var requestedAdditional = Array.isArray(payload.additionalRecipients) ? payload.additionalRecipients : [];
  var extraRecipients = [];
  var seenExtra = {};
  seenExtra[toEmail] = true;
  for (var j = 0; j < requestedAdditional.length && extraRecipients.length < 20; j++) {
    var re = String(requestedAdditional[j] || "").trim().toLowerCase();
    if (!re || re.indexOf("@") === -1 || seenExtra[re]) continue;
    seenExtra[re] = true;
    extraRecipients.push(re);
  }

  var sampleBooking = {
    id: "RANS-202611-001",
    visitorName: "Budi Santoso & Keluarga",
    visitDate: "2026-11-12",
    timeSlotStart: "10:00",
    timeSlotEnd: "11:00",
    visitorCount: 4,
    purpose: "donation",
    donationNotes: "5 kardus popok size M dan perlengkapan mandi balita",
    adminNotes: "Mohon maaf, jadwal pada sesi tersebut sedang penuh. Silakan pilih jadwal alternatif.",
    confirmationCode: "KNF-48213",
    email: toEmail,
    whatsapp: "081226057151",
    organization: "Komunitas Peduli",
    status: "pending"
  };

  var tz = typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB");
  var sampleExtra = {
    previousVisitDate: formatDisplayDate_("2026-11-10", config.dateFormat),
    previousTimeSlot: formatTimeForDisplay_("09:00", config.timeFormat) + " - " + formatTimeForDisplay_("10:00", config.timeFormat) + " " + tz
  };
  var vars = buildTemplateVars_(sampleBooking, config, sampleExtra);
  var subject = renderTemplate_(subjectTemplate, vars);
  var body = renderTemplate_(bodyTemplate, vars);

  if (!subject) subject = "[Uji Coba] Informasi Kunjungan " + (config.organizationName || ORG_NAME);
  if (!body) body = "Ini adalah email uji coba template notifikasi.";

  try {
    var htmlBody = bodyToHtml_(body, config);
    var senderName = (config.organizationName || ORG_NAME) + " (Uji Coba)";
    GmailApp.sendEmail(toEmail, subject, body, { htmlBody: htmlBody, name: senderName });

    var failedExtra = [];
    for (var k = 0; k < extraRecipients.length; k++) {
      try {
        GmailApp.sendEmail(extraRecipients[k], subject, body, { htmlBody: htmlBody, name: senderName });
      } catch (extraErr) {
        failedExtra.push(extraRecipients[k]);
      }
    }

    var sentTotal = 1 + (extraRecipients.length - failedExtra.length);
    appendLog_("EMAIL_TEST", "Admin", "Test email sent to " + toEmail + (extraRecipients.length ? (" + " + extraRecipients.length + " additional") : ""), "", failedExtra.length ? "partial" : "success");
    if (failedExtra.length) {
      return jsonResponse_({ success: true, message: "Email uji coba terkirim ke " + sentTotal + " penerima. Gagal ke: " + failedExtra.join(", ") + "." });
    }
    var message = extraRecipients.length
      ? "Email uji coba berhasil dikirim ke " + toEmail + " dan " + extraRecipients.length + " penerima admin tambahan."
      : "Email uji coba berhasil dikirim ke " + toEmail + ".";
    return jsonResponse_({ success: true, message: message });
  } catch (err) {
    appendErrorLog_("ERROR", "handleSendTestEmail_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal mengirim email uji coba: " + String(err) });
  }
}

function sendDeclineEmail_(booking, reason, config, actor) {
  if (!booking) return;
  if (reason && !booking.adminNotes) booking.adminNotes = reason;
  sendTemplateEmail_("rejectionNotification", booking, config, null, { actor: actor || "System" });
}

function sendScheduleChangeEmail_(booking, previousVisitDate, previousStart, previousEnd, config, actor, options) {
  options = options || {};
  if (!booking) return options.returnStatus === true ? { status: "skipped" } : undefined;

  var tz = typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB");
  var oldDate = formatDisplayDate_(previousVisitDate, config.dateFormat);
  var oldTime = formatTimeForDisplay_(previousStart, config.timeFormat) + " - " + formatTimeForDisplay_(previousEnd, config.timeFormat) + " " + tz;
  return sendTemplateEmail_("scheduleChange", booking, config, {
    previousVisitDate: oldDate,
    previousTimeSlot: oldTime
  }, { actor: actor || "System", returnStatus: options.returnStatus === true });
}

function textToHtml_(text) {
  return escapeHtml(text).replace(/\n/g, "<br>");
}

/** Renders admin-authored HTML as HTML; plain text is wrapped in a branded, email-safe layout. */
function bodyToHtml_(body, config) {
  var text = String(body || "");
  if (!text) return "";

  var cfg = config || {};
  var orgName = cfg.organizationName || ORG_NAME;
  var orgAddress = cfg.location || ORG_ADDRESS;
  var orgPhone = cfg.contactPhone || ORG_PHONE;
  var baseUrl = ((cfg.publicContent && String(cfg.publicContent.bookingUrl || "").trim()) ? String(cfg.publicContent.bookingUrl).trim() : "https://rans-booking.pages.dev/").replace(/\/+$/, "");
  var logoUrl = baseUrl + "/assets/img/rans-logo.png";

  // If body already looks like a full/structured HTML email or rich template, send as-is.
  if (/<html[\s>]/i.test(text) || /<!doctype/i.test(text)) return text;
  if (/<body[\s>]/i.test(text)) return text;
  // Customised HTML saved before the logo header existed: keep it, add the brand strip when no logo is present.
  if (/<[a-z][\s\S]*>/i.test(text)) {
    if (/<img[\s>]/i.test(text)) return text;
    return '<div style="margin:0;padding:16px 24px;background:#fff7fa;border-bottom:1px solid #f1d4e1;text-align:center;">' +
      '<img src="' + logoUrl + '" width="48" height="48" alt="' + escapeHtml(orgName) + '" style="display:inline-block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;" />' +
    '</div>' + text;
  }

  // Plain text fallback: render with a simple professional branded wrapper.
  return '' +
    '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
      '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
        '<div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:18px 24px;color:#ffffff;">' +
          '<div style="margin:0 0 12px;"><img src="' + logoUrl + '" width="48" height="48" alt="' + escapeHtml(orgName) + '" style="display:block;width:48px;height:48px;border:0;border-radius:12px;background:#ffffff;" /></div>' +
          '<h2 style="margin:0;font-size:18px;line-height:1.3;">' + escapeHtml(orgName) + '</h2>' +
        '</div>' +
        '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
          textToHtml_(text) +
        '</div>' +
        '<div style="border-top:1px solid #f1c4d6;padding:16px 24px;font-size:12px;line-height:1.7;color:#64748b;">' +
          '<p style="margin:0;">' + escapeHtml(orgName) + '<br/>' + escapeHtml(orgAddress) + '<br/>WhatsApp: ' + escapeHtml(orgPhone) + '</p>' +
          '<p style="margin:8px 0 0;"><a href="' + baseUrl + '" style="color:#BD428D;text-decoration:none;font-weight:600;">' + escapeHtml(baseUrl) + '</a></p>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/* ============================== CALENDAR =============================== */

function getCalendarSettings_(config) {
  var cfg = config || getSystemConfig_();
  if (typeof normalizeCalendarEventSettings_ === "function") {
    return normalizeCalendarEventSettings_(cfg.calendarSettings, cfg);
  }
  return {
    enabled: true,
    titleTemplate: "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)",
    descriptionTemplate: "RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}",
    location: String(cfg.location || ORG_ADDRESS),
    reminderMinutes: 0,
    calendarId: ""
  };
}

function resolveBookingCalendar_(config) {
  var calSettings = getCalendarSettings_(config);
  var calendarId = String(calSettings.calendarId || "").trim();
  if (calendarId) {
    var byId = CalendarApp.getCalendarById(calendarId);
    if (!byId) {
      throw new Error("Kalender tidak ditemukan atau tidak dapat diakses: " + calendarId);
    }
    return { calendar: byId, calendarId: calendarId, calSettings: calSettings };
  }
  var def = CalendarApp.getDefaultCalendar();
  if (!def) throw new Error("Kalender default Apps Script tidak tersedia.");
  var defId = "";
  try { defId = String(def.getId() || "").trim(); } catch (e) {}
  return { calendar: def, calendarId: defId, calSettings: calSettings };
}

function buildBookingCalendarPayload_(booking, config) {
  var cfg = config || getSystemConfig_();
  var calSettings = getCalendarSettings_(cfg);
  var tzOffset = (typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : "WIB") === "WITA" ? "+08:00" : ((typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : "WIB") === "WIT" ? "+09:00" : "+07:00");
  var startDateTime = new Date(booking.visitDate + "T" + booking.timeSlotStart + ":00" + tzOffset);
  var endDateTime = new Date(booking.visitDate + "T" + booking.timeSlotEnd + ":00" + tzOffset);
  var marker = "RAnS Booking ID: " + booking.id;
  var vars = buildTemplateVars_(booking, cfg);
  var title = renderTemplate_(calSettings.titleTemplate || "Kunjungan {{orgName}}: {{visitorName}} ({{visitorCount}} org)", vars);
  if (!title) title = "Kunjungan RAnS: " + booking.visitorName + " (" + booking.visitorCount + " org)";
  var description = renderTemplate_(calSettings.descriptionTemplate || ("RAnS Booking ID: {{bookingId}}\nTujuan: {{purpose}}\nCatatan/Donasi: {{donationNotes}}\nCatatan Admin: {{adminNotes}}"), vars);
  if (description.indexOf(marker) === -1) description = marker + "\n" + description;
  var location = String(calSettings.location || cfg.location || ORG_ADDRESS);
  var reminderMinutes = Math.min(10080, Math.max(0, Math.floor(Number(calSettings.reminderMinutes) || 0)));
  return {
    calSettings: calSettings,
    startDateTime: startDateTime,
    endDateTime: endDateTime,
    marker: marker,
    title: title,
    description: description,
    location: location,
    reminderMinutes: reminderMinutes
  };
}

function findBookingCalendarEvent_(calendar, booking, payload) {
  var eventId = String(booking.calendarEventId || "").trim();
  if (eventId) {
    try {
      var byId = CalendarApp.getEventById(eventId);
      if (byId) return byId;
    } catch (eventLookupErr) {
      throw eventLookupErr;
    }
  }
  if (!calendar || !payload || isNaN(payload.startDateTime.getTime())) return null;
  try {
    var events = calendar.getEventsForDay(payload.startDateTime);
    for (var i = 0; i < events.length; i++) {
      if (String(events[i].getDescription() || "").indexOf(payload.marker) !== -1) return events[i];
    }
  } catch (scanErr) {
    throw scanErr;
  }
  return null;
}

function applyCalendarEventFields_(event, booking, payload) {
  event.setTitle(payload.title);
  event.setDescription(payload.description);
  try { event.setLocation(payload.location); } catch (e) {}
  try { event.setTime(payload.startDateTime, payload.endDateTime); } catch (timeErr) {
    // Fallback for rare cases: recreate by deleting and letting caller create a new one.
    throw timeErr;
  }
  try {
    event.removeAllReminders();
    if (payload.reminderMinutes > 0) event.addPopupReminder(payload.reminderMinutes);
  } catch (remErr) {}
  if (booking.email && booking.email.indexOf("@") !== -1) {
    try { event.addGuest(booking.email); } catch (guestErr) {}
  }
}

function upsertApprovedBookingCalendarEvent_(booking, config, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function finish(value, status) { return returnStatus ? { booking: value, status: status } : value; }
  if (!booking || !booking.id) return finish(booking, "skipped");
  if (String(booking.status || "") !== "approved") return finish(booking, "skipped");
  if (!booking.visitDate || !booking.timeSlotStart || !booking.timeSlotEnd) return finish(booking, "skipped");

  var cfg = config || getSystemConfig_();
  var calSettings = getCalendarSettings_(cfg);
  if (calSettings.enabled === false) return finish(booking, "skipped");

  var payload = buildBookingCalendarPayload_(booking, cfg);
  if (isNaN(payload.startDateTime.getTime()) || isNaN(payload.endDateTime.getTime()) || payload.endDateTime <= payload.startDateTime) {
    return finish(booking, "skipped");
  }

  var resolved = resolveBookingCalendar_(cfg);
  var calendar = resolved.calendar;
  var calendarId = resolved.calendarId;
  var event = findBookingCalendarEvent_(calendar, booking, payload);

  if (event) {
    try {
      applyCalendarEventFields_(event, booking, payload);
    } catch (updateErr) {
      // If updating fails, remove the stale event before creating its replacement.
      try { event.deleteEvent(); } catch (delErr) { throw delErr; }
      event = null;
    }
  }

  if (!event) {
    event = calendar.createEvent(payload.title, payload.startDateTime, payload.endDateTime, {
      description: payload.description,
      location: payload.location
    });
    try {
      event.removeAllReminders();
      if (payload.reminderMinutes > 0) event.addPopupReminder(payload.reminderMinutes);
    } catch (remErr) {}
    if (booking.email && booking.email.indexOf("@") !== -1) {
      try { event.addGuest(booking.email); } catch (guestErr) {}
    }
  }

  var eventId = "";
  try { eventId = String(event.getId() || "").trim(); } catch (idErr) { throw idErr; }
  if (!eventId) throw new Error("Calendar event ID was not returned after upsert.");
  var syncedAt = new Date().toISOString();
  var persisted = persistBookingCalendarFields_(booking.id, {
    calendarEventId: eventId,
    calendarSyncedAt: syncedAt,
    calendarId: calendarId
  });
  if (!persisted) throw new Error("Unable to persist calendar event metadata for booking " + booking.id + ".");
  return finish(persisted, "ok");
}

function removeBookingCalendarEvent_(booking, config, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function finish(value, status) { return returnStatus ? { booking: value, status: status } : value; }
  if (!booking || !booking.id) return finish(booking, "skipped");
  var cfg = config || getSystemConfig_();
  var calSettings = getCalendarSettings_(cfg);
  var hadSync = !!(booking.calendarEventId || booking.calendarSyncedAt || booking.calendarId);
  // If sync is disabled and this booking was never synced, nothing needs cleanup.
  if (calSettings.enabled === false && !hadSync) return finish(booking, "skipped");

  var payload = null;
  if (booking.visitDate && booking.timeSlotStart && booking.timeSlotEnd) {
    payload = buildBookingCalendarPayload_(booking, cfg);
  }

  var calendar = resolveBookingCalendar_(cfg).calendar;
  var event = null;
  var eventId = String(booking.calendarEventId || "").trim();
  if (hadSync && !eventId && !payload) {
    throw new Error("Cannot locate a previously synced calendar event for booking " + booking.id + ".");
  }
  if (eventId) {
    event = CalendarApp.getEventById(eventId);
  }
  if (!event && calendar && payload) {
    event = findBookingCalendarEvent_(calendar, booking, payload);
  }
  if (event) {
    try { event.deleteEvent(); } catch (delErr) {
      appendErrorLog_("WARN", "removeBookingCalendarEvent_", booking.id, String(delErr), delErr && delErr.stack ? delErr.stack : "");
      throw delErr;
    }
  }

  if (hadSync || event) {
    var persisted = persistBookingCalendarFields_(booking.id, {
      calendarEventId: "",
      calendarSyncedAt: "",
      calendarId: ""
    });
    if (!persisted) throw new Error("Unable to persist calendar cleanup metadata for booking " + booking.id + ".");
    return finish(persisted, "ok");
  }
  return finish(booking, "skipped");
}

function syncBookingCalendarLifecycle_(booking, config, previousStatus, options) {
  options = options || {};
  var returnStatus = options.returnStatus === true;
  function result(value, outcome) { return returnStatus ? { booking: value, status: outcome } : value; }
  if (!booking) return result(booking, "skipped");
  var cfg = config || getSystemConfig_();
  var status = String(booking.status || "");
  var prev = String(previousStatus == null ? "" : previousStatus);
  try {
    if (status === "approved") {
      var upsertResult = upsertApprovedBookingCalendarEvent_(booking, cfg, { returnStatus: true });
      return result(upsertResult && upsertResult.booking ? upsertResult.booking : booking, upsertResult && upsertResult.status ? upsertResult.status : "failed");
    }
    if (status === "declined" || status === "cancelled" || status === "no_show") {
      var removeResult = removeBookingCalendarEvent_(booking, cfg, { returnStatus: true });
      return result(removeResult && removeResult.booking ? removeResult.booking : booking, removeResult && removeResult.status ? removeResult.status : "failed");
    }
    // pending/completed: keep completed events, no event for pending. Clean up if pending has stale sync.
    if (status === "pending" && (booking.calendarEventId || booking.calendarSyncedAt)) {
      var pendingCleanupResult = removeBookingCalendarEvent_(booking, cfg, { returnStatus: true });
      return result(pendingCleanupResult && pendingCleanupResult.booking ? pendingCleanupResult.booking : booking, pendingCleanupResult && pendingCleanupResult.status ? pendingCleanupResult.status : "failed");
    }
    // completed keeps event per approved lifecycle; do not remove.
    return result(booking, "skipped");
  } catch (err) {
    appendErrorLog_("WARN", "syncBookingCalendarLifecycle_", booking.id, String(err), err && err.stack ? err.stack : "");
    Logger.log("Calendar sync warning (" + booking.id + ", " + prev + "->" + status + "): " + err.toString());
    return result(booking, "failed");
  }
}

// Backward-compatible alias used by older internal callers.
function createCalendarEvent_(booking, config) {
  return syncBookingCalendarLifecycle_(booking, config, "");
}

function handleTestCalendarConnection_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "calendar.manage");
  if (!auth.ok) return auth.response;

  var config = getSystemConfig_();
  var requestedId = String(payload.calendarId == null ? "" : payload.calendarId).trim();
  var testConfig = config;
  if (requestedId || (payload.calendarId !== undefined && payload.calendarId !== null)) {
    testConfig = {};
    for (var k in config) {
      if (Object.prototype.hasOwnProperty.call(config, k)) testConfig[k] = config[k];
    }
    testConfig.calendarSettings = normalizeCalendarEventSettings_(
      Object.assign({}, config.calendarSettings || {}, { calendarId: requestedId }),
      config
    );
  }

  try {
    var resolved = resolveBookingCalendar_(testConfig);
    var cal = resolved.calendar;
    var calendarName = "";
    var calendarId = resolved.calendarId || "";
    try { calendarName = String(cal.getName() || "").trim(); } catch (nameErr) {}
    if (!calendarId) {
      try { calendarId = String(cal.getId() || "").trim(); } catch (idErr) {}
    }
    appendLog_("CALENDAR_TEST", "Admin", "Calendar connection OK: " + (calendarName || calendarId || "default"), "");
    return jsonResponse_({
      success: true,
      calendarName: calendarName,
      calendarId: calendarId,
      message: calendarName
        ? "Koneksi kalender berhasil: " + calendarName + (calendarId ? " (" + calendarId + ")" : "")
        : "Koneksi kalender berhasil."
    });
  } catch (err) {
    appendErrorLog_("WARN", "handleTestCalendarConnection_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({
      success: false,
      error: "Gagal terhubung ke kalender: " + String(err && err.message ? err.message : err)
    });
  }
}

function handleSyncBookingCalendar_(payload) {
  var token = getSessionToken_(payload);
  var auth = requirePermission_(token, "calendar.manage");
  if (!auth.ok) return auth.response;

  var bookingId = String(payload.bookingId || "").trim();
  if (!bookingId) return jsonResponse_({ success: false, error: "ID booking wajib diisi." });

  var booking = findBookingById_(bookingId);
  if (!booking) return jsonResponse_({ success: false, error: "Reservasi tidak ditemukan." });

  var config = getSystemConfig_();
  var calSettings = getCalendarSettings_(config);
  if (calSettings.enabled === false) {
    return jsonResponse_({ success: false, error: "Sinkronisasi kalender dinonaktifkan di konfigurasi." });
  }

  try {
    var updated = booking;
    if (booking.status === "approved" || (booking.status === "completed" && booking.calendarEventId)) {
      // Completed bookings keep their event; allow manual refresh of details.
      var previousStatus = booking.status;
      updated = upsertApprovedBookingCalendarEvent_(Object.assign({}, booking, { status: "approved" }), config);
      // Preserve actual booking status in memory/returned object if it was completed.
      if (previousStatus === "completed") {
        updated.status = "completed";
      }
    } else {
      updated = syncBookingCalendarLifecycle_(booking, config, booking.status);
    }
    appendLog_("CALENDAR_SYNC", "Admin", "Manual calendar sync for " + bookingId + " (" + booking.status + ")", bookingId);
    return jsonResponse_({ success: true, booking: updated });
  } catch (err) {
    appendErrorLog_("WARN", "handleSyncBookingCalendar_", bookingId, String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal menyinkronkan kalender: " + String(err && err.message ? err.message : err) });
  }
}

/* ============================ AUTOMATIONS ============================== */

function autoCompleteExpiredBookings_(config) {
  if (normalizeCompletionMode_(config && config.completionMode) !== "automatic") {
    return { completed: 0 };
  }

  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var now = new Date();
  var autoSettings = typeof normalizeAutomationSettings_ === "function"
    ? normalizeAutomationSettings_(config.automationSettings, config)
    : { autoCompleteGraceHours: Math.max(0, Number(config.thankYouDelayHours) || 0), reminderEnabled: (Number(config.reminderLeadHours) || 0) > 0, thankYouEnabled: true, thankYouDisabledStatuses: ["declined", "cancelled", "no_show"] };
  var graceHours = Math.max(0, Number(autoSettings.autoCompleteGraceHours != null ? autoSettings.autoCompleteGraceHours : config.thankYouDelayHours) || 0);
  var completedCount = 0;

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;

    var booking = rowToBooking_(data[i]);
    if (booking.status !== "approved") continue;

    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);
    if (isNaN(end.getTime())) continue;
    if (end.getTime() + graceHours * 60 * 60 * 1000 > now.getTime()) continue;

    sheet.getRange(i + 1, 13).setValue("completed");
    booking.status = "completed";
    data[i][12] = "completed";

    var canSendThankYou = !booking.thankYouSent;
    if (canSendThankYou && typeof shouldSendThankYou_ === "function") canSendThankYou = shouldSendThankYou_(config, booking.status);
    if (canSendThankYou) {
      try {
        var sent = sendTemplateEmail_("thankYouNote", booking, config, null, { actor: "Automation" });
        if (sent) {
          sheet.getRange(i + 1, 17).setValue(true);
          booking.thankYouSent = true;
          data[i][16] = true;
        }
      } catch (notifyErr) {
        appendErrorLog_("WARN", "autoCompleteExpiredBookings_:thankYou", booking.id, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
        Logger.log("Auto-complete thank-you warning: " + notifyErr.toString());
      }
    }

    appendLog_("STATUS_CHANGE", "Automation", "Booking " + booking.id + " -> completed (auto)", booking.id);
    completedCount++;
  }

  return { completed: completedCount };
}

function setupDailyTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "runDailyAutomations") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  // Hourly trigger keeps reminder/thank-you timing reliable (the previous daily 08:00
  // trigger could miss the reminder window). Digest/SLA are guarded for idempotency.
  ScriptApp.newTrigger("runDailyAutomations")
    .timeBased()
    .everyHours(1)
    .create();
}

function runDailyAutomations() {
  var config = getSystemConfig_();
  try {
    pruneAuditLogs_(config);
  } catch (pruneErr) {
    Logger.log("Audit retention warning: " + pruneErr.toString());
  }
  try {
    autoCompleteExpiredBookings_(config);
  } catch (autoErr) {
    appendErrorLog_("WARN", "runDailyAutomations:autoComplete", "", autoErr.toString(), autoErr && autoErr.stack ? autoErr.stack : "");
    Logger.log("Auto-complete warning: " + autoErr.toString());
  }

  // Re-read after auto-completion so reminders/catch-up see the latest states.
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var now = new Date();
  var reminderHours = Math.max(0, Number(config.reminderLeadHours) || 0);
  var autoSettings = typeof normalizeAutomationSettings_ === "function"
    ? normalizeAutomationSettings_(config.automationSettings, config)
    : { autoCompleteGraceHours: Math.max(0, Number(config.thankYouDelayHours) || 0), reminderEnabled: reminderHours > 0, thankYouEnabled: true, thankYouDisabledStatuses: ["declined", "cancelled", "no_show"] };
  var reminderEnabled = autoSettings.reminderEnabled !== false && reminderHours > 0;
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);
  var workflow = typeof normalizeApprovalWorkflow_ === "function" ? normalizeApprovalWorkflow_(config.approvalWorkflow) : null;
  var pendingSlaHours = workflow ? Math.max(0, Number(workflow.pendingSlaNotifyHours) || 0) : 0;
  var slaNotifiedCount = 0;

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    var booking = rowToBooking_(data[i]);
    var start = parseDateTime_(booking.visitDate, booking.timeSlotStart);
    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);

    if (pendingSlaHours > 0 && booking.status === "pending" && slaNotifiedCount < 20) {
      var created = new Date(booking.createdAt || "");
      if (!isNaN(created.getTime())) {
        var ageHours = (now.getTime() - created.getTime()) / (60 * 60 * 1000);
        // Daily automation: notify roughly once when the booking first crosses the SLA threshold.
        if (ageHours >= pendingSlaHours && ageHours < pendingSlaHours + 24) {
          try {
            var canSendSla = true;
            if (typeof isAdminEventEnabled_ === "function") canSendSla = isAdminEventEnabled_(config, "pendingSla");
            else canSendSla = config.emailNotificationAdmin !== false;
            if (canSendSla) {
              var slaKey = "rans:sla:" + booking.id;
              var alreadyNotifiedSla = false;
              try { alreadyNotifiedSla = PropertiesService.getScriptProperties().getProperty(slaKey) === "1"; } catch (e) {}
              if (!alreadyNotifiedSla) {
                var recipients = typeof getAdminRecipientEmails_ === "function"
                  ? getAdminRecipientEmails_(config)
                  : [String(config.contactEmail || ADMIN_EMAIL || "").trim()].filter(function (e) { return e && e.indexOf("@") !== -1; });
                if (recipients.length) {
                  var slaSubject = "[RAnS] SLA: Reservasi menunggu > " + pendingSlaHours + " jam - " + booking.id;
                  var slaBody =
                    "Reservasi berikut masih berstatus Menunggu dan telah melewati ambang SLA.\n\n" +
                    "ID: " + booking.id + "\n" +
                    "Nama: " + (booking.visitorName || "-") + "\n" +
                    "Tanggal Kunjungan: " + formatDisplayDate_(booking.visitDate, config.dateFormat) + "\n" +
                    "Waktu: " + formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat) + " " + (typeof normalizeTimezone_ === "function" ? normalizeTimezone_(config.timezone) : (config.timezone || "WIB")) + "\n" +
                    "Jumlah: " + (booking.visitorCount || "-") + " orang\n" +
                    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
                    "Dibuat: " + (booking.createdAt || "-") + "\n\n" +
                    "Mohon tinjau reservasi ini di dasbor admin.";
                  for (var r = 0; r < recipients.length; r++) {
                    try { GmailApp.sendEmail(recipients[r], slaSubject, slaBody, { name: (config.organizationName || ORG_NAME) + " (SLA)" }); } catch (e) {}
                  }
                  try { PropertiesService.getScriptProperties().setProperty(slaKey, "1"); } catch (e) {}
                  appendLog_("SLA_REMINDER", "Automation", "Pending SLA reminder sent for " + booking.id, booking.id);
                  slaNotifiedCount++;
                }
              }
            }
          } catch (slaErr) {
            Logger.log("SLA reminder warning: " + slaErr.toString());
          }
        }
      }
    }

    if (
      reminderEnabled &&
      booking.status === "approved" &&
      !booking.reminderSent &&
      !isNaN(start.getTime())
    ) {
      var untilStart = start.getTime() - now.getTime();
      if (untilStart > 0 && untilStart <= reminderHours * 60 * 60 * 1000) {
        try {
          var reminderSent = sendTemplateEmail_("visitReminder", booking, config, null, { actor: "Automation" });
          if (reminderSent) sheet.getRange(i + 1, 16).setValue(true);
        } catch (reminderErr) {
          appendErrorLog_("WARN", "runDailyAutomations:reminder", booking.id, reminderErr.toString(), reminderErr && reminderErr.stack ? reminderErr.stack : "");
          Logger.log("Reminder warning: " + reminderErr.toString());
        }
      }
    }

    // Catch-up: send thank-you for completed bookings if a previous send failed.
    if (
      booking.status === "completed" &&
      !booking.thankYouSent &&
      !isNaN(end.getTime())
    ) {
      var canSendThankYouCatchup = true;
      if (typeof shouldSendThankYou_ === "function") canSendThankYouCatchup = shouldSendThankYou_(config, booking.status);
      if (canSendThankYouCatchup && end.getTime() + thankYouDelayHours * 60 * 60 * 1000 <= now.getTime()) {
        try {
          var thankYouSent = sendTemplateEmail_("thankYouNote", booking, config, null, { actor: "Automation" });
          if (thankYouSent) sheet.getRange(i + 1, 17).setValue(true);
        } catch (thankYouErr) {
          appendErrorLog_("WARN", "runDailyAutomations:thankYou", booking.id, thankYouErr.toString(), thankYouErr && thankYouErr.stack ? thankYouErr.stack : "");
          Logger.log("Thank-you warning: " + thankYouErr.toString());
        }
      }
    }
  }

  try {
    sendDailyDigest_(config);
  } catch (digestErr) {
    Logger.log("Daily digest warning: " + digestErr.toString());
  }
}

/**
 * Optional once-a-day summary for admins. Disabled by default so existing
 * installations keep their previous notification volume after upgrading.
 */
function sendDailyDigest_(config) {
  if (typeof isAdminEventEnabled_ === "function" && !isAdminEventEnabled_(config, "dailyDigest")) return false;
  if (typeof isAdminEventEnabled_ !== "function" && (!config.notificationSettings || !config.notificationSettings.adminEvents || config.notificationSettings.adminEvents.dailyDigest !== true)) return false;

  var recipients = typeof getAdminRecipientEmails_ === "function"
    ? getAdminRecipientEmails_(config)
    : [String(config.contactEmail || ADMIN_EMAIL || "").trim()].filter(function (e) { return e && e.indexOf("@") !== -1; });
  if (!recipients.length) return false;

  var today = formatLocalDate_(new Date());
  try {
    var digestProps = PropertiesService.getScriptProperties();
    var digestKey = "rans:dailyDigest:" + today;
    if (digestProps.getProperty(digestKey) === "1") return false;
  } catch (digestGuardErr) {
    // continue without guard rather than skipping digest forever
  }
  var bookings = getAllBookings_();
  var todaysVisits = [];
  var pending = [];
  for (var i = 0; i < bookings.length; i++) {
    var b = bookings[i];
    if (b.visitDate === today && (b.status === "approved" || b.status === "pending")) todaysVisits.push(b);
    if (b.status === "pending") pending.push(b);
  }

  function lineFor(b) {
    return "- " + b.id + " · " + (b.visitorName || "-") + " · " +
      formatDisplayDate_(b.visitDate, config.dateFormat) + " " +
      formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + "-" +
      formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat) + " · " +
      (b.visitorCount || 0) + " orang · " + b.status;
  }

  var lines = [];
  lines.push("Ringkasan harian RAnS Booking — " + formatDisplayDate_(today, config.dateFormat));
  lines.push("");
  lines.push("Kunjungan hari ini: " + todaysVisits.length);
  for (var v = 0; v < todaysVisits.length && v < 15; v++) lines.push(lineFor(todaysVisits[v]));
  if (todaysVisits.length > 15) lines.push("- … dan " + (todaysVisits.length - 15) + " kunjungan lain");
  lines.push("");
  lines.push("Reservasi menunggu tindakan: " + pending.length);
  for (var p = 0; p < pending.length && p < 15; p++) lines.push(lineFor(pending[p]));
  if (pending.length > 15) lines.push("- … dan " + (pending.length - 15) + " reservasi lain");
  lines.push("");
  lines.push("Buka dashboard admin untuk melihat detail lengkap.");

  var subject = "[RAnS] Ringkasan Harian - " + formatDisplayDate_(today, config.dateFormat);
  var body = lines.join("\n");
  var sent = 0;
  for (var r = 0; r < recipients.length; r++) {
    try {
      GmailApp.sendEmail(recipients[r], subject, body, { name: (config.organizationName || ORG_NAME) + " (Ringkasan)" });
      sent++;
    } catch (e) {
      // continue to other recipients
    }
  }
  if (sent > 0) {
    try { PropertiesService.getScriptProperties().setProperty("rans:dailyDigest:" + today, "1"); } catch (e) {}
    appendLog_("DAILY_DIGEST", "Automation", "Daily digest sent to " + sent + " recipient(s)", "");
  }
  return sent > 0;
}

/** Removes audit/error log rows older than `securitySettings.auditRetentionDays`. */
function pruneAuditLogs_(config) {
  var sec = typeof normalizeSecuritySettings_ === "function"
    ? normalizeSecuritySettings_(config.securitySettings)
    : { auditRetentionDays: 0 };
  var days = Math.max(0, Number(sec.auditRetentionDays) || 0);
  if (days <= 0) return 0;
  var cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  var removed = pruneLogSheet_(getLogsSheet_(), cutoff) + pruneLogSheet_(getErrorLogsSheet_(), cutoff);
  if (removed > 0) appendLog_("AUDIT_PRUNE", "Automation", "Removed " + removed + " log row(s) older than " + days + " days", "");
  return removed;
}

function pruneLogSheet_(sheet, cutoffMs) {
  var data = sheet.getDataRange().getValues();
  var removed = 0;
  for (var i = data.length - 1; i >= 1; i--) {
    var value = data[i][1];
    var date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime()) || date.getTime() >= cutoffMs) continue;
    sheet.deleteRow(i + 1);
    removed++;
  }
  return removed;
}

function formatLocalDate_(date) {
  var y = date.getFullYear();
  var m = date.getMonth() + 1;
  var d = date.getDate();
  return String(y) + "-" + (m < 10 ? "0" : "") + m + "-" + (d < 10 ? "0" : "") + d;
}

/** Local calendar day for a Date or timestamp string, so date filters match the UI. */
function localDayFromValue_(value) {
  var date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return String(value || "").slice(0, 10);
  return formatLocalDate_(date);
}

/**
 * Returns newest-first audit logs with optional filters, capped for payload
 * size. Used by the admin activity-log tab in webhook mode.
 */
function getActivityLogs_(filters) {
  filters = filters || {};
  var limit = Math.min(200, Math.max(1, Math.floor(Number(filters.limit) || 100)));
  var offset = Math.max(0, Math.floor(Number(filters.offset) || 0));
  var action = String(filters.action || "").trim().toUpperCase();
  var actor = String(filters.actor || "").trim().toLowerCase();
  var search = String(filters.search || "").trim().toLowerCase();
  var from = String(filters.from || "").trim();
  var to = String(filters.to || "").trim();
  var outcomeFilter = String(filters.outcome || "").trim().toLowerCase();
  var targetTypeFilter = String(filters.targetType || "").trim().toLowerCase();
  var logs = [];
  var totalMatches = 0;

  var sheet = getLogsSheet_();
  var hasFilters = !!(action || actor || search || from || to || outcomeFilter || targetTypeFilter);
  var data;
  var fastPath = false;
  var fastTotal = 0;
  if (!hasFilters) {
    var lastRow = sheet.getLastRow();
    fastTotal = Math.max(0, lastRow - 1);
    var endRow = lastRow - offset;
    var startRow = Math.max(2, endRow - limit + 1);
    var numRows = endRow >= 2 ? (endRow - startRow + 1) : 0;
    var headerRow = sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0];
    var tailRows = numRows > 0 ? sheet.getRange(startRow, 1, numRows, sheet.getLastColumn()).getValues() : [];
    data = [headerRow].concat(tailRows);
    fastPath = true;
  } else {
    data = sheet.getDataRange().getValues();
  }

  // Header-aware column mapping (backward compatible with old 6-col layout).
  var header = (data.length > 0 && data[0]) ? data[0] : [];
  var col = {
    id: 0, timestamp: 1, action: 2, bookingId: 3, actor: 4, status: -1, details: 5,
    actorUserId: -1, actorGoogleSubjectId: -1, actorEmail: -1, actorDisplayName: -1,
    actorUsername: -1, actorRole: -1, targetType: -1, targetId: -1,
    previousValue: -1, newValue: -1, requestId: -1, outcome: -1, ipAddress: -1, userAgent: -1
  };
  var hasHeader = false;
  for (var h = 0; h < header.length; h++) {
    var label = String(header[h] == null ? "" : header[h]).trim().toLowerCase();
    if (label === "log id") { col.id = h; hasHeader = true; }
    else if (label === "timestamp") { col.timestamp = h; hasHeader = true; }
    else if (label === "action") { col.action = h; hasHeader = true; }
    else if (label === "booking id") { col.bookingId = h; hasHeader = true; }
    else if (label === "actor") { col.actor = h; hasHeader = true; }
    else if (label === "status") { col.status = h; hasHeader = true; }
    else if (label === "details" || label === "detail") { col.details = h; hasHeader = true; }
    else if (label === "actor user id") { col.actorUserId = h; }
    else if (label === "actor google subject id") { col.actorGoogleSubjectId = h; }
    else if (label === "actor email") { col.actorEmail = h; }
    else if (label === "actor display name") { col.actorDisplayName = h; }
    else if (label === "actor username") { col.actorUsername = h; }
    else if (label === "actor role") { col.actorRole = h; }
    else if (label === "target type") { col.targetType = h; }
    else if (label === "target id") { col.targetId = h; }
    else if (label === "previous value") { col.previousValue = h; }
    else if (label === "new value") { col.newValue = h; }
    else if (label === "request id") { col.requestId = h; }
    else if (label === "outcome") { col.outcome = h; }
    else if (label === "ip address") { col.ipAddress = h; }
    else if (label === "user agent") { col.userAgent = h; }
  }
  // Old 6-column rows have no Status column: [id, ts, action, bookingId, actor, details].
  if (!hasHeader && header.length <= 6) {
    col.status = -1;
    col.details = 5;
  }

  function cellAt(row, index) {
    if (index < 0 || index >= row.length) return "";
    return row[index];
  }

  // Scan newest-first (sheet is append-ordered) so we only materialize the
  // requested page while still counting total matches for pagination.
  for (var i = data.length - 1; i >= 1; i--) {
    var row = data[i];
    if (!row[col.id] && !row[col.action]) continue;
    var timestampRaw = row[col.timestamp];
    var timestamp = timestampRaw instanceof Date ? timestampRaw.toISOString() : String(timestampRaw || "");
    var day = localDayFromValue_(timestampRaw);
    var rowAction = String(row[col.action] || "");
    var rowActor = String(row[col.actor] || "");
    var bookingId = String(row[col.bookingId] || "");
    var rowStatus = col.status >= 0 ? String(row[col.status] || "") : "";
    var details = String(row[col.details] || "");
    // Guard against legacy/misaligned 6-col row read with 7-col header map.
    if (col.status >= 0 && row.length <= 6 && !rowStatus && details === "") {
      details = String(row[5] || "");
    }

    var actorUserId = String(cellAt(row, col.actorUserId) || "");
    var actorGoogleSubjectId = String(cellAt(row, col.actorGoogleSubjectId) || "");
    var actorEmail = String(cellAt(row, col.actorEmail) || "");
    var actorDisplayName = String(cellAt(row, col.actorDisplayName) || "");
    var actorUsername = String(cellAt(row, col.actorUsername) || "");
    var actorRole = String(cellAt(row, col.actorRole) || "");
    var targetType = String(cellAt(row, col.targetType) || "");
    var targetId = String(cellAt(row, col.targetId) || "");
    var previousValue = String(cellAt(row, col.previousValue) || "");
    var newValue = String(cellAt(row, col.newValue) || "");
    var requestId = String(cellAt(row, col.requestId) || "");
    var outcome = String(cellAt(row, col.outcome) || "");
    var ipAddress = String(cellAt(row, col.ipAddress) || "");
    var userAgent = String(cellAt(row, col.userAgent) || "");

    if (!fastPath) {
      if (action && rowAction.toUpperCase() !== action) continue;
      if (actor && rowActor.toLowerCase().indexOf(actor) === -1) continue;
      if (outcomeFilter && outcome.toLowerCase() !== outcomeFilter) continue;
      if (targetTypeFilter && targetType.toLowerCase() !== targetTypeFilter) continue;
      if (from && day && day < from) continue;
      if (to && day && day > to) continue;
      if (search) {
        var haystack = (
          rowAction + " " + rowActor + " " + rowStatus + " " + details + " " + bookingId + " " +
          actorEmail + " " + actorDisplayName + " " + actorUsername + " " + actorRole + " " +
          targetType + " " + targetId + " " + previousValue + " " + newValue + " " + outcome
        ).toLowerCase();
        if (haystack.indexOf(search) === -1) continue;
      }

      if (totalMatches >= offset && logs.length < limit) {
        logs.push({
          id: String(row[col.id] || ""),
          timestamp: timestamp,
          action: rowAction,
          actor: rowActor,
          status: rowStatus,
          details: details,
          bookingId: bookingId,
          actorUserId: actorUserId,
          actorGoogleSubjectId: actorGoogleSubjectId,
          actorEmail: actorEmail,
          actorDisplayName: actorDisplayName,
          actorUsername: actorUsername,
          actorRole: actorRole,
          targetType: targetType,
          targetId: targetId,
          previousValue: previousValue,
          newValue: newValue,
          requestId: requestId,
          outcome: outcome,
          ipAddress: ipAddress,
          userAgent: userAgent
        });
      }
      totalMatches++;
      continue;
    }

    // Fast path: data already contains only the requested page window.
    logs.push({
      id: String(row[col.id] || ""),
      timestamp: timestamp,
      action: rowAction,
      actor: rowActor,
      status: rowStatus,
      details: details,
      bookingId: bookingId,
      actorUserId: actorUserId,
      actorGoogleSubjectId: actorGoogleSubjectId,
      actorEmail: actorEmail,
      actorDisplayName: actorDisplayName,
      actorUsername: actorUsername,
      actorRole: actorRole,
      targetType: targetType,
      targetId: targetId,
      previousValue: previousValue,
      newValue: newValue,
      requestId: requestId,
      outcome: outcome,
      ipAddress: ipAddress,
      userAgent: userAgent
    });
  }
  return { logs: logs, total: fastPath ? fastTotal : totalMatches };
}

// Backward-compatible helper: reminder emails now use the visitReminder template.
function sendReminderEmail_(booking, config, actor) {
  sendTemplateEmail_("visitReminder", booking, config, null, { actor: actor || "Automation" });
}

/* =============================== HELPERS =============================== */

function jsonResponse_(data) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

/* ============================ AUDIT CONTEXT ============================ */

/**
 * Per-execution audit context. Apps Script serves one request per execution, so
 * a module-level value is safe and lets every appendLog_ call attribute the
 * real authenticated actor without threading a token through every helper.
 */
var ACTIVE_AUDIT_CONTEXT_ = null;

function setAuditRequestContext_(context) {
  ACTIVE_AUDIT_CONTEXT_ = context || null;
}

function getAuditRequestContext_() {
  return ACTIVE_AUDIT_CONTEXT_;
}

function resolveActorAttribution_(actorLabel, context) {
  var label = String(actorLabel || "").trim();
  var actor = context && context.actor ? context.actor : null;
  var isGenericAdmin =
    !label ||
    label === "Admin" ||
    label === "Admin (viewer)" ||
    label === "Admin (legacy)" ||
    label === "Admin (legacy viewer)";

  if (actor) {
    var display = actor.displayName || actor.email || "Admin";
    return {
      label: isGenericAdmin ? display : label,
      userId: actor.userId || "",
      googleSubjectId: actor.googleSubjectId || "",
      email: actor.email || "",
      displayName: actor.displayName || "",
      username: actor.username || "",
      role: actor.roleId || actor.roleName || ""
    };
  }

  return {
    label: label || "System",
    userId: "",
    googleSubjectId: "",
    email: "",
    displayName: label || "System",
    username: "",
    role: ""
  };
}

function outcomeFromStatus_(status, action) {
  var key = String(status || "").trim().toLowerCase();
  var act = String(action || "").toUpperCase();
  if (key === "failed" || key === "failure" || key === "error") return "failure";
  if (key === "skipped") return "skipped";
  if (key === "sent" || key === "success" || key === "ok") return "success";
  if (act.indexOf("FAILED") !== -1 || act.indexOf("DENIED") !== -1 || act.indexOf("LOCKOUT") !== -1) {
    return "failure";
  }
  return "success";
}

function stringifyLogValue_(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch (e) {
    return String(value);
  }
}

/**
 * Appends one audit row. `meta` carries structured target/change/outcome data;
 * actor identity is resolved from the authenticated request context whenever
 * the caller passes the generic "Admin" label.
 */
function appendLog_(action, actor, details, bookingId, status, meta) {
  try {
    var context = getAuditRequestContext_();
    meta = meta || {};
    var attr = resolveActorAttribution_(actor, context);
    var targetType = String(meta.targetType || (bookingId ? "booking" : ""));
    var targetId = meta.targetId != null ? String(meta.targetId) : (bookingId ? String(bookingId) : "");
    var outcome = String(meta.outcome || outcomeFromStatus_(status, action));
    getLogsSheet_().appendRow([
      "log-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      new Date().toISOString(),
      action,
      bookingId || "",
      attr.label,
      status || "",
      details,
      attr.userId,
      attr.googleSubjectId,
      attr.email,
      attr.displayName,
      attr.username,
      attr.role,
      targetType,
      targetId,
      stringifyLogValue_(meta.previousValue),
      stringifyLogValue_(meta.newValue),
      meta.requestId || (context && context.requestId) || "",
      outcome,
      meta.ipAddress || (context && context.ipAddress) || "",
      meta.userAgent || (context && context.userAgent) || ""
    ]);
  } catch (e) {
    Logger.log("appendLog_ warning: " + e.toString());
  }
}

function formatDateString(val) {
  if (val === null || val === undefined || val === "") return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, "Asia/Jakarta", "yyyy-MM-dd");
  }
  var str = String(val);
  var iso = str.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[1] + "-" + iso[2] + "-" + iso[3];
  var parsed = new Date(str);
  if (!isNaN(parsed.getTime()) && str.length > 10) {
    return Utilities.formatDate(parsed, "Asia/Jakarta", "yyyy-MM-dd");
  }
  return str.substring(0, 10);
}

function formatTimeString(val) {
  if (val === null || val === undefined || val === "") return "";
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, "Asia/Jakarta", "HH:mm");
  }
  var str = String(val).trim();
  var match = str.match(/(\d{1,2}):(\d{2})/);
  if (match) return pad2_(match[1]) + ":" + match[2];
  return str.substring(0, 5);
}

/**
 * Formats a stored HH:mm time using the admin-selected display pattern.
 * Storage stays HH:mm; only the rendered text changes.
 */
function formatTimeForDisplay_(time, format) {
  var match = String(time || "").match(/^(\d{1,2}):(\d{2})/);
  if (!match) return String(time || "");

  var hours = Number(match[1]);
  var minutes = match[2];
  if (isNaN(hours) || hours > 23) return String(time || "");

  if (format === "HH.mm") return pad2_(hours) + "." + minutes;
  if (format === "h:mm A") {
    var period = hours < 12 ? "AM" : "PM";
    var hour12 = hours % 12 || 12;
    return hour12 + ":" + minutes + " " + period;
  }
  return pad2_(hours) + ":" + minutes;
}

/**
 * Formats an ISO date for display using the admin-selected pattern.
 * Storage stays ISO; only the rendered text changes.
 */
function formatDisplayDate_(dateStr, format) {
  var parts = String(dateStr || "").split("-");
  if (parts.length !== 3) return dateStr || "";

  var year = Number(parts[0]);
  var month = Number(parts[1]) - 1;
  var day = Number(parts[2]);
  var date = new Date(year, month, day);
  if (isNaN(date.getTime()) || date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
    return dateStr || "";
  }

  var pattern = normalizeDateFormat_(format);
  return pattern.replace(/dddd|YYYY|MMMM|MMM|MM|DD|D/g, function (token) {
    if (token === "dddd") return DAY_NAMES_ID[date.getDay()];
    if (token === "YYYY") return String(year);
    if (token === "MMMM") return MONTH_NAMES_ID[month];
    if (token === "MMM") return SHORT_MONTH_NAMES_ID[month];
    if (token === "MM") return pad2_(month + 1);
    if (token === "DD") return pad2_(day);
    return String(day);
  });
}

function formatDateHuman_(dateStr) {
  return formatDisplayDate_(dateStr, "D MMMM YYYY");
}

function toIsoString_(val) {
  if (Object.prototype.toString.call(val) === "[object Date]" && !isNaN(val.getTime())) {
    return val.toISOString();
  }
  var parsed = new Date(val);
  if (!isNaN(parsed.getTime())) return parsed.toISOString();
  return new Date().toISOString();
}

function parseDateTime_(dateStr, timeStr) {
  // Treat booking times as WIB (UTC+7) so comparisons/triggers are timezone-safe.
  return new Date(String(dateStr || "") + "T" + String(timeStr || "") + ":00+07:00");
}

function timeToMinutes_(time) {
  var parts = String(time || "").split(":");
  if (parts.length !== 2) return NaN;
  var hours = Number(parts[0]);
  var minutes = Number(parts[1]);
  if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return NaN;
  return hours * 60 + minutes;
}

function minutesToTime_(totalMinutes) {
  var hours = Math.floor(totalMinutes / 60);
  var minutes = totalMinutes % 60;
  return pad2_(hours) + ":" + pad2_(minutes);
}

function pad2_(value) {
  return String(value).padStart(2, "0");
}

function isTruthy_(value) {
  if (value === true) return true;
  return String(value || "").toLowerCase() === "true";
}
