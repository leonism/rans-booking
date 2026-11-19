/**
 * =========================================================================
 * RUMAH ANAK SURGA (SEMARANG) - GOOGLE APPS SCRIPT DATABASE & WORKSPACE HUB
 * =========================================================================
 *
 * This file is the single source of truth for the Google Apps Script backend.
 * `npm run build:gas` renders it into:
 *   - google-apps-script/Code.gs            (one deployable file), and
 *   - google-apps-script/modules/*.gs       (the same code split per section)
 *
 * Both outputs are interchangeable: every `*.gs` file in one Apps Script
 * project shares the same global scope and one Web App deployment.
 *
 * Deployment:
 * 1. Open Google Sheets -> Extensions -> Apps Script (or script.google.com).
 * 2. Paste either Code.gs or all modules/*.gs files into the project.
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
  "operatingDays": [
    0,
    1,
    2,
    3,
    4,
    5,
    6
  ],
  "approvalMode": "manual",
  "allowPendingScheduleEdit": false,
  "maxVisitorsPerSlot": 10,
  "maxVisitorsPerDay": 25,
  "leadTimeHours": 12,
  "googleSheetWebhookUrl": "",
  "googleSheetId": "",
  "emailNotificationAdmin": true,
  "emailNotificationVisitor": true,
  "reminderLeadHours": 24,
  "thankYouDelayHours": 4,
  "blockedDates": [],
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
var SCRIPT_BUILD_ID = "rans-gas-2026-11-19.1";
/**
 * Capability flags let the dashboard detect a stale deployment: when a flag is
 * missing from the ping response, the live Web App still runs older code even
 * though the editor shows the new source.
 */
var SCRIPT_CAPABILITIES = {
  splitConfigStorage: true,
  pendingScheduleEdit: true,
  emailTemplateRows: true
};
var SETTINGS_CONFIG_KEY = "SYSTEM_CONFIG";
var SETTINGS_EMAIL_TEMPLATE_PREFIX = "EMAIL_TEMPLATE_";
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
var VALID_PURPOSES = ["silaturahmi", "donation", "celebration", "volunteering", "other"];
var MONTH_NAMES_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
var SHORT_MONTH_NAMES_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
var DAY_NAMES_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
var SUPPORTED_DATE_FORMATS = [
  "DD/MM/YYYY", "DD-MM-YYYY", "DD.MM.YYYY", "D MMM YYYY",
  "D MMMM YYYY", "YYYY-MM-DD", "MMMM D, YYYY", "dddd, D MMMM YYYY"
];
var SUPPORTED_TIME_FORMATS = ["HH:mm", "HH.mm", "h:mm A"];
var PURPOSE_LABELS = {
  silaturahmi: "Silaturahmi & Interaksi Kasih",
  donation: "Penyerahan Donasi Fisik",
  celebration: "Syukuran / Tasyakuran",
  volunteering: "Layanan Medis / Edukasi",
  other: "Lainnya"
};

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
