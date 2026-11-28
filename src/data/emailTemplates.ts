import type { EmailTemplates } from '@/src/types/booking';

/**
 * Default email templates. Kept in a dedicated module so the (large) HTML
 * bodies do not bury the rest of the system configuration.
 */
export const DEFAULT_EMAIL_TEMPLATES: EmailTemplates = {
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
                <li><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                <li><strong>Tanggal:</strong> {{visitDate}}</li>
                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>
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
            <p style="margin:0 0 12px;">Ingin merubah jam &amp; hari kedatangan Anda? Silahkan kunjungi <a href="{{bookingURL}}" style="color:#BD428D;font-weight:600;text-decoration:none;">{{bookingURL}}</a> untuk melakukan perubahan jadwal.</p>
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
                <li><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                <li><strong>Tanggal:</strong> {{visitDate}}</li>
                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>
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
            <p style="margin:0 0 12px;">Ingin merubah jam &amp; hari kedatangan Anda? Silahkan kunjungi <a href="{{bookingURL}}" style="color:#BD428D;font-weight:600;text-decoration:none;">{{bookingURL}}</a> untuk melakukan perubahan jadwal.</p>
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
                <li><strong>Jadwal Sebelumnya:</strong> {{previousVisitDate}} · {{previousTimeSlot}}</li>
                <li><strong>Jadwal Baru:</strong> {{visitDate}} · {{timeSlot}}</li>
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
    cancellation: {
      subject: '[RAnS] Pembatalan Reservasi Kunjungan - {{bookingId}}',
      description: 'Dikirim saat pengunjung membatalkan reservasi melalui layanan mandiri publik.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
        <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#BD428D,#AA428D);padding:20px 24px;color:#ffffff;">
            <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
            <h2 style="margin:0;font-size:20px;line-height:1.3;">Pembatalan Reservasi Kunjungan</h2>
          </div>
          <div style="padding:24px;font-size:14px;line-height:1.7;">
            <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
            <p style="margin:0 0 16px;">Reservasi kunjungan Anda ke Rumah Anak Surga Semarang telah <strong style="color:#9d174d;">DIBATALKAN</strong> sesuai permintaan Anda melalui layanan mandiri. Berikut rincian reservasi yang dibatalkan:</p>
            <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
              <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Rincian Reservasi</p>
              <ul style="margin:0;padding-left:18px;">
                <li><strong>Kode Booking:</strong> {{bookingId}}</li>
                <li><strong>Kode Konfirmasi:</strong> {{confirmationCode}}</li>
                <li><strong>Tanggal:</strong> {{visitDate}}</li>
                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>
                <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
                <li><strong>Lokasi:</strong> {{orgAddress}}</li>
              </ul>
            </div>
            <div style="background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;">
              <p style="margin:0;font-weight:700;color:#0f172a;">Alasan/Catatan Pembatalan</p>
              <p style="margin:6px 0 0;color:#475569;">{{adminNotes}}</p>
            </div>
            <p style="margin:0 0 12px;">Jika Anda ingin menjadwalkan kunjungan kembali, silakan ajukan reservasi baru melalui <a href="{{bookingURL}}" style="color:#BD428D;font-weight:600;text-decoration:none;">{{bookingURL}}</a>.</p>
            <p style="margin:0 0 12px;">Terima kasih atas perhatian dan niat baik Anda. Kami berharap dapat menyambut Anda di kesempatan lain.</p>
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
                <li><strong>Waktu:</strong> {{timeSlot}}</li>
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
                <li><strong>Waktu Sesi:</strong> {{timeSlot}}</li>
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
};
