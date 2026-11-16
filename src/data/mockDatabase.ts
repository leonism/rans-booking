import { Booking, DailyCapacity, SystemConfig, TimeSlotOption } from '../types/booking';
import { EMAIL_SIGNATURE, EMAIL_SIGNATURE_APPROVAL, EMAIL_SIGNATURE_REJECTION, EMAIL_SIGNATURE_THANK_YOU } from '../utils/emailSignature';
import { combineDateTime, dayOfWeek, DEFAULT_DATE_FORMAT, DEFAULT_TIME_FORMAT, minutesToTime, timeToMinutes, todayString } from '../utils/date';

export const DEFAULT_CONFIG: SystemConfig = {
  organizationName: 'Rumah Anak Surga',
  bookingCodePrefix: 'RANS',
  location: 'Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah, Indonesia 50115',
  contactPhone: '0812-2605-7151',
  contactEmail: 'optikalbahari@mgail.com',
  slotIntervalMinutes: 60, // 60 minutes
  dateFormat: DEFAULT_DATE_FORMAT,
  timeFormat: DEFAULT_TIME_FORMAT,
  operatingHoursStart: '09:00',
  operatingHoursEnd: '16:30',
  breakStartTime: '11:30',
  breakEndTime: '13:00',
  operatingDays: [0, 2, 3, 4, 5, 6], // Sunday, Tuesday to Saturday (Monday closed for deep clean)
  approvalMode: 'manual', // 'manual' | 'auto_confirm'
  maxVisitorsPerSlot: 10,
  maxVisitorsPerDay: 25,
  leadTimeHours: 12,
  googleSheetWebhookUrl: 'https://script.google.com/macros/s/AKfycbzWLujmJTdr-4kkM6XRsmKrOTim4_wrzuzZUU0nX-KErs2SSzwdyeugkCYR58FnWOoD/exec',
  googleSheetId: '',
  emailNotificationAdmin: true,
  emailNotificationVisitor: true,
  reminderLeadHours: 24,
  thankYouDelayHours: 4,
  blockedDates: [],
  emailTemplates: {
    pendingRegistration: {
      subject: '[Rumah Anak Surga] Registrasi Kunjungan Diterima - {{bookingId}} (Menunggu Konfirmasi)',
      description: 'Dikirim otomatis sesaat setelah pengunjung mengisi dan mengirim formulir reservasi kunjungan.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:20px 24px;color:#ffffff;">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
      <h2 style="margin:0;font-size:20px;line-height:1.3;">Registrasi Kunjungan Diterima</h2>
    </div>
    <div style="padding:24px;font-size:14px;line-height:1.7;">
      <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
      <p style="margin:0 0 16px;">Terima kasih atas niat mulia dan kepedulian Anda untuk berkunjung ke Yayasan Rumah Anak Surga Semarang. Data registrasi kunjungan Anda telah kami terima.</p>
      <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
        <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Rincian Reservasi</p>
        <ul style="margin:0;padding-left:18px;">
          <li><strong>Kode Booking:</strong> {{bookingId}}</li>
          <li><strong>Tanggal Kunjungan:</strong> {{visitDate}}</li>
          <li><strong>Waktu:</strong> {{timeSlot}} WIB</li>
          <li><strong>Jumlah Pengunjung:</strong> {{visitorCount}} orang</li>
          <li><strong>Tujuan:</strong> {{purpose}}</li>
          <li><strong>Catatan / Donasi:</strong> {{donationNotes}}</li>
        </ul>
      </div>
      <div style="background:#f8fafc;border-left:4px solid #D81B60;border-radius:8px;padding:12px 14px;margin:0 0 16px;">
        <p style="margin:0;font-weight:700;color:#9d174d;">Status Saat Ini: MENUNGGU KONFIRMASI PENGURUS</p>
        <p style="margin:6px 0 0;color:#475569;">Tim pengurus sedang memverifikasi jadwal dan ketersediaan agar selaras dengan waktu istirahat adik-adik. Kami akan mengirimkan konfirmasi resmi setelah jadwal disetujui.</p>
      </div>
      <p style="margin:0;">Alamat Panti: {{orgAddress}}<br/>Kontak WhatsApp Pengurus: {{orgPhone}}</p>
      ${EMAIL_SIGNATURE}
    </div>
  </div>
</div>`
    },
    approvalNotification: {
      subject: '[Rumah Anak Surga] Kunjungan Anda Telah DISETUJUI & TERJADWAL - {{bookingId}}',
      description: 'Dikirim saat pengurus menyetujui jadwal permohonan kunjungan.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:20px 24px;color:#ffffff;">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
      <h2 style="margin:0;font-size:20px;line-height:1.3;">Kunjungan Anda Telah Disetujui</h2>
    </div>
    <div style="padding:24px;font-size:14px;line-height:1.7;">
      <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
      <p style="margin:0 0 16px;">Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah <strong>RESMI DISETUJUI</strong>.</p>
      <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
        <p style="margin:0 0 8px;font-weight:700;color:#9d174d;">Jadwal Kunjungan</p>
        <ul style="margin:0;padding-left:18px;">
          <li><strong>Kode Booking:</strong> {{bookingId}}</li>
          <li><strong>Tanggal:</strong> {{visitDate}}</li>
          <li><strong>Waktu Sesi:</strong> {{timeSlot}} WIB</li>
          <li><strong>Jumlah Rombongan:</strong> {{visitorCount}} orang</li>
          <li><strong>Lokasi:</strong> {{orgAddress}}</li>
        </ul>
      </div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin:0 0 16px;">
        <p style="margin:0 0 8px;font-weight:700;color:#0f172a;">Panduan &amp; Etika Kunjungan</p>
        <ol style="margin:0;padding-left:18px;color:#475569;">
          <li>Mohon hadir 10 menit lebih awal sebelum sesi dimulai.</li>
          <li>Demi kesehatan adik-adik bayi &amp; balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit.</li>
          <li>Pengambilan foto/video diperbolehkan dengan menjaga etika dan izin pengasuh bertugas.</li>
        </ol>
      </div>
      <p style="margin:0;">Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik. Sampai jumpa di Rumah Anak Surga!</p>
      ${EMAIL_SIGNATURE_APPROVAL}
    </div>
  </div>
</div>`
    },
    rejectionNotification: {
      subject: '[Rumah Anak Surga] Informasi Permohonan Kunjungan - {{bookingId}}',
      description: 'Dikirim saat pengurus belum dapat menyetujui jadwal permohonan kunjungan.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:20px 24px;color:#ffffff;">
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
      ${EMAIL_SIGNATURE_REJECTION}
    </div>
  </div>
</div>`
    },
    thankYouNote: {
      subject: '[Rumah Anak Surga] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - {{bookingId}}',
      description: 'Dikirim setelah kunjungan selesai dilaksanakan sebagai apresiasi dan doa.',
      body: `<div style="margin:0;padding:24px;background:#fff7fa;font-family:Arial,Helvetica,sans-serif;color:#334155;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #f1d4e1;border-radius:16px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#C2185B,#E91E63);padding:20px 24px;color:#ffffff;">
      <p style="margin:0 0 4px;font-size:12px;letter-spacing:0.04em;opacity:0.95;">Rumah Anak Surga Semarang</p>
      <h2 style="margin:0;font-size:20px;line-height:1.3;">Terima Kasih Atas Kunjungan Anda</h2>
    </div>
    <div style="padding:24px;font-size:14px;line-height:1.7;">
      <p style="margin:0 0 12px;">Halo <strong>{{visitorName}}</strong>,</p>
      <p style="margin:0 0 16px;">Alhamdulillah, terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda ke Rumah Anak Surga Semarang pada <strong>{{visitDate}}</strong>.</p>
      <p style="margin:0 0 16px;">Kehadiran, senyuman, serta kehangatan kasih yang Anda berikan sangat berarti bagi kebahagiaan dan tumbuh kembang adik-adik bayi &amp; balita di sini. Kebaikan dan kepedulian Anda adalah pelita harapan bagi mereka.</p>
      <div style="background:#fff0f5;border:1px solid #f3bfd4;border-radius:12px;padding:14px 16px;margin:0 0 16px;color:#475569;">
        Semoga Allah SWT membalas segala ketulusan, waktu, serta donasi yang telah Anda salurkan dengan kesehatan, keberkahan rezeki, dan kebahagiaan berlimpah untuk Anda dan sekeluarga.
      </div>
      <p style="margin:0;">Pintu silaturahmi Rumah Anak Surga selalu terbuka untuk Anda.</p>
      ${EMAIL_SIGNATURE_THANK_YOU}
    </div>
  </div>
</div>`
    }
  }
};

export type BookingPurposeValue = Booking['purpose'];
export type BookingStatusValue = Booking['status'];

export const BOOKING_PURPOSES: BookingPurposeValue[] = [
  'silaturahmi',
  'donation',
  'celebration',
  'volunteering',
  'other'
];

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
 * Availability is enforced both here (UI + Express API) and inside the
 * Google Apps Script webhook, which is the authoritative store.
 */
export function generateTimeSlots(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[],
  now: Date = new Date()
): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];

  const startTotalMinutes = timeToMinutes(config.operatingHoursStart || '09:00');
  const endTotalMinutes = timeToMinutes(config.operatingHoursEnd || '16:30');
  const breakStartMinutes = timeToMinutes(config.breakStartTime || '11:30');
  const breakEndMinutes = timeToMinutes(config.breakEndTime || '13:00');
  const interval = Number(config.slotIntervalMinutes) || 60;

  if (
    Number.isNaN(startTotalMinutes) ||
    Number.isNaN(endTotalMinutes) ||
    Number.isNaN(breakStartMinutes) ||
    Number.isNaN(breakEndMinutes) ||
    interval <= 0 ||
    startTotalMinutes >= endTotalMinutes
  ) {
    return slots;
  }

  const globalState = getGlobalAvailability(dateStr, config);
  const activeBookingsForDate = existingBookings.filter(
    b => b.visitDate === dateStr && isActiveBookingStatus(b.status)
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

    // A slot is unavailable when it overlaps the toddlers' nap/lunch window.
    const isOverlappingBreak =
      slotStartMin < breakEndMinutes && slotEndMin > breakStartMinutes;

    const startStr = minutesToTime(slotStartMin);
    const endStr = minutesToTime(slotEndMin);

    const bookedVisitors = activeBookingsForDate
      .filter(b => b.timeSlotStart === startStr)
      .reduce((sum, b) => sum + (Number(b.visitorCount) || 0), 0);
    const remaining = Math.max(0, maxPerSlot - bookedVisitors);

    const slotStartDate = combineDateTime(dateStr, startStr);
    const tooSoon = !Number.isNaN(slotStartDate.getTime()) && slotStartDate.getTime() - now.getTime() < leadTimeMs;
    const leadHours = Math.max(0, Number(config.leadTimeHours) || 0);

    let isAvailable = true;
    let reason = '';

    if (!globalState.available) {
      isAvailable = false;
      reason = globalState.reason;
    } else if (isOverlappingBreak) {
      isAvailable = false;
      reason = 'Istirahat & Makan Siang Balita';
    } else if (tooSoon) {
      isAvailable = false;
      reason = leadHours > 0 ? `Minimal ${leadHours} jam sebelumnya` : 'Waktu sudah lewat';
    } else if (isDayFull) {
      isAvailable = false;
      reason = 'Kapasitas Harian Terpenuhi';
    } else if (remaining <= 0) {
      isAvailable = false;
      reason = 'Slot Penuh';
    }

    slots.push({
      start: startStr,
      end: endStr,
      formatted: `${startStr} - ${endStr} WIB`,
      currentBookedVisitors: bookedVisitors,
      remainingCapacity: remaining,
      isAvailable,
      reason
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
