import { Booking, DailyCapacity, SystemConfig, TimeSlotOption, TimeSlotBlocker, VisitPurposeOption, OperationPolicies } from '../types/booking';
import { EMAIL_SIGNATURE, EMAIL_SIGNATURE_APPROVAL, EMAIL_SIGNATURE_REJECTION, EMAIL_SIGNATURE_THANK_YOU } from '../utils/emailSignature';
import { combineDateTime, dayOfWeek, DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT, minutesToTime, timeToMinutes, todayString } from '../utils/date';

export const DEFAULT_VISIT_PURPOSES: VisitPurposeOption[] = [
  {
    id: 'silaturahmi',
    label: 'Silaturahmi & Interaksi Kasih',
    description: 'Bermain dan menyapa langsung bayi & balita di area panti.'
  },
  {
    id: 'donation',
    label: 'Penyerahan Donasi Fisik',
    description: 'Menyerahkan susu formula, popok bayi, sembako, atau pakaian.'
  },
  {
    id: 'celebration',
    label: 'Syukuran / Tasyakuran',
    description: 'Berbagi kebahagiaan syukuran ulang tahun / nazar keluarga.'
  },
  {
    id: 'volunteering',
    label: 'Layanan Medis / Edukasi',
    description: 'Pemeriksaan kesehatan, stimulasi tumbuh kembang anak.'
  },
  {
    id: 'other',
    label: 'Lainnya',
    description: 'Tujuan kunjungan lainnya.'
  }
];

export const DEFAULT_TIME_SLOT_BLOCKERS: TimeSlotBlocker[] = [
  {
    id: 'istirahat-balita',
    label: 'Istirahat & Makan Siang Balita',
    startTime: '11:00',
    endTime: '13:00'
  }
];

export const DEFAULT_OPERATION_POLICIES: OperationPolicies = {
  blockedSlotOverride: {
    enabled: false,
    allow: 'admin',
    enforceSlotCapacity: false,
    enforceDailyCapacity: false
  },
  leadTimeOverride: { allowAdmin: false },
  slotCapacityOverride: { allowAdmin: false },
  dailyCapacityOverride: { allowAdmin: false }
};

export const DEFAULT_CONFIG: SystemConfig = {
  organizationName: 'Rumah Anak Surga',
  bookingCodePrefix: 'RANS',
  location: 'Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah, Indonesia 50115',
  contactPhone: '0812-2605-7151',
  contactEmail: 'optikalbahari@gmail.com',
  slotIntervalMinutes: 60, // 60 minutes
  dateFormat: DEFAULT_DATE_FORMAT,
  timeFormat: DEFAULT_TIME_FORMAT,
  operatingHoursStart: '09:00',
  operatingHoursEnd: '19:30',
  breakStartTime: '11:00',
  breakEndTime: '13:00',
  timeSlotBlockers: DEFAULT_TIME_SLOT_BLOCKERS.map((b) => ({ ...b })),
  operatingDays: [0, 1, 2, 3, 4, 5, 6], // Sunday, Tuesday to Saturday (Monday closed for deep clean)
  approvalMode: 'manual', // 'manual' | 'auto_confirm'
  /** Approved bookings auto-complete after the slot ends + thankYouDelayHours. */
  completionMode: 'automatic',
  allowPendingScheduleEdit: false,
  maxVisitorsPerSlot: 10,
  maxVisitorsPerDay: 25,
  leadTimeHours: 12,
  /** How far in advance visitors can pick a date in the public wizard. */
  maxBookingAdvanceDays: 90,
  // Deployment pointer is per installation. It must stay empty by default so a
  // fresh browser never sends admin credentials or config saves to a stranger's
  // Apps Script deployment. The admin sets it in Google Sheets settings.
  googleSheetWebhookUrl: '',
  googleSheetId: '',
  emailNotificationAdmin: true,
  emailNotificationVisitor: true,
  reminderLeadHours: 24,
  thankYouDelayHours: 4,
  blockedDates: [],
  visitPurposes: DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p })),
  operationPolicies: JSON.parse(JSON.stringify(DEFAULT_OPERATION_POLICIES)) as OperationPolicies,
  emailTemplates: {
    pendingRegistration: {
      subject: '[RAnS] Registrasi Kunjungan Diterima - {{bookingId}} (Menunggu Konfirmasi)',
      description: 'Dikirim otomatis sesaat setelah pengunjung mengisi dan mengirim formulir reservasi kunjungan.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Konfirmasi Persetujuan Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style="color:#9d174d;">RESMI DISETUJUI</strong>.</p>
            <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
              <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Jadwal Kunjungan Anda</p>
              <ul style="margin:0;padding-left:18px;">
                <li><strong>Kode Booking:</strong> {{bookingId}}</li>
                <li><strong>Tanggal:</strong> {{visitDate}}</li>
                <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>
                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                <li><strong>Lokasi:</strong> {{orgAddress}}</li>
                <li><strong>Google Maps:</strong><a href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Rumah Anak Surga Semarang</a></li>
              </ul>
            </div>
            <div style="background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;">
              <p style="margin:0 0 6px;font-weight:700;color:#0f172a;">Panduan &amp; Etika Kunjungan</p>
              <ol style="margin:0;padding-left:18px;color:#475569;">
                <li style="margin:0 0 6px;">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>
                <li style="margin:0 0 6px;">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>
                <li style="margin:0;">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>
              </ol>
            </div>
            <p style="margin:0 0 12px;">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>
          </div>
          <div style="padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;">
            <p style="margin:0 0 10px;white-space:pre-line;">Salam hormat,
      Pengurus Yayasan Rumah Anak Surga Semarang</p><br />
            <p style="margin:0;">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>
            <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;" />

            <p style="margin:0 0 12px;color:#64748b;">
              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
            </p>
            <p style="margin:0 0 14px;">
              <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
            </p>
            <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
            <p style="margin:0;font-size:12px;line-height:1.8;"><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Instagram</a><span style="color:#cbd5e1;">•</span><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">TikTok</a><span style="color:#cbd5e1;">•</span><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">YouTube</a><span style="color:#cbd5e1;">•</span><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Facebook</a></p>
            <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
              {{orgName}}<br/>
              {{orgAddress}}<br/>
              WhatsApp: {{orgPhone}}
            </p>
          </div>
        </div>
      </div>`
    },
    approvalNotification: {
      subject: '[RAnS] Kunjungan Anda Telah DISETUJUI & TERJADWAL - {{bookingId}}',
      description: 'Dikirim saat pengurus menyetujui jadwal permohonan kunjungan.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Konfirmasi Persetujuan Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style="color:#9d174d;">RESMI DISETUJUI</strong>.</p>
            <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
              <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Jadwal Kunjungan Anda</p>
              <ul style="margin:0;padding-left:18px;">
                <li><strong>Kode Booking:</strong> {{bookingId}}</li>
                <li><strong>Tanggal:</strong> {{visitDate}}</li>
                <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>
                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                <li><strong>Lokasi:</strong> {{orgAddress}}</li>
                <li><strong>Google Maps:</strong><a href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Rumah Anak Surga Semarang</a></li>
              </ul>
            </div>
            <div style="background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;">
              <p style="margin:0 0 6px;font-weight:700;color:#0f172a;">Panduan &amp; Etika Kunjungan</p>
              <ol style="margin:0;padding-left:18px;color:#475569;">
                <li style="margin:0 0 6px;">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>
                <li style="margin:0 0 6px;">Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).</li>
                <li style="margin:0;">Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.</li>
              </ol>
            </div>
            <p style="margin:0 0 12px;">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!</p>
          </div>
          <div style="padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;">
            <p style="margin:0 0 10px;white-space:pre-line;">Salam hormat,
      Pengurus Yayasan Rumah Anak Surga Semarang</p><br />
            <p style="margin:0;">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>
            <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;" />

            <p style="margin:0 0 12px;color:#64748b;">
              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
            </p>
            <p style="margin:0 0 14px;">
              <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
            </p>
            <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
            <p style="margin:0;font-size:12px;line-height:1.8;"><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Instagram</a><span style="color:#cbd5e1;">•</span><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">TikTok</a><span style="color:#cbd5e1;">•</span><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">YouTube</a><span style="color:#cbd5e1;">•</span><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Facebook</a></p>
            <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
              {{orgName}}<br/>
              {{orgAddress}}<br/>
              WhatsApp: {{orgPhone}}
            </p>
          </div>
        </div>
      </div>`
    },
    scheduleChange: {
      subject: '[RAnS] Perubahan Jadwal Kunjungan - {{bookingId}}',
      description: 'Dikirim saat pengurus mengubah tanggal/jam reservasi yang masih menunggu konfirmasi.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Perubahan Jadwal Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Jadwal reservasi kunjungan Anda (status: <strong>Menunggu Konfirmasi</strong>) telah diperbarui oleh pengurus. Berikut detail perubahannya:</p>
            <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
              <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Detail Perubahan Jadwal</p>
              <ul style="margin:0;padding-left:18px;">
                <li><strong>Kode Booking:</strong> {{bookingId}}</li>
                <li><strong>Jadwal Sebelumnya:</strong> {{previousVisitDate}} · {{previousTimeSlot}} WIB</li>
                <li><strong>Jadwal Baru:</strong> {{visitDate}} · {{timeSlot}} WIB</li>
                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                <li><strong>Lokasi:</strong> {{orgAddress}}</li>
              </ul>
            </div>
            <p style="margin:0 0 12px;">Reservasi Anda masih menunggu persetujuan. Jika jadwal baru ini sudah sesuai, Anda tidak perlu melakukan tindakan apa pun. Jika ada pertanyaan atau perlu penyesuaian, silakan hubungi pengurus.</p>
          </div>
          <div style="padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;">
            <p style="margin:0 0 10px;white-space:pre-line;">Salam hormat,
      Pengurus Yayasan Rumah Anak Surga Semarang</p>
            <p style="margin:0;">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>
            <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;" />
            <p style="margin:0 0 12px;color:#64748b;">
              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
            </p>
            <p style="margin:0 0 14px;">
              <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
            </p>
            <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
            <p style="margin:0;font-size:12px;line-height:1.8;"><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Instagram</a><span style="color:#cbd5e1;">•</span><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">TikTok</a><span style="color:#cbd5e1;">•</span><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">YouTube</a><span style="color:#cbd5e1;">•</span><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Facebook</a></p>
            <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
              {{orgName}}<br/>
              {{orgAddress}}<br/>
              WhatsApp: {{orgPhone}}
            </p>
          </div>
        </div>
      </div>`
    },
    rejectionNotification: {
      subject: '[RAnS] Informasi Permohonan Kunjungan - {{bookingId}}',
      description: 'Dikirim saat pengurus belum dapat menyetujui jadwal permohonan kunjungan.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Informasi Permohonan Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Terima kasih atas niat baik dan kepedulian Anda untuk berkunjung ke Rumah Anak Surga Semarang. Mohon maaf, saat ini kami belum dapat menyetujui permohonan kunjungan Anda.</p>
            <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
              <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Rincian Permohonan</p>
              <ul style="margin:0;padding-left:18px;">
                <li><strong>Kode Booking:</strong> {{bookingId}}</li>
                <li><strong>Tanggal Kunjungan:</strong> {{visitDate}}</li>
                <li><strong>Waktu:</strong> {{timeSlot}} WIB</li>
                <li><strong>Jumlah Pengunjung:</strong> {{visitorCount}} orang</li>
              </ul>
            </div>
            <div style="background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;">
              <p style="margin:0;font-weight:700;color:#0f172a;">Alasan/Catatan Pengurus</p>
              <p style="margin:6px 0 0;color:#475569;">{{adminNotes}}</p>
            </div>
            <p style="margin:0 0 12px;">Anda dapat mengajukan jadwal alternatif melalui formulir reservasi atau menghubungi kami untuk informasi lebih lanjut.</p>
            <p style="margin:0;">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>
      <p style="margin:0 0 10px;white-space:pre-line;">Salam hormat,
      Pengurus Yayasan Rumah Anak Surga Semarang</p>
            <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;" />
          <div style="font-size:13px;line-height:1.7;color:#334155;">
            <p style="margin:0 0 12px;color:#64748b;">
              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
            </p>
            <p style="margin:0 0 14px;">
              <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
            </p>
            <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
            <p style="margin:0;font-size:12px;line-height:1.8;"><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Instagram</a><span style="color:#cbd5e1;">•</span><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">TikTok</a><span style="color:#cbd5e1;">•</span><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">YouTube</a><span style="color:#cbd5e1;">•</span><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Facebook</a></p>
            <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
              {{orgName}}<br/>
              {{orgAddress}}<br/>
              WhatsApp: {{orgPhone}}
            </p>
          </div>
          </div>
        </div>
      </div>`
    },
    visitReminder: {
      subject: '[RAnS] Pengingat Kunjungan - {{bookingId}} ({{visitDate}})',
      description: 'Dikirim otomatis sebagai pengingat sebelum jadwal kunjungan yang telah disetujui.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Pengingat Jadwal Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Ini pengingat ramah bahwa kunjungan Anda ke Rumah Anak Surga Semarang sudah semakin dekat. Kami menantikan kehadiran dan silaturahmi Anda bersama adik-adik.</p>
            <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
              <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Detail Kunjungan Anda</p>
              <ul style="margin:0;padding-left:18px;">
                <li><strong>Kode Booking:</strong> {{bookingId}}</li>
                <li><strong>Tanggal:</strong> {{visitDate}}</li>
                <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>
                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                <li><strong>Lokasi:</strong> {{orgAddress}}</li>
                <li><strong>Google Maps:</strong><a href="https://maps.google.com/?q=Rumah+Anak+Surga+Semarang+Bangetayu+Wetan" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Rumah Anak Surga Semarang</a></li>
              </ul>
            </div>
            <div style="background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;">
              <p style="margin:0 0 6px;font-weight:700;color:#0f172a;">Pengingat Singkat</p>
              <ol style="margin:0;padding-left:18px;color:#475569;">
                <li style="margin:0 0 6px;">Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>
                <li style="margin:0 0 6px;">Pastikan Anda dalam kondisi sehat (tidak flu/demam) dan menjaga kebersihan tangan saat berinteraksi dengan adik-adik.</li>
                <li style="margin:0;">Jika ada perubahan rencana, mohon kabari kami agar jadwal dapat kami sesuaikan.</li>
              </ol>
            </div>
            <p style="margin:0 0 12px;">Terima kasih atas perhatian dan niat baik Anda. Sampai jumpa di Rumah Anak Surga Semarang!</p>
            <p style="margin:0;">Kontak WhatsApp Pengurus: {{orgPhone}}<br/>Alamat Panti: {{orgAddress}}</p>
          </div>
          <div style="padding:0 24px 24px;font-size:13px;line-height:1.7;color:#334155;">
            <p style="margin:0 0 10px;white-space:pre-line;">Salam hangat,
      Pengurus Yayasan Rumah Anak Surga Semarang</p>
            <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;" />
            <p style="margin:0 0 12px;color:#64748b;">
              Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
            </p>
            <p style="margin:0 0 14px;">
              <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
            </p>
            <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
            <p style="margin:0;font-size:12px;line-height:1.8;"><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Instagram</a><span style="color:#cbd5e1;">•</span><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">TikTok</a><span style="color:#cbd5e1;">•</span><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">YouTube</a><span style="color:#cbd5e1;">•</span><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Facebook</a></p>
            <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
              {{orgName}}<br/>
              {{orgAddress}}<br/>
              WhatsApp: {{orgPhone}}
            </p>
          </div>
        </div>
      </div>`
    },
    thankYouNote: {
      subject: '[RAnS] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - {{bookingId}}',
      description: 'Dikirim setelah kunjungan selesai dilaksanakan sebagai apresiasi dan doa.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Ucapan Terima Kasih Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Alhamdulillah, terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda ke Rumah Anak Surga Semarang pada {{visitDate}}.</p>
            <p style="margin:0 0 16px;">Kehadiran, senyuman, serta kehangatan kasih yang Anda berikan sangat berarti bagi kebahagiaan dan tumbuh kembang adik-adik bayi &amp; balita di sini.</p>
            <p style="margin:0 0 16px;">Kebaikan dan kepedulian Anda adalah pelita harapan bagi mereka. Semoga Allah SWT membalas segala ketulusan, waktu, serta donasi yang telah Anda salurkan dengan kesehatan, keberkahan rizki, dan kebahagiaan berlimpah untuk Anda dan sekeluarga.</p>
            <p style="margin:0 0 16px;">Pintu silaturahmi Rumah Anak Surga selalu terbuka untuk Anda.</p>
            <p style="margin:0 0 12px;white-space:pre-line;">Dengan penuh rasa syukur,
      Keluarga Besar &amp; Adik-Adik Rumah Anak Surga Semarang</p>
            <p style="margin:0;">Kontak WhatsApp Pengurus: {{orgPhone}}<br>Alamat Panti: {{orgAddress}}</p>
            <hr style="border:none;border-top:1px solid #f1c4d6;margin:24px 0 16px;">
            <div style="font-size:13px;line-height:1.7;color:#334155;">
              <p style="margin:0 0 12px;color:#64748b;">
                Mari terus terhubung dan dukung adik-adik di Rumah Anak Surga Semarang.
              </p>
              <p style="margin:0 0 14px;">
                <a href="https://rumahanaksurga.com" target="_blank" rel="noreferrer" style="display:inline-block;background:#BD428D;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:10px;font-weight:700;font-size:13px;">Kunjungi Website Resmi</a>
              </p>
              <p style="margin:0 0 8px;font-size:12px;color:#64748b;">Ikuti media sosial kami:</p>
              <p style="margin:0;font-size:12px;line-height:1.8;"><a href="https://www.instagram.com/rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Instagram</a><span style="color:#cbd5e1;">•</span><a href="https://www.tiktok.com/@rumahanaksurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">TikTok</a><span style="color:#cbd5e1;">•</span><a href="https://www.youtube.com/@RumahAnakSurga" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">YouTube</a><span style="color:#cbd5e1;">•</span><a href="https://www.facebook.com/rumahanaksurga/?locale=id_ID" target="_blank" rel="noreferrer" style="display:inline-block;margin:0 6px;color:#BD428D;text-decoration:none;font-weight:600;">Facebook</a></p>
              <p style="margin:14px 0 0;font-size:12px;color:#94a3b8;">
                {{orgName}}<br>
                {{orgAddress}}<br>
                WhatsApp: {{orgPhone}}
              </p>
            </div>
          </div>
        </div>
      </div>`
    }
  }
};

export type BookingPurposeValue = Booking['purpose'];
export type BookingStatusValue = Booking['status'];

export const BOOKING_PURPOSES: BookingPurposeValue[] = DEFAULT_VISIT_PURPOSES.map((p) => p.id);

export const BOOKING_STATUSES: BookingStatusValue[] = [
  'pending',
  'approved',
  'declined',
  'completed',
  'cancelled'
];

export function isActiveBookingStatus(status: BookingStatusValue | string): boolean {
  return status === 'approved' || status === 'pending';
}

/**
 * Day values can arrive as numbers or numeric strings from old localStorage
 * snapshots or Google Sheets. `includes(2)` never matches "2", which would make
 * every date look closed. Normalize to unique integers 0 (Sun) - 6 (Sat).
 */
export function normalizeOperatingDays(value: unknown): number[] {
  if (!Array.isArray(value)) return DEFAULT_CONFIG.operatingDays.slice();
  const days = value
    .map(day => Number(day))
    .filter(day => Number.isInteger(day) && day >= 0 && day <= 6);
  return Array.from(new Set(days)).sort((a, b) => a - b);
}

function slugifyPurposeId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/**
 * Normalizes configurable visit purpose options. Falls back to defaults when
 * missing/invalid so booking forms always have at least one selectable purpose.
 */
export function normalizeVisitPurposes(value: unknown): VisitPurposeOption[] {
  if (!Array.isArray(value) || value.length === 0) {
    return DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p }));
  }
  const seen = new Set<string>();
  const normalized: VisitPurposeOption[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as any;
    const label = String(raw.label ?? '').trim();
    let id = String(raw.id ?? '').trim() || slugifyPurposeId(label);
    if (!label && !id) continue;
    id = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
    if (!id) id = `purpose-${normalized.length + 1}`;
    let uniqueId = id;
    let n = 2;
    while (seen.has(uniqueId)) uniqueId = `${id}-${n++}`;
    seen.add(uniqueId);
    normalized.push({
      id: uniqueId,
      label: label || uniqueId,
      description: String(raw.description ?? '').trim()
    });
  }
  return normalized.length > 0 ? normalized : DEFAULT_VISIT_PURPOSES.map((p) => ({ ...p }));
}

export function getDefaultVisitPurposeId(purposes?: VisitPurposeOption[]): string {
  const list = normalizeVisitPurposes(purposes);
  return list[0]?.id || DEFAULT_VISIT_PURPOSES[0].id;
}

export function resolvePurposeLabel(purposeId: string, purposes?: VisitPurposeOption[]): string {
  const id = String(purposeId || '').trim();
  const list = normalizeVisitPurposes(purposes);
  const match = list.find((p) => p.id === id);
  if (match) return match.label;
  const fallback = DEFAULT_VISIT_PURPOSES.find((p) => p.id === id);
  return fallback?.label || id || 'Lainnya';
}

function slugifyBlockerId(value: string): string {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function normalizeTimeHHmm(value: unknown): string {
  const text = String(value ?? '').trim();
  const match = text.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return '';
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function normalizeTimeSlotBlockers(
  value: unknown,
  legacyStart?: unknown,
  legacyEnd?: unknown
): TimeSlotBlocker[] {
  const normalizeList = (arr: unknown[]): TimeSlotBlocker[] => {
    const seen = new Set<string>();
    const out: TimeSlotBlocker[] = [];
    for (const item of arr) {
      if (!item || typeof item !== 'object') continue;
      const raw = item as any;
      const label = String(raw.label ?? '').trim() || 'Waktu Tidak Tersedia';
      let id = String(raw.id ?? '').trim() || slugifyBlockerId(label) || `blocker-${out.length + 1}`;
      id = id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || `blocker-${out.length + 1}`;
      let uniqueId = id;
      let n = 2;
      while (seen.has(uniqueId)) uniqueId = `${id}-${n++}`;
      seen.add(uniqueId);
      const startTime = normalizeTimeHHmm(raw.startTime ?? raw.start);
      const endTime = normalizeTimeHHmm(raw.endTime ?? raw.end);
      if (!startTime || !endTime) continue;
      if (timeToMinutes(startTime) >= timeToMinutes(endTime)) continue;
      out.push({ id: uniqueId, label, startTime, endTime });
    }
    return out;
  };

  if (Array.isArray(value)) {
    // Explicit array: respect it (can be empty to disable blockers)
    return normalizeList(value);
  }

  const legacyS = normalizeTimeHHmm(legacyStart);
  const legacyE = normalizeTimeHHmm(legacyEnd);
  if (legacyS && legacyE && timeToMinutes(legacyS) < timeToMinutes(legacyE)) {
    return [
      {
        id: DEFAULT_TIME_SLOT_BLOCKERS[0]?.id || 'istirahat-balita',
        label: DEFAULT_TIME_SLOT_BLOCKERS[0]?.label || 'Istirahat & Makan Siang Balita',
        startTime: legacyS,
        endTime: legacyE
      }
    ];
  }

  return DEFAULT_TIME_SLOT_BLOCKERS.map((b) => ({ ...b }));
}

function cloneDefaultOperationPolicies(): OperationPolicies {
  return {
    blockedSlotOverride: { ...DEFAULT_OPERATION_POLICIES.blockedSlotOverride },
    leadTimeOverride: { ...DEFAULT_OPERATION_POLICIES.leadTimeOverride },
    slotCapacityOverride: { ...DEFAULT_OPERATION_POLICIES.slotCapacityOverride },
    dailyCapacityOverride: { ...DEFAULT_OPERATION_POLICIES.dailyCapacityOverride }
  };
}

export function normalizeOperationPolicies(value: unknown): OperationPolicies {
  const defaults = cloneDefaultOperationPolicies();
  if (!value || typeof value !== 'object') return defaults;
  const raw = value as any;

  const b = raw.blockedSlotOverride && typeof raw.blockedSlotOverride === 'object' ? raw.blockedSlotOverride : {};
  const allowRaw = String(b.allow ?? defaults.blockedSlotOverride.allow);
  const allow: OperationPolicies['blockedSlotOverride']['allow'] =
    allowRaw === 'none' || allowRaw === 'public' || allowRaw === 'admin' || allowRaw === 'both'
      ? allowRaw
      : defaults.blockedSlotOverride.allow;

  const lead = raw.leadTimeOverride && typeof raw.leadTimeOverride === 'object' ? raw.leadTimeOverride : {};
  const slotCap = raw.slotCapacityOverride && typeof raw.slotCapacityOverride === 'object' ? raw.slotCapacityOverride : {};
  const dayCap = raw.dailyCapacityOverride && typeof raw.dailyCapacityOverride === 'object' ? raw.dailyCapacityOverride : {};

  return {
    blockedSlotOverride: {
      enabled: b.enabled === true || b.enabled === 'true',
      allow,
      enforceSlotCapacity: b.enforceSlotCapacity === true || b.enforceSlotCapacity === 'true',
      enforceDailyCapacity: b.enforceDailyCapacity === true || b.enforceDailyCapacity === 'true'
    },
    leadTimeOverride: {
      allowAdmin: lead.allowAdmin === true || lead.allowAdmin === 'true'
    },
    slotCapacityOverride: {
      allowAdmin: slotCap.allowAdmin === true || slotCap.allowAdmin === 'true'
    },
    dailyCapacityOverride: {
      allowAdmin: dayCap.allowAdmin === true || dayCap.allowAdmin === 'true'
    }
  };
}

interface GlobalAvailability {
  available: boolean;
  reason: string;
  isPast: boolean;
  isClosedDay: boolean;
  isBlocked: boolean;
  blockedReason?: string;
}

/**
 * Evaluates rules that affect every slot on a given date.
 */
export function getGlobalAvailability(dateStr: string, config: SystemConfig): GlobalAvailability {
  const today = todayString();
  const safeOperatingDays = normalizeOperatingDays(config.operatingDays);
  const safeBlockedDates = Array.isArray(config.blockedDates) ? config.blockedDates : [];

  const dow = dayOfWeek(dateStr);
  const isClosedDay = dow < 0 || !safeOperatingDays.includes(dow);
  const blocked = safeBlockedDates.find(b => b.date === dateStr);
  const isPast = dateStr < today;

  if (isPast) {
    return { available: false, reason: 'Tanggal sudah lewat', isPast, isClosedDay, isBlocked: !!blocked, blockedReason: blocked?.reason };
  }
  if (isClosedDay) {
    return { available: false, reason: 'Hari ini panti tutup untuk kunjungan publik', isPast, isClosedDay, isBlocked: !!blocked, blockedReason: blocked?.reason };
  }
  if (blocked) {
    return { available: false, reason: blocked.reason ? `Tanggal ditutup: ${blocked.reason}` : 'Tanggal ditutup untuk agenda internal', isPast, isClosedDay, isBlocked: true, blockedReason: blocked.reason };
  }
  return { available: true, reason: '', isPast, isClosedDay, isBlocked: false };
}

/**
 * Calculates time slots dynamically based on system configuration.
 *
 * Availability is enforced both here (UI + Express API/local mode) and inside the
 * Google Apps Script webhook, which is the authoritative store.
 */
export function generateTimeSlots(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[],
  now: Date = new Date(),
  options?: { actor?: 'public' | 'admin' }
): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];
  const actor = options?.actor === 'admin' ? 'admin' : 'public';
  const policies = normalizeOperationPolicies(config.operationPolicies);
  const blockedPolicy = policies.blockedSlotOverride;

  const startTotalMinutes = timeToMinutes(config.operatingHoursStart || '09:00');
  const endTotalMinutes = timeToMinutes(config.operatingHoursEnd || '16:30');
  const blockers = normalizeTimeSlotBlockers(config.timeSlotBlockers, config.breakStartTime, config.breakEndTime)
    .map((b) => ({
      ...b,
      startMinutes: timeToMinutes(b.startTime),
      endMinutes: timeToMinutes(b.endTime)
    }))
    .filter((b) => !Number.isNaN(b.startMinutes) && !Number.isNaN(b.endMinutes) && b.startMinutes < b.endMinutes);
  const interval = Number(config.slotIntervalMinutes) || 60;

  if (
    Number.isNaN(startTotalMinutes) ||
    Number.isNaN(endTotalMinutes) ||
    interval <= 0 ||
    startTotalMinutes >= endTotalMinutes
  ) {
    return slots;
  }

  const globalState = getGlobalAvailability(dateStr, config);
  const activeBookingsForDate = existingBookings.filter(
    (b) => b.visitDate === dateStr && isActiveBookingStatus(b.status)
  );
  const totalVisitorsToday = activeBookingsForDate.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const maxPerSlot = Number(config.maxVisitorsPerSlot) || 10;
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;
  const leadTimeMs = Math.max(0, Number(config.leadTimeHours) || 0) * 60 * 60 * 1000;
  const isDayFull = totalVisitorsToday >= maxPerDay;

  let currentMin = startTotalMinutes;
  while (currentMin + interval <= endTotalMinutes) {
    const slotStartMin = currentMin;
    const slotEndMin = currentMin + interval;

    // A slot is unavailable when it overlaps any configured blocked time window.
    const overlappingBlocker = blockers.find(
      (b) => slotStartMin < b.endMinutes && slotEndMin > b.startMinutes
    );

    const startStr = minutesToTime(slotStartMin);
    const endStr = minutesToTime(slotEndMin);

    const bookedVisitors = activeBookingsForDate
      .filter((b) => b.timeSlotStart === startStr)
      .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
    const remaining = Math.max(0, maxPerSlot - bookedVisitors);

    const slotStartDate = combineDateTime(dateStr, startStr);
    const tooSoon = !Number.isNaN(slotStartDate.getTime()) && slotStartDate.getTime() - now.getTime() < leadTimeMs;
    const leadHours = Math.max(0, Number(config.leadTimeHours) || 0);

    let isAvailable = true;
    let reason = '';
    const warnings: string[] = [];
    const overridesApplied: NonNullable<TimeSlotOption['overridesApplied']> = {};

    if (!globalState.available) {
      // Hard block (past/closed/blocked date) - never overridable.
      isAvailable = false;
      reason = globalState.reason;
    } else {
      const blockedByBlocker = !!overlappingBlocker;
      const canUseBlockedSlotOverride =
        blockedByBlocker &&
        blockedPolicy.enabled &&
        ((actor === 'public' && (blockedPolicy.allow === 'public' || blockedPolicy.allow === 'both')) ||
          (actor === 'admin' && (blockedPolicy.allow === 'admin' || blockedPolicy.allow === 'both')));

      if (blockedByBlocker && !canUseBlockedSlotOverride) {
        isAvailable = false;
        reason = overlappingBlocker?.label || 'Waktu Tidak Tersedia';
      } else {
        if (blockedByBlocker && canUseBlockedSlotOverride) {
          overridesApplied.blockedSlot = true;
          warnings.push(`Masuk waktu blokir: ${overlappingBlocker?.label || 'Waktu blokir'}`);
        }

        // Lead time (B2.1, admin only)
        if (tooSoon) {
          const canOverrideLead = actor === 'admin' && policies.leadTimeOverride.allowAdmin;
          if (canOverrideLead) {
            overridesApplied.leadTime = true;
            warnings.push('Melewati batas minimal waktu pemesanan');
          } else {
            isAvailable = false;
            reason = leadHours > 0 ? `Minimal ${leadHours} jam sebelumnya` : 'Waktu sudah lewat';
          }
        }

        // Day capacity (B2.3 / B1.4b)
        if (isAvailable && isDayFull) {
          const ignoredByBlockedSlot = overridesApplied.blockedSlot === true && blockedPolicy.enforceDailyCapacity === false;
          const canOverrideDay = actor === 'admin' && policies.dailyCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlot || canOverrideDay) {
            overridesApplied.dailyCapacity = true;
            warnings.push('Melewati kuota harian');
          } else {
            isAvailable = false;
            reason = 'Kapasitas Harian Terpenuhi';
          }
        }

        // Slot capacity (B2.2 / B1.4a)
        if (isAvailable && remaining <= 0) {
          const ignoredByBlockedSlot = overridesApplied.blockedSlot === true && blockedPolicy.enforceSlotCapacity === false;
          const canOverrideSlot = actor === 'admin' && policies.slotCapacityOverride.allowAdmin;
          if (ignoredByBlockedSlot || canOverrideSlot) {
            overridesApplied.slotCapacity = true;
            warnings.push('Melewati kuota per slot');
          } else {
            isAvailable = false;
            reason = 'Slot Penuh';
          }
        }
      }
    }

    const warning = warnings.length > 0 ? Array.from(new Set(warnings)).join(' • ') : undefined;
    const hasOverrides = Object.keys(overridesApplied).length > 0;

    slots.push({
      start: startStr,
      end: endStr,
      formatted: `${startStr} - ${endStr} WIB`,
      currentBookedVisitors: bookedVisitors,
      remainingCapacity: remaining,
      isAvailable,
      reason: isAvailable ? reason : reason,
      ...(warning ? { warning } : {}),
      ...(hasOverrides ? { overridesApplied } : {})
    });

    currentMin += interval;
  }

  return slots;
}

/**
 * Calculates daily capacity for calendar view.
 */
export function getDailyCapacity(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[]
): DailyCapacity {
  const globalState = getGlobalAvailability(dateStr, config);

  const dayBookings = existingBookings.filter(
    b => b.visitDate === dateStr && isActiveBookingStatus(b.status)
  );

  const totalVisitors = dayBookings.reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
  const totalBookings = dayBookings.length;
  const maxPerDay = Number(config.maxVisitorsPerDay) || 25;

  let status: DailyCapacity['status'] = 'available';
  if (globalState.isPast) {
    status = 'past';
  } else if (globalState.isClosedDay || globalState.isBlocked) {
    status = 'closed';
  } else if (totalVisitors >= maxPerDay) {
    status = 'full';
  } else if (totalVisitors >= maxPerDay * 0.7) {
    status = 'moderate';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings,
    isBlocked: globalState.isBlocked,
    isPast: globalState.isPast,
    isClosedDay: globalState.isClosedDay,
    status
  };
}
