import { Booking, SystemConfig, TimeSlotOption, DailyCapacity } from '../types/booking';

export const DEFAULT_CONFIG: SystemConfig = {
  organizationName: 'Rumah Anak Surga Semarang',
  location: 'Jl. Gangin RT.4/RW.4, Bangetayu Wetan, Kec. Genuk, Kota Semarang, Jawa Tengah 50115',
  contactPhone: '0812-2605-7151',
  contactEmail: 'rans@rumahanaksurga.com',
  slotIntervalMinutes: 60, // 60 minutes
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
  blockedDates: [
    {
      id: 'block-1',
      date: '2026-11-20',
      reason: 'Pemeriksaan Kesehatan Rutin Balita oleh Tim Medis Puskesmas Genuk'
    }
  ],
  emailTemplates: {
    pendingRegistration: {
      subject: '[Rumah Anak Surga] Registrasi Kunjungan Diterima - {{bookingId}} (Menunggu Konfirmasi)',
      description: 'Dikirim otomatis sesaat setelah pengunjung mengisi dan mengirim formulir reservasi kunjungan.',
      body: `Halo {{visitorName}},

Terima kasih atas niat mulia dan kepedulian Anda untuk berkunjung ke Yayasan Rumah Anak Surga Semarang.

Data registrasi kunjungan Anda telah kami terima dengan rincian berikut:
• Kode Booking: {{bookingId}}
• Tanggal Kunjungan: {{visitDate}}
• Waktu: {{timeSlot}} WIB
• Jumlah Pengunjung: {{visitorCount}} orang
• Tujuan: {{purpose}}
• Catatan / Donasi: {{donationNotes}}

Status Saat Ini: MENUNGGU KONFIRMASI PENGURUS
Tim pengurus sedang memverifikasi jadwal dan ketersediaan ruangan agar tidak berbenturan dengan waktu istirahat balita dan bayi di panti. Kami akan segera mengirimkan konfirmasi resmi setelah jadwal disetujui.

Alamat Panti: {{orgAddress}}
Kontak WhatsApp Pengurus: {{orgPhone}}

Salam hangat & penuh cinta,
Pengasuh & Pengurus Rumah Anak Surga Semarang`
    },
    approvalNotification: {
      subject: '[Rumah Anak Surga] Kunjungan Anda Telah DISETUJUI & TERJADWAL - {{bookingId}}',
      description: 'Dikirim saat pengurus menyetujui jadwal permohonan kunjungan.',
      body: `Halo {{visitorName}},

Kabar gembira! Permohonan jadwal kunjungan Anda ke Rumah Anak Surga Semarang telah RESMI DISETUJUI.

Jadwal Kunjungan Anda:
• Kode Booking: {{bookingId}}
• Tanggal: {{visitDate}}
• Waktu Sesi: {{timeSlot}} WIB
• Jumlah Rombongan: {{visitorCount}} orang
• Lokasi: {{orgAddress}}

Panduan & Etika Kunjungan:
1. Mohon hadir 10 menit lebih awal sebelum sesi dimulai.
2. Demi kesehatan adik-adik bayi & balita, seluruh pengunjung wajib mencuci tangan / hand sanitizer dan dalam kondisi tubuh fit (tidak sedang flu/demam).
3. Pengambilan foto/video diperbolehkan dengan tetap menjaga etika dan izin pengasuh bertugas.

Kami sangat berterima kasih atas kasih sayang Anda kepada adik-adik bayi dan balita. Sampai jumpa di Rumah Anak Surga!

Salam hormat,
Pengurus Yayasan Rumah Anak Surga Semarang`
    },
    thankYouNote: {
      subject: '[Rumah Anak Surga] Terima Kasih Atas Kunjungan & Kehangatan Kasih Anda - {{bookingId}}',
      description: 'Dikirim setelah kunjungan selesai dilaksanakan sebagai apresiasi dan doa.',
      body: `Halo {{visitorName}},

Alhamdulillah, terima kasih yang sebesar-besarnya atas kunjungan dan silaturahmi Anda ke Rumah Anak Surga Semarang pada {{visitDate}}.

Kehadiran, senyuman, serta kehangatan kasih yang Anda berikan sangat berarti bagi kebahagiaan dan tumbuh kembang adik-adik bayi & balita di sini. 

Kebaikan dan kepedulian Anda adalah pelita harapan bagi mereka. Semoga Allah SWT membalas segala ketulusan, waktu, serta donasi yang telah Anda salurkan dengan kesehatan, keberkahan rizki, dan kebahagiaan berlimpah untuk Anda dan sekeluarga.

Pintu silaturahmi Rumah Anak Surga selalu terbuka untuk Anda.

Dengan penuh rasa syukur,
Keluarga Besar & Adik-Adik Rumah Anak Surga Semarang`
    }
  }
};

// Initial realistic bookings for Rumah Anak Surga
export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'RANS-202611-001',
    createdAt: '2026-11-08T09:15:00Z',
    visitorName: 'Budi Santoso & Keluarga',
    email: 'budi.santoso@gmail.com',
    whatsapp: '081234567890',
    organization: 'Keluarga Besar Alm. H. Harun',
    visitDate: '2026-11-12',
    timeSlotStart: '10:00',
    timeSlotEnd: '11:00',
    visitorCount: 4,
    purpose: 'donation',
    donationNotes: 'Penyerahan 5 kardus pampers ukuran S & M dan 10 kaleng susu formula 0-6 bulan.',
    status: 'approved',
    adminNotes: 'Sudah dikonfirmasi via WhatsApp. Diarahkan ke ruang temu utama.',
    reminderSent: true,
    thankYouSent: false,
    confirmationCode: 'KNF-88219'
  },
  {
    id: 'RANS-202611-002',
    createdAt: '2026-11-09T14:30:00Z',
    visitorName: 'Dra. Siti Rahayu, M.Si',
    email: 'siti.rahayu@undip.ac.id',
    whatsapp: '081398765432',
    organization: 'BEM Fakultas Psikologi Universitas Diponegoro',
    visitDate: '2026-11-14',
    timeSlotStart: '14:00',
    timeSlotEnd: '15:00',
    visitorCount: 6,
    purpose: 'silaturahmi',
    donationNotes: 'Membawa mainan sensorik kayu untuk stimulasi motorik balita dan buku bergambar.',
    status: 'pending',
    adminNotes: '',
    reminderSent: false,
    thankYouSent: false,
    confirmationCode: 'KNF-33902'
  },
  {
    id: 'RANS-202611-003',
    createdAt: '2026-11-10T11:20:00Z',
    visitorName: 'Rian Pratama',
    email: 'rian.pratama@techcompany.id',
    whatsapp: '085712340987',
    organization: 'Komunitas Semarang Berbagi',
    visitDate: '2026-11-15',
    timeSlotStart: '15:30',
    timeSlotEnd: '16:30',
    visitorCount: 8,
    purpose: 'celebration',
    donationNotes: 'Syukuran ulang tahun, santunan sembako dan pakaian bayi bersih layak pakai.',
    status: 'pending',
    adminNotes: '',
    reminderSent: false,
    thankYouSent: false,
    confirmationCode: 'KNF-77401'
  },
  {
    id: 'RANS-202611-004',
    createdAt: '2026-11-05T10:00:00Z',
    visitorName: 'dr. Anita Wulandari',
    email: 'anita.w@kliniksemarang.com',
    whatsapp: '081122334455',
    organization: 'Ikatan Dokter Anak Indonesia (IDAI) Cabang Semarang',
    visitDate: '2026-11-07',
    timeSlotStart: '09:30',
    timeSlotEnd: '10:30',
    visitorCount: 3,
    purpose: 'volunteering',
    donationNotes: 'Konsultasi tumbuh kembang balita dan sumbangan vitamin D & zat besi.',
    status: 'completed',
    adminNotes: 'Kunjungan berjalan lancar, anak-anak sangat ceria.',
    reminderSent: true,
    thankYouSent: true,
    confirmationCode: 'KNF-11204'
  }
];

/**
 * Calculates time slots dynamically based on system configuration
 */
export function generateTimeSlots(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[]
): TimeSlotOption[] {
  const slots: TimeSlotOption[] = [];
  
  const [startHour, startMin] = (config.operatingHoursStart || '09:00').split(':').map(Number);
  const [endHour, endMin] = (config.operatingHoursEnd || '16:30').split(':').map(Number);
  const [breakStartH, breakStartM] = (config.breakStartTime || '11:30').split(':').map(Number);
  const [breakEndH, breakEndM] = (config.breakEndTime || '13:00').split(':').map(Number);
  
  const startTotalMinutes = startHour * 60 + startMin;
  const endTotalMinutes = endHour * 60 + endMin;
  const breakStartMinutes = breakStartH * 60 + breakStartM;
  const breakEndMinutes = breakEndH * 60 + breakEndM;
  
  const interval = config.slotIntervalMinutes || 60;
  
  const activeBookingsForDate = existingBookings.filter(
    b => b.visitDate === dateStr && (b.status === 'approved' || b.status === 'pending')
  );

  const totalVisitorsToday = activeBookingsForDate.reduce((sum, b) => sum + b.visitorCount, 0);

  let currentMin = startTotalMinutes;
  
  while (currentMin + interval <= endTotalMinutes) {
    const slotStartMin = currentMin;
    const slotEndMin = currentMin + interval;
    
    // Check if slot overlaps with break time (e.g. 11:30 - 13:00)
    const isOverlappingBreak =
      (slotStartMin >= breakStartMinutes && slotStartMin < breakEndMinutes) ||
      (slotEndMin > breakStartMinutes && slotEndMin <= breakEndMinutes) ||
      (slotStartMin <= breakStartMinutes && slotEndMin >= breakEndMinutes);
      
    const formatTime = (min: number) => {
      const h = Math.floor(min / 60).toString().padStart(2, '0');
      const m = (min % 60).toString().padStart(2, '0');
      return `${h}:${m}`;
    };

    const startStr = formatTime(slotStartMin);
    const endStr = formatTime(slotEndMin);
    
    // Calculate current booked visitors in this slot
    const slotBookings = activeBookingsForDate.filter(b => b.timeSlotStart === startStr);
    const bookedVisitors = slotBookings.reduce((sum, b) => sum + b.visitorCount, 0);
    const remaining = Math.max(0, (config.maxVisitorsPerSlot || 10) - bookedVisitors);
    
    let isAvailable = !isOverlappingBreak && remaining > 0 && totalVisitorsToday < (config.maxVisitorsPerDay || 25);
    let reason = '';
    
    if (isOverlappingBreak) {
      isAvailable = false;
      reason = 'Istirahat & Makan Siang Balita';
    } else if (remaining <= 0) {
      isAvailable = false;
      reason = 'Slot Penuh';
    } else if (totalVisitorsToday >= (config.maxVisitorsPerDay || 25)) {
      isAvailable = false;
      reason = 'Kapasitas Harian Terpenuhi';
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
 * Calculates daily capacity for calendar view
 */
export function getDailyCapacity(
  dateStr: string,
  config: SystemConfig,
  existingBookings: Booking[]
): DailyCapacity {
  const targetDate = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = targetDate.getDay();
  
  const safeOperatingDays = Array.isArray(config.operatingDays) ? config.operatingDays : DEFAULT_CONFIG.operatingDays;
  const safeBlockedDates = Array.isArray(config.blockedDates) ? config.blockedDates : [];
  const isClosedDay = !safeOperatingDays.includes(dayOfWeek);
  const isBlocked = safeBlockedDates.some(b => b.date === dateStr);
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = targetDate < today;

  const dayBookings = existingBookings.filter(
    b => b.visitDate === dateStr && (b.status === 'approved' || b.status === 'pending')
  );
  
  const totalVisitors = dayBookings.reduce((sum, b) => sum + b.visitorCount, 0);
  const totalBookings = dayBookings.length;

  let status: DailyCapacity['status'] = 'available';
  if (isPast) {
    status = 'past';
  } else if (isClosedDay) {
    status = 'closed';
  } else if (isBlocked) {
    status = 'closed';
  } else if (totalVisitors >= config.maxVisitorsPerDay) {
    status = 'full';
  } else if (totalVisitors >= config.maxVisitorsPerDay * 0.7) {
    status = 'moderate';
  }

  return {
    date: dateStr,
    totalVisitors,
    totalBookings,
    isBlocked,
    isPast,
    isClosedDay,
    status
  };
}
