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

var ADMIN_EMAIL = "optikalbahari@gmail.com";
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
  "location": "Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah, Indonesia 50115",
  "contactPhone": "0812-2605-7151",
  "contactEmail": "optikalbahari@gmail.com",
  "slotIntervalMinutes": 60,
  "dateFormat": "D MMMM YYYY",
  "timeFormat": "HH:mm",
  "operatingHoursStart": "09:00",
  "operatingHoursEnd": "19:30",
  "breakStartTime": "11:00",
  "breakEndTime": "13:00",
  "timeSlotBlockers": [
    {
      "id": "istirahat-balita",
      "label": "Istirahat & Makan Siang Balita",
      "startTime": "11:00",
      "endTime": "13:00"
    }
  ],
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
  "maxVisitorsPerSlot": 10,
  "maxVisitorsPerDay": 25,
  "leadTimeHours": 12,
  "maxBookingAdvanceDays": 90,
  "googleSheetWebhookUrl": "",
  "googleSheetId": "",
  "emailNotificationAdmin": true,
  "emailNotificationVisitor": true,
  "reminderLeadHours": 24,
  "thankYouDelayHours": 4,
  "blockedDates": [],
  "recurringBlockedDates": [],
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
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Konfirmasi Persetujuan Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style=\"color:#9d174d;\">RESMI DISETUJUI</strong>.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Jadwal Kunjungan Anda</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n                <li><strong>Google Maps:</strong><a href=\"https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Rumah Anak Surga Semarang</a></li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 6px;font-weight:700;color:#0f172a;\">Panduan &amp; Etika Kunjungan</p>\n              <ol style=\"margin:0;padding-left:18px;color:#475569;\">\n                <li style=\"margin:0 0 6px;\">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>\n                <li style=\"margin:0 0 6px;\">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>\n                <li style=\"margin:0;\">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>\n              </ol>\n            </div>\n            <p style=\"margin:0 0 12px;\">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p><br />\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "approvalNotification": {
      "subject": "[RAnS] Kunjungan Anda Telah DISETUJUI & TERJADWAL - {{bookingId}}",
      "description": "Dikirim saat pengurus menyetujui jadwal permohonan kunjungan.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Konfirmasi Persetujuan Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style=\"color:#9d174d;\">RESMI DISETUJUI</strong>.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Jadwal Kunjungan Anda</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n                <li><strong>Google Maps:</strong><a href=\"https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Rumah Anak Surga Semarang</a></li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 6px;font-weight:700;color:#0f172a;\">Panduan &amp; Etika Kunjungan</p>\n              <ol style=\"margin:0;padding-left:18px;color:#475569;\">\n                <li style=\"margin:0 0 6px;\">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>\n                <li style=\"margin:0 0 6px;\">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>\n                <li style=\"margin:0;\">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>\n              </ol>\n            </div>\n            <p style=\"margin:0 0 12px;\">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p><br />\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "scheduleChange": {
      "subject": "[RAnS] Perubahan Jadwal Kunjungan - {{bookingId}}",
      "description": "Dikirim saat pengurus mengubah tanggal/jam reservasi yang masih menunggu konfirmasi.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Perubahan Jadwal Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Jadwal reservasi kunjungan Anda (status: <strong>Menunggu Konfirmasi</strong>) telah diperbarui oleh pengurus. Berikut detail perubahannya:</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Detail Perubahan Jadwal</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Jadwal Sebelumnya:</strong> {{previousVisitDate}} · {{previousTimeSlot}} WIB</li>\n                <li><strong>Jadwal Baru:</strong> {{visitDate}} · {{timeSlot}} WIB</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n              </ul>\n            </div>\n            <p style=\"margin:0 0 12px;\">Reservasi Anda masih menunggu persetujuan. Jika jadwal baru ini sudah sesuai, Anda tidak perlu melakukan tindakan apa pun. Jika ada pertanyaan atau perlu penyesuaian, silakan hubungi pengurus.</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "rejectionNotification": {
      "subject": "[RAnS] Informasi Permohonan Kunjungan - {{bookingId}}",
      "description": "Dikirim saat pengurus belum dapat menyetujui jadwal permohonan kunjungan.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Informasi Permohonan Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Terima kasih atas niat baik dan kepedulian Anda untuk berkunjung ke Rumah Anak Surga Semarang. Mohon maaf, saat ini kami belum dapat menyetujui permohonan kunjungan Anda.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Rincian Permohonan</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Tanggal Kunjungan:</strong> {{visitDate}}</li>\n                <li><strong>Waktu:</strong> {{timeSlot}} WIB</li>\n                <li><strong>Jumlah Pengunjung:</strong> {{visitorCount}} orang</li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0;font-weight:700;color:#0f172a;\">Alasan/Catatan Pengurus</p>\n              <p style=\"margin:6px 0 0;color:#475569;\">{{adminNotes}}</p>\n            </div>\n            <p style=\"margin:0 0 12px;\">Anda dapat mengajukan jadwal alternatif melalui formulir reservasi atau menghubungi kami untuk informasi lebih lanjut.</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n      <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hormat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n          <div style=\"font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n          </div>\n        </div>\n      </div>"
    },
    "visitReminder": {
      "subject": "[RAnS] Pengingat Kunjungan - {{bookingId}} ({{visitDate}})",
      "description": "Dikirim otomatis sebagai pengingat sebelum jadwal kunjungan yang telah disetujui.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Pengingat Jadwal Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Ini pengingat ramah bahwa kunjungan Anda ke Rumah Anak Surga Semarang sudah semakin dekat. Kami menantikan kehadiran dan silaturahmi Anda bersama adik-adik.</p>\n            <div style=\"background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 8px;font-weight:700;color:#9d174d;\">Detail Kunjungan Anda</p>\n              <ul style=\"margin:0;padding-left:18px;\">\n                <li><strong>Kode Booking:</strong> {{bookingId}}</li>\n                <li><strong>Tanggal:</strong> {{visitDate}}</li>\n                <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>\n                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>\n                <li><strong>Lokasi:</strong> {{orgAddress}}</li>\n                <li><strong>Google Maps:</strong><a href=\"https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Rumah Anak Surga Semarang</a></li>\n              </ul>\n            </div>\n            <div style=\"background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;\">\n              <p style=\"margin:0 0 6px;font-weight:700;color:#0f172a;\">Pengingat Singkat</p>\n              <ol style=\"margin:0;padding-left:18px;color:#475569;\">\n                <li style=\"margin:0 0 6px;\">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>\n                <li style=\"margin:0 0 6px;\">Pastikan Anda dalam kondisi sehat (tidak flu/demam) dan menjaga kebersihan tangan saat berinteraksi dengan adik-adik.</li>\n                <li style=\"margin:0;\">Jika ada perubahan rencana, mohon kabari kami agar jadwal dapat kami sesuaikan.</li>\n              </ol>\n            </div>\n            <p style=\"margin:0 0 12px;\">Terima kasih atas perhatian dan niat baik Anda. Sampai jumpa di Rumah Anak Surga Semarang!</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>\n          </div>\n          <div style=\"padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;\">\n            <p style=\"margin:0 0 10px;white-space:pre-line;\">Salam hangat,\n      Pengurus Yayasan Rumah Anak Surga Semarang</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\" />\n            <p style=\"margin:0 0 12px;color:#64748b;\">\n              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n            </p>\n            <p style=\"margin:0 0 14px;\">\n              <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n            </p>\n            <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n            <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n            <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n              {{orgName}}<br/>\n              {{orgAddress}}<br/>\n              WhatsApp: {{orgPhone}}\n            </p>\n          </div>\n        </div>\n      </div>"
    },
    "thankYouNote": {
      "subject": "[RAnS] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - {{bookingId}}",
      "description": "Dikirim setelah kunjungan selesai dilaksanakan sebagai apresiasi dan doa.",
      "body": "<div style=\"margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;\">\n        <div style=\"max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;\">\n          <div style=\"background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;\">\n            <p style=\"margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;\">Rumah Anak Surga Semarang</p>\n            <h2 style=\"margin:0;font-size:20px;line-height:1.3;\">Ucapan Terima Kasih Kunjungan</h2>\n          </div>\n          <div style=\"padding:24px;font-size:14px;line-height:1.7;\">\n            <p style=\"margin:0 0 12px;\">Halo <strong>{{visitorName}}</strong>,</p>\n            <p style=\"margin:0 0 16px;\">Alhamdulillah, terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda ke Rumah Anak Surga Semarang pada {{visitDate}}.</p>\n            <p style=\"margin:0 0 16px;\">Kehadiran, senyuman, serta kehangatan kasih yang Anda berikan sangat berarti bagi kebahagiaan dan tumbuh kembang adik-adik bayi &amp; balita di sini.</p>\n            <p style=\"margin:0 0 16px;\">Kebaikan dan kepedulian Anda adalah pelita harapan bagi mereka. Semoga Allah SWT membalas segala ketulusan, waktu, serta donasi yang telah Anda salurkan dengan kesehatan, keberkahan rizki, dan kebahagiaan berlimpah untuk Anda dan sekeluarga.</p>\n            <p style=\"margin:0 0 16px;\">Pintu silaturahmi Rumah Anak Surga selalu terbuka untuk Anda.</p>\n            <p style=\"margin:0 0 12px;white-space:pre-line;\">Dengan penuh rasa syukur,\n      Keluarga Besar &amp; Adik-Adik Rumah Anak Surga Semarang</p>\n            <p style=\"margin:0;\">Kontak WhatsApp Pengurus: {{orgPhone}}<br>Alamat Panti: {{orgAddress}}</p>\n            <hr style=\"border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;\">\n            <div style=\"font-size:13px;line-height:1.7;color:#334155;\">\n              <p style=\"margin:0 0 12px;color:#64748b;\">\n                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.\n              </p>\n              <p style=\"margin:0 0 14px;\">\n                <a href=\"https://rumahanaksurga.com\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;\">Kunjungi Website Resmi</a>\n              </p>\n              <p style=\"margin:0 0 8px;font-size:12px;color:#64748b;\">Ikuti media sosial kami:</p>\n              <p style=\"margin:0;font-size:12px;line-height:1.8;\"><a href=\"https://www.instagram.com/rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Instagram</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.tiktok.com/@rumahanaksurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">TikTok</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.youtube.com/@RumahAnakSurga\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">YouTube</a><span style=\"color:#cbd5e1;\">•</span><a href=\"https://www.facebook.com/rumahanaksurga/?locale=id_ID\" target=\"_blank\" rel=\"noreferrer\" style=\"display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;\">Facebook</a></p>\n              <p style=\"margin:14px 0 0;font-size:12px;color:#94a3b8;\">\n                {{orgName}}<br>\n                {{orgAddress}}<br>\n                WhatsApp: {{orgPhone}}\n              </p>\n            </div>\n          </div>\n        </div>\n      </div>"
    }
  }
};

var APP_VERSION = "2.2.0";
var SCRIPT_BUILD_ID = "rans-gas-2026-11-20.1";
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
    completionMode: typeof autoCompleteExpiredBookings_ === "function"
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
var SESSION_CACHE_PREFIX = "rans_admin_session_";
var SESSION_TTL_SECONDS = 6 * 60 * 60;
var BOOKING_SHEET_NAME = "Bookings";
var SETTINGS_SHEET_NAME = "Settings";
var LOGS_SHEET_NAME = "ActivityLogs";
var ERROR_LOGS_SHEET_NAME = "ErrorLogs";
var LOGIN_ATTEMPT_CACHE_PREFIX = "rans_login_attempt_";
var LOGIN_LOCKOUT_CACHE_PREFIX = "rans_login_lockout_";
var MAX_LOGIN_ATTEMPTS = 5;
var LOGIN_LOCKOUT_SECONDS = 15 * 60;
var BOOKING_HEADERS = [
  "Booking ID", "Timestamp", "Nama Pengunjung", "Email", "WhatsApp",
  "Organisasi / Komunitas", "Tanggal Kunjungan", "Jam Mulai", "Jam Selesai",
  "Jumlah Pengunjung", "Tujuan Kunjungan", "Catatan / Donasi", "Status",
  "Admin Notes", "Kode Konfirmasi", "Reminder Sent", "Thank You Sent"
];
var VALID_STATUSES = ["pending", "approved", "declined", "completed", "cancelled"];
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
    normalized.push({
      id: id,
      label: label || id,
      description: String(item.description || "").trim()
    });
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
  }
  return sheet;
}

function getBookingSheet_() {
  return getOrCreateSheet_(BOOKING_SHEET_NAME, BOOKING_HEADERS);
}

function getSettingsSheet_() {
  return getOrCreateSheet_(SETTINGS_SHEET_NAME, ["Key", "Value", "Description", "Last Updated"]);
}

function getLogsSheet_() {
  return getOrCreateSheet_(LOGS_SHEET_NAME, ["Log ID", "Timestamp", "Action", "Booking ID", "Actor", "Details"]);
}

function getErrorLogsSheet_() {
  return getOrCreateSheet_(ERROR_LOGS_SHEET_NAME, ["Log ID", "Timestamp", "Severity", "Action", "Booking ID", "Message", "Stack"]);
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
 * daily trigger and admin access key.
 */
function initialSetup() {
  var ss = getSpreadsheet();
  getBookingSheet_();
  getSettingsSheet_();
  getLogsSheet_();
  getErrorLogsSheet_();
  ensureAdminKey_();
  try {
    setupDailyTrigger();
  } catch (e) {
    Logger.log("Trigger setup info: " + e.toString());
  }
  appendLog_("INIT", "Admin", "Spreadsheet initialized: " + ss.getName(), "");
  Logger.log("Setup Rumah Anak Surga selesai. Gunakan fungsi showAdminKey untuk melihat kunci admin.");
}

function testRun() {
  Logger.log("Memulai test run Rumah Anak Surga...");
  initialSetup();
  Logger.log("Test run BERHASIL! Struktur sheet dan kunci admin siap digunakan.");
}

/** Logs the admin access key so the deployer can copy it into the dashboard. */
function showAdminKey() {
  Logger.log("ADMIN_KEY: " + getAdminKey_());
  return getAdminKey_();
}

/**
 * Rotates the admin key to a new UUID, emails the new key to the admin, and
 * invalidates all existing sessions. Run from the GAS editor when the key may
 * have been compromised or needs periodic refresh.
 */
function rotateAdminKey() {
  var props = PropertiesService.getScriptProperties();
  var newKey = Utilities.getUuid().replace(/-/g, "").substring(0, 24);
  props.setProperty(ADMIN_KEY_PROPERTY, newKey);
  Logger.log("ADMIN_KEY rotacionado (novo): " + newKey);
  appendLog_("KEY_ROTATION", "Admin", "Admin key rotated via rotateAdminKey()", "");
  try {
    var config = getSystemConfig_();
    var adminEmail = config.contactEmail || ADMIN_EMAIL;
    GmailApp.sendEmail(
      adminEmail,
      "[RAnS] Admin Key Diperbarui - Simpan Key Baru Ini",
      "Halo Admin,\n\nAdmin key untuk Dashboard RAnS Booking telah diperbarui.\n\n" +
      "KEY BARU: " + newKey + "\n\n" +
      "Salin key ini ke Dashboard Admin -> Koneksi -> Admin Key.\n\n" +
      "Jika Anda tidak meminta perubahan ini, hubungi pengelola segera.",
      { name: "RAnS System" }
    );
  } catch (emailErr) {
    Logger.log("rotateAdminKey: gagal kirim email - " + emailErr.toString());
  }
  return newKey;
}

function ensureAdminKey_() {
  var key = getAdminKey_();
  Logger.log("ADMIN_KEY aktif: " + key);
  return key;
}

function getAdminKey_() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty(ADMIN_KEY_PROPERTY);
  if (!key) {
    key = Utilities.getUuid().replace(/-/g, "").substring(0, 24);
    props.setProperty(ADMIN_KEY_PROPERTY, key);
    Logger.log("ADMIN_KEY baru dibuat: " + key);
  }
  return key;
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
 * Public config excludes deployment internals and email templates. The client
 * already knows its own webhook URL; admin-only calls return the full config.
 */
function getPublicConfig_() {
  var config = getSystemConfig_();
  var safe = {};
  for (var key in config) {
    if (!Object.prototype.hasOwnProperty.call(config, key)) continue;
    if (key === "googleSheetId" || key === "googleSheetWebhookUrl" || key === "emailTemplates") continue;
    safe[key] = config[key];
  }
  return safe;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    locked = lock.tryLock(15000);
  } catch (lockErr) {
    locked = false;
  }
  if (!locked) {
    return jsonResponse_({ success: false, error: "Server sedang sibuk. Silakan coba lagi." });
  }

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ success: false, error: "Tidak ada payload data yang diterima" });
    }

    var payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse_({ success: false, error: "Format JSON payload tidak valid" });
    }

    var action = String(payload.action || "");

    if (action === "ping_test") return handlePing_();
    if (action === "admin_login") return handleAdminLogin_(payload);
    if (action === "admin_logout") return handleAdminLogout_(payload);
    if (action === "get_admin_data") return handleGetAdminData_(payload);
    if (action === "save_config") return handleSaveConfig_(payload);
    if (action === "create_booking") return handleCreateBooking_(payload);
    if (action === "admin_create_booking") return handleAdminCreateBooking_(payload);
    if (action === "update_status") return handleUpdateStatus_(payload);
    if (action === "update_booking_schedule") return handleUpdateBookingSchedule_(payload);
    if (action === "send_test_email") return handleSendTestEmail_(payload);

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

function handlePing_() {
  var ss = getSpreadsheet();
  return jsonResponse_({
    success: true,
    message: "Pong! Google Apps Script webhook aktif dan merespons normal.",
    spreadsheetName: ss.getName(),
    version: APP_VERSION,
    buildId: SCRIPT_BUILD_ID,
    capabilities: getScriptCapabilities_(),
    timestamp: new Date().toISOString()
  });
}

function handleAdminLogin_(payload) {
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
  if (!key || key !== expected) {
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
  var token = createSession_();
  appendLog_("ADMIN_LOGIN", "Admin", "Admin login successful", "");
  return jsonResponse_({ success: true, token: token, expiresInSeconds: SESSION_TTL_SECONDS });
}

function handleAdminLogout_(payload) {
  var token = getSessionToken_(payload);
  if (token) {
    CacheService.getScriptCache().remove(SESSION_CACHE_PREFIX + token);
  }
  return jsonResponse_({ success: true });
}

function handleGetAdminData_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
  try {
    autoCompleteExpiredBookings_(getSystemConfig_());
  } catch (autoErr) {
    appendErrorLog_("WARN", "handleGetAdminData_:autoComplete", "", autoErr.toString(), autoErr && autoErr.stack ? autoErr.stack : "");
  }
  return jsonResponse_({
    success: true,
    version: APP_VERSION,
    config: getSystemConfig_(),
    bookings: getAllBookings_()
  });
}

function handleSaveConfig_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();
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
  appendLog_("CONFIG_UPDATE", "Admin", "Configuration saved from dashboard", "");
  return jsonResponse_({ success: true, config: persisted, savedAt: saved.updatedAt, verified: true });
}

function handleCreateBooking_(payload) {
  var config = getSystemConfig_();
  var result = buildValidatedBooking_(payload.booking || {}, { actor: "public", config: config, bookingsList: getAllBookings_() });
  if (!result.ok) {
    return jsonResponse_({ success: false, error: result.error });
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

  try {
    if (config.emailNotificationVisitor) {
      if (booking.status === "approved") {
        sendTemplateEmail_("approvalNotification", booking, config);
      } else {
        sendTemplateEmail_("pendingRegistration", booking, config);
      }
    }
    if (config.emailNotificationAdmin) {
      sendAdminBookingNotification_(booking, config);
    }
    if (booking.status === "approved") {
      createCalendarEvent_(booking);
    }
    appendLog_("BOOKING_CREATE", "Public", "New booking from " + booking.visitorName + " for " + booking.visitDate, booking.id);
  } catch (notifyErr) {
    appendErrorLog_("WARN", "handleCreateBooking_:notify", booking.id, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
    Logger.log("Notification warning (booking saved): " + notifyErr.toString());
  }

  return jsonResponse_({
    success: true,
    booking: booking,
    message: booking.status === "approved"
      ? "Kunjungan Anda otomatis terkonfirmasi."
      : "Permohonan kunjungan diterima dan menunggu persetujuan admin."
  });
}

function handleAdminCreateBooking_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();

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
    if (config.emailNotificationVisitor) {
      if (booking.status === "approved") {
        sendTemplateEmail_("approvalNotification", booking, config);
      } else {
        sendTemplateEmail_("pendingRegistration", booking, config);
      }
    }
    if (config.emailNotificationAdmin) {
      sendAdminBookingNotification_(booking, config);
    }
    if (booking.status === "approved") {
      createCalendarEvent_(booking);
    }
    appendLog_("BOOKING_CREATE", "Admin", "Manual booking created for " + booking.visitorName + " on " + booking.visitDate, booking.id);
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
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();

  var targetId = String(payload.bookingId || "").trim();
  var newStatus = String(payload.status || "").trim();
  var adminNotes = payload.adminNotes === undefined ? undefined : String(payload.adminNotes);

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

    sheet.getRange(i + 1, 13).setValue(newStatus);
    if (adminNotes !== undefined) {
      sheet.getRange(i + 1, 14).setValue(adminNotes);
    }
    data[i][12] = newStatus;
    if (adminNotes !== undefined) data[i][13] = adminNotes;

    var updated = rowToBooking_(data[i]);
    var config = getSystemConfig_();

    try {
      if (newStatus === "approved") {
        if (config.emailNotificationVisitor) sendTemplateEmail_("approvalNotification", updated, config);
        createCalendarEvent_(updated);
      } else if (newStatus === "completed") {
        if (config.emailNotificationVisitor) sendTemplateEmail_("thankYouNote", updated, config);
        if (config.emailNotificationVisitor) {
          sheet.getRange(i + 1, 17).setValue(true);
          updated.thankYouSent = true;
        }
      } else if (newStatus === "declined") {
        if (config.emailNotificationVisitor) {
          if (!updated.adminNotes && adminNotes) updated.adminNotes = adminNotes;
          sendTemplateEmail_("rejectionNotification", updated, config);
        }
      }
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateStatus_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Notification warning (status updated): " + notifyErr.toString());
    }

    appendLog_("STATUS_CHANGE", "Admin", "Booking " + targetId + " -> " + newStatus, targetId);
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}

function handleUpdateBookingSchedule_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();

  var config = getSystemConfig_();
  if (config.allowPendingScheduleEdit !== true) {
    return jsonResponse_({ success: false, error: "Pengubahan jadwal reservasi menunggu tidak diaktifkan." });
  }

  var targetId = String(payload.bookingId || "").trim();
  var visitDate = String(payload.visitDate || "").trim();
  var timeSlotStart = String(payload.timeSlotStart || "").trim();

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
    if (booking.status !== "pending") {
      return jsonResponse_({ success: false, error: "Hanya reservasi berstatus Menunggu yang dapat diubah jadwalnya." });
    }

    var allBookings = getAllBookings_();
    var bookingsExcludingTarget = [];
    for (var j = 0; j < allBookings.length; j++) {
      if (allBookings[j].id !== targetId) bookingsExcludingTarget.push(allBookings[j]);
    }

    var slots = generateSlotsForDate_(visitDate, config, bookingsExcludingTarget, { actor: "admin" });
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

    var visitorCount = Number(booking.visitorCount) || 1;
    var policies = normalizeOperationPolicies_(config.operationPolicies);
    var blockedSlotApplied = selectedSlot.overridesApplied && selectedSlot.overridesApplied.blockedSlot === true;
    var maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
    var maxPerDay = Number(config.maxVisitorsPerDay) || 25;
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
      if (config.emailNotificationVisitor) {
        sendScheduleChangeEmail_(updated, previousVisitDate, previousStart, previousEnd, config);
      }
    } catch (notifyErr) {
      appendErrorLog_("WARN", "handleUpdateBookingSchedule_:notify", targetId, notifyErr.toString(), notifyErr && notifyErr.stack ? notifyErr.stack : "");
      Logger.log("Schedule change notification warning: " + notifyErr.toString());
    }

    appendLog_("SCHEDULE_CHANGE", "Admin", "Booking " + targetId + " schedule changed from " + previousVisitDate + " " + previousStart + "-" + previousEnd + " to " + visitDate + " " + selectedSlot.start + "-" + selectedSlot.end, targetId);
    return jsonResponse_({ success: true, booking: updated });
  }

  return jsonResponse_({ success: false, error: "ID Booking tidak ditemukan di spreadsheet." });
}

/* ================================ AUTH ================================= */

function createSession_() {
  var token = Utilities.getUuid().replace(/-/g, "");
  CacheService.getScriptCache().put(SESSION_CACHE_PREFIX + token, "1", SESSION_TTL_SECONDS);
  return token;
}

function getSessionToken_(payload) {
  if (!payload) return "";
  return String(payload.token || payload.sessionToken || "");
}

function isValidSession_(token) {
  if (!token) return false;
  return CacheService.getScriptCache().get(SESSION_CACHE_PREFIX + token) === "1";
}

function authRequired_() {
  return jsonResponse_({
    success: false,
    code: "AUTH_REQUIRED",
    error: "Sesi admin tidak valid atau sudah kedaluwarsa. Silakan masuk kembali."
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
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.operatingHoursByDay = normalizeOperatingHoursByDay_(merged.operatingHoursByDay);
  merged.recurringBlockedDates = normalizeRecurringBlockedDates_(merged.recurringBlockedDates);
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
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

  return storable;
}

function saveSystemConfig_(config) {
  var merged = mergeConfig_(DEFAULT_CONFIG, config || {});
  merged.operatingDays = normalizeOperatingDays_(merged.operatingDays);
  merged.visitPurposes = normalizeVisitPurposes_(merged.visitPurposes);
  merged.timeSlotBlockers = normalizeTimeSlotBlockers_(merged.timeSlotBlockers, merged.breakStartTime, merged.breakEndTime);
  var primaryBlocker = merged.timeSlotBlockers[0];
  if (primaryBlocker) {
    merged.breakStartTime = primaryBlocker.startTime;
    merged.breakEndTime = primaryBlocker.endTime;
  }
  merged.operationPolicies = normalizeOperationPolicies_(merged.operationPolicies);
  merged.completionMode = normalizeCompletionMode_(merged.completionMode);
  merged.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(merged.maxBookingAdvanceDays);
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

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "rejectionNotification", "visitReminder", "thankYouNote"];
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

function normalizeBookingCodePrefix_(value) {
  var prefix = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return prefix || "RANS";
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

  var templateKeys = ["pendingRegistration", "approvalNotification", "scheduleChange", "rejectionNotification", "visitReminder", "thankYouNote"];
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
  result.bookingCodePrefix = normalizeBookingCodePrefix_(override.bookingCodePrefix || base.bookingCodePrefix);
  result.allowPendingScheduleEdit = override.allowPendingScheduleEdit === true || override.allowPendingScheduleEdit === "true";
  result.completionMode = normalizeCompletionMode_(override.completionMode != null ? override.completionMode : base.completionMode);
  result.maxBookingAdvanceDays = normalizeMaxBookingAdvanceDays_(override.maxBookingAdvanceDays != null ? override.maxBookingAdvanceDays : base.maxBookingAdvanceDays);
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
  result.recurringBlockedDates = normalizeRecurringBlockedDates_(
    overrideHasRecurring ? override.recurringBlockedDates : (baseHasRecurring ? base.recurringBlockedDates : [])
  );
  result.visitPurposes = Array.isArray(override.visitPurposes)
    ? normalizeVisitPurposes_(override.visitPurposes)
    : (Array.isArray(base.visitPurposes) ? normalizeVisitPurposes_(base.visitPurposes) : normalizeVisitPurposes_([]));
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

  result.operationPolicies = normalizeOperationPolicies_(override.operationPolicies || base.operationPolicies);

  return result;
}

/* ============================== BOOKINGS =============================== */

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
  return getAllBookings_().map(function (b) {
    return {
      id: b.id,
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
  return merged;
}

function buildValidatedBooking_(input, options) {
  options = options || {};
  var actor = options.actor === "admin" ? "admin" : "public";
  var config = options.config || getSystemConfig_();
  var allBookings = options.bookingsList || getAllBookings_();
  var policies = normalizeOperationPolicies_(config.operationPolicies);

  var b = input || {};
  var name = String(b.visitorName || "").trim();
  var email = String(b.email || "").trim().toLowerCase();
  var whatsapp = String(b.whatsapp || "").trim();
  var phoneDigits = whatsapp.replace(/\D/g, "");
  var visitDate = String(b.visitDate || "").trim();
  var timeSlotStart = String(b.timeSlotStart || "").trim();
  var timeSlotEnd = String(b.timeSlotEnd || "").trim();
  var visitorCount = Math.floor(Number(b.visitorCount) || 1);
  var purpose = String(b.purpose || "silaturahmi").trim();
  var donationNotes = String(b.donationNotes || "").trim();
  var organization = String(b.organization || "").trim();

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

  var validPurposes = getValidPurposes_(config);
  if (validPurposes.indexOf(purpose) === -1) {
    purpose = validPurposes.indexOf("other") !== -1 ? "other" : (validPurposes[0] || "other");
  }

  var maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  var maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  var allowSlotOverMax = actor === "admin" && policies.slotCapacityOverride.allowAdmin;
  if (visitorCount < 1) {
    return { ok: false, error: "Jumlah pengunjung minimal 1 orang." };
  }
  if (!allowSlotOverMax && visitorCount > maxPerSlot) {
    return { ok: false, error: "Jumlah pengunjung harus antara 1 dan " + maxPerSlot + " orang." };
  }

  var slots = generateSlotsForDate_(visitDate, config, allBookings, { actor: actor });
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
    slotUsed + visitorCount <= maxPerSlot ||
    (blockedSlotApplied && policies.blockedSlotOverride.enforceSlotCapacity === false) ||
    (actor === "admin" && policies.slotCapacityOverride.allowAdmin);
  if (!slotCapAllowed) {
    var remainingSlot = Math.max(0, maxPerSlot - slotUsed);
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

  var requestedId = String(b.id || "").trim();
  var prefix = normalizeBookingCodePrefix_(config.bookingCodePrefix);
  var prefixPattern = new RegExp("^" + prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "-[A-Za-z0-9-]{4,48}$");
  var legacyPattern = /^RANS-[A-Za-z0-9-]{4,48}$/;
  var bookingId = (prefixPattern.test(requestedId) || legacyPattern.test(requestedId))
    ? requestedId
    : generateBookingId_(config);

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
      status: config.approvalMode === "auto_confirm" ? "approved" : "pending",
      adminNotes: "",
      reminderSent: false,
      thankYouSent: false,
      confirmationCode: "KNF-" + String(Math.floor(10000 + Math.random() * 90000))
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
    Boolean(b.thankYouSent)
  ];
}

function rowToBooking_(row) {
  return {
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
  var policies = normalizeOperationPolicies_(config.operationPolicies);
  var blockedPolicy = policies.blockedSlotOverride;

  var partsForDow = String(dateStr || "").split("-");
  var dowForHours = -1;
  if (partsForDow.length === 3) {
    var dForHours = new Date(Number(partsForDow[0]), Number(partsForDow[1]) - 1, Number(partsForDow[2]));
    if (!isNaN(dForHours.getTime())) dowForHours = dForHours.getDay();
  }
  var effectiveHours = dowForHours >= 0
    ? getEffectiveOperatingHoursForDay_(dowForHours, config)
    : { start: config.operatingHoursStart || "09:00", end: config.operatingHoursEnd || "16:30" };
  var startMinutes = timeToMinutes_(effectiveHours.start || config.operatingHoursStart || "09:00");
  var endMinutes = timeToMinutes_(effectiveHours.end || config.operatingHoursEnd || "16:30");
  var blockers = normalizeTimeSlotBlockers_(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime);
  var interval = Number(config.slotIntervalMinutes) || 60;
  if (isNaN(startMinutes) || isNaN(endMinutes) || interval <= 0 || startMinutes >= endMinutes) {
    return slots;
  }

  var globalState = getGlobalAvailability_(dateStr, config);
  var activeForDate = [];
  for (var i = 0; i < bookings.length; i++) {
    var booking = bookings[i];
    if (booking.visitDate === dateStr && (booking.status === "approved" || booking.status === "pending")) {
      activeForDate.push(booking);
    }
  }

  var maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  var maxPerDay = Number(config.maxVisitorsPerDay) || 25;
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
      formatted: startStr + " - " + endStr + " WIB",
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

function getGlobalAvailability_(dateStr, config) {
  var today = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
  var parts = String(dateStr || "").split("-");
  var dow = -1;
  if (parts.length === 3) {
    var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!isNaN(date.getTime())) dow = date.getDay();
  }

  var operatingDays = normalizeOperatingDays_(config.operatingDays);
  var blockedDates = Array.isArray(config.blockedDates) ? config.blockedDates : [];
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
  if (!isClosedDay) {
    recurringBlocked = findRecurringBlockedDate_(dateStr, config.recurringBlockedDates);
  }

  if (isPast) return { available: false, reason: "Tanggal sudah lewat" };
  if (isClosedDay) return { available: false, reason: "Hari ini panti tutup untuk kunjungan publik" };
  if (blocked) {
    return {
      available: false,
      reason: blocked.reason ? "Tanggal ditutup: " + blocked.reason : "Tanggal ditutup untuk agenda internal"
    };
  }
  if (recurringBlocked) {
    return {
      available: false,
      reason: recurringBlocked.reason ? "Tanggal ditutup: " + recurringBlocked.reason : "Tanggal ditutup untuk agenda internal"
    };
  }
  return { available: true, reason: "" };
}

/* ================================ EMAIL ================================ */

function buildTemplateVars_(b, config, extra) {
  var vars = {
    visitorName: b.visitorName || "",
    bookingId: b.id || "",
    visitDate: formatDisplayDate_(b.visitDate, config.dateFormat),
    timeSlot: formatTimeForDisplay_(b.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(b.timeSlotEnd, config.timeFormat),
    visitorCount: String(b.visitorCount || ""),
    purpose: getPurposeLabel_(b.purpose, config),
    donationNotes: b.donationNotes || "-",
    adminNotes: b.adminNotes || "-",
    orgName: config.organizationName || ORG_NAME,
    orgAddress: config.location || ORG_ADDRESS,
    orgPhone: config.contactPhone || ORG_PHONE,
    confirmationCode: b.confirmationCode || "",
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

function sendTemplateEmail_(templateKey, booking, config, extraVars) {
  if (!booking || !booking.email || booking.email.indexOf("@") === -1) return;
  var templates = config.emailTemplates || {};
  var template = templates[templateKey] || {};
  var vars = buildTemplateVars_(booking, config, extraVars || null);
  var subject = renderTemplate_(template.subject || "", vars);
  var body = renderTemplate_(template.body || "", vars);

  if (!subject) subject = "Informasi Kunjungan " + (config.organizationName || ORG_NAME) + " - " + booking.id;
  if (!body) body = "Halo " + booking.visitorName + ",\n\nTerima kasih atas kunjungan Anda ke " + (config.organizationName || ORG_NAME) + ".";

  GmailApp.sendEmail(booking.email, subject, body, {
    htmlBody: bodyToHtml_(body),
    name: config.organizationName || ORG_NAME
  });
}

function sendAdminBookingNotification_(booking, config) {
  var subject = "[Notifikasi Admin] Booking Kunjungan Baru: " + booking.visitorName + " (" + formatDisplayDate_(booking.visitDate, config.dateFormat) + ")";
  var body =
    "Ada reservasi kunjungan baru:\n\n" +
    "ID: " + booking.id + "\n" +
    "Nama: " + booking.visitorName + "\n" +
    "Email: " + booking.email + "\n" +
    "WhatsApp: " + booking.whatsapp + "\n" +
    "Organisasi: " + (booking.organization || "-") + "\n" +
    "Tanggal: " + formatDisplayDate_(booking.visitDate, config.dateFormat) + "\n" +
    "Waktu: " + formatTimeForDisplay_(booking.timeSlotStart, config.timeFormat) + " - " + formatTimeForDisplay_(booking.timeSlotEnd, config.timeFormat) + " WIB\n" +
    "Jumlah: " + booking.visitorCount + " orang\n" +
    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
    "Catatan Donasi: " + (booking.donationNotes || "-") + "\n" +
    "Status: " + booking.status + "\n\n" +
    "Buka Dashboard Admin untuk memverifikasi reservasi ini.";

  GmailApp.sendEmail(config.contactEmail || ADMIN_EMAIL, subject, body, {
    name: "RAnS Booking Bot"
  });
}

function handleSendTestEmail_(payload) {
  if (!isValidSession_(getSessionToken_(payload))) return authRequired_();

  var config = getSystemConfig_();
  var toEmail = String(config.contactEmail || "").trim();
  if (!toEmail || toEmail.indexOf("@") === -1) {
    return jsonResponse_({ success: false, error: "Email Pengurus belum dikonfigurasi." });
  }

  var subjectTemplate = String(payload.subject || "");
  var bodyTemplate = String(payload.body || "");
  if (!subjectTemplate && !bodyTemplate) {
    return jsonResponse_({ success: false, error: "Subjek atau isi email uji coba kosong." });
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

  var sampleExtra = {
    previousVisitDate: formatDisplayDate_("2026-11-10", config.dateFormat),
    previousTimeSlot: formatTimeForDisplay_("09:00", config.timeFormat) + " - " + formatTimeForDisplay_("10:00", config.timeFormat)
  };
  var vars = buildTemplateVars_(sampleBooking, config, sampleExtra);
  var subject = renderTemplate_(subjectTemplate, vars);
  var body = renderTemplate_(bodyTemplate, vars);

  if (!subject) subject = "[Uji Coba] Informasi Kunjungan " + (config.organizationName || ORG_NAME);
  if (!body) body = "Ini adalah email uji coba template notifikasi.";

  try {
    GmailApp.sendEmail(toEmail, subject, body, {
      htmlBody: bodyToHtml_(body),
      name: (config.organizationName || ORG_NAME) + " (Uji Coba)"
    });
    appendLog_("EMAIL_TEST", "Admin", "Test email sent to " + toEmail, "");
    return jsonResponse_({ success: true, message: "Email uji coba berhasil dikirim ke " + toEmail + "." });
  } catch (err) {
    appendErrorLog_("ERROR", "handleSendTestEmail_", "", String(err), err && err.stack ? err.stack : "");
    return jsonResponse_({ success: false, error: "Gagal mengirim email uji coba: " + String(err) });
  }
}

function sendDeclineEmail_(booking, reason, config) {
  if (!booking) return;
  if (reason && !booking.adminNotes) booking.adminNotes = reason;
  sendTemplateEmail_("rejectionNotification", booking, config);
}

function sendScheduleChangeEmail_(booking, previousVisitDate, previousStart, previousEnd, config) {
  if (!booking || !booking.email || booking.email.indexOf("@") === -1) return;

  var oldDate = formatDisplayDate_(previousVisitDate, config.dateFormat);
  var oldTime = formatTimeForDisplay_(previousStart, config.timeFormat) + " - " + formatTimeForDisplay_(previousEnd, config.timeFormat);
  sendTemplateEmail_("scheduleChange", booking, config, {
    previousVisitDate: oldDate,
    previousTimeSlot: oldTime
  });
}

function textToHtml_(text) {
  return escapeHtml(text).replace(/\n/g, "<br>");
}

/** Renders admin-authored HTML as HTML; plain text is wrapped in a branded, email-safe layout. */
function bodyToHtml_(body) {
  var text = String(body || "");
  if (!text) return "";

  // If body already looks like a full/structured HTML email or rich template, send as-is.
  if (/<html[\s>]/i.test(text) || /<!doctype/i.test(text)) return text;
  if (/<body[\s>]/i.test(text)) return text;
  if (/<div[^>]+style=["'][^"']*background:#fff7fa/i.test(text)) return text;
  if (/<[a-z][\s\S]*>/i.test(text)) return text;

  // Plain text fallback: render with a simple professional branded wrapper.
  return '' +
    '<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">' +
      '<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">' +
        '<div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:18px 24px;color:#ffffff;">' +
          '<h2 style="margin:0;font-size:18px;line-height:1.3;">Rumah Anak Surga Semarang</h2>' +
        '</div>' +
        '<div style="padding:24px;font-size:14px;line-height:1.7;">' +
          textToHtml_(text) +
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

function createCalendarEvent_(booking) {
  if (!booking || !booking.visitDate || !booking.timeSlotStart || !booking.timeSlotEnd) return;
  // Booking times are local to the orphanage (WIB, UTC+7). Build explicit
  // offset-aware instants so invites are correct regardless of script timezone.
  var startDateTime = new Date(booking.visitDate + "T" + booking.timeSlotStart + ":00+07:00");
  var endDateTime = new Date(booking.visitDate + "T" + booking.timeSlotEnd + ":00+07:00");
  if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime()) || endDateTime <= startDateTime) return;

  var calendar = CalendarApp.getDefaultCalendar();
  var marker = "RAnS Booking ID: " + booking.id;
  var existingEvents = calendar.getEventsForDay(startDateTime);
  for (var i = 0; i < existingEvents.length; i++) {
    if (String(existingEvents[i].getDescription() || "").indexOf(marker) !== -1) return;
  }

  var title = "Kunjungan RAnS: " + booking.visitorName + " (" + booking.visitorCount + " org)";
  var config = getSystemConfig_();
  var description =
    marker + "\n" +
    "Tujuan: " + getPurposeLabel_(booking.purpose, config) + "\n" +
    "WhatsApp: " + (booking.whatsapp || "-") + "\n" +
    "Donasi/Catatan: " + (booking.donationNotes || "-");

  var event = calendar.createEvent(title, startDateTime, endDateTime, {
    description: description,
    location: ORG_ADDRESS
  });

  if (booking.email && booking.email.indexOf("@") !== -1) {
    event.addGuest(booking.email);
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
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);
  var completedCount = 0;

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;

    var booking = rowToBooking_(data[i]);
    if (booking.status !== "approved") continue;

    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);
    if (isNaN(end.getTime())) continue;
    if (end.getTime() + thankYouDelayHours * 60 * 60 * 1000 > now.getTime()) continue;

    sheet.getRange(i + 1, 13).setValue("completed");
    booking.status = "completed";
    data[i][12] = "completed";

    if (config.emailNotificationVisitor && !booking.thankYouSent) {
      try {
        sendTemplateEmail_("thankYouNote", booking, config);
        sheet.getRange(i + 1, 17).setValue(true);
        booking.thankYouSent = true;
        data[i][16] = true;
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
  ScriptApp.newTrigger("runDailyAutomations")
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .create();
}

function runDailyAutomations() {
  var config = getSystemConfig_();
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
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    var booking = rowToBooking_(data[i]);
    var start = parseDateTime_(booking.visitDate, booking.timeSlotStart);
    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);

    if (
      config.emailNotificationVisitor &&
      booking.status === "approved" &&
      !booking.reminderSent &&
      !isNaN(start.getTime())
    ) {
      var untilStart = start.getTime() - now.getTime();
      if (untilStart > 0 && untilStart <= reminderHours * 60 * 60 * 1000) {
        try {
          sendTemplateEmail_("visitReminder", booking, config);
          sheet.getRange(i + 1, 16).setValue(true);
        } catch (reminderErr) {
          Logger.log("Reminder warning: " + reminderErr.toString());
        }
      }
    }

    // Catch-up: send thank-you for completed bookings if a previous send failed.
    if (
      config.emailNotificationVisitor &&
      booking.status === "completed" &&
      !booking.thankYouSent &&
      !isNaN(end.getTime())
    ) {
      if (end.getTime() + thankYouDelayHours * 60 * 60 * 1000 <= now.getTime()) {
        try {
          sendTemplateEmail_("thankYouNote", booking, config);
          sheet.getRange(i + 1, 17).setValue(true);
        } catch (thankYouErr) {
          Logger.log("Thank-you warning: " + thankYouErr.toString());
        }
      }
    }
  }
}

// Backward-compatible helper: reminder emails now use the visitReminder template.
function sendReminderEmail_(booking, config) {
  sendTemplateEmail_("visitReminder", booking, config);
}

/* =============================== HELPERS =============================== */

function jsonResponse_(data) {
  var output = ContentService.createTextOutput(JSON.stringify(data));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function appendLog_(action, actor, details, bookingId) {
  try {
    getLogsSheet_().appendRow([
      "log-" + Date.now(),
      new Date().toISOString(),
      action,
      bookingId || "",
      actor,
      details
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
