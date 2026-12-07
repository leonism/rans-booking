import type { SystemConfig } from '@/src/types/booking';

export const visitorEventLabels: Array<{ key: keyof NonNullable<SystemConfig['notificationSettings']>['visitorEvents']; label: string; desc: string; hint: string }> = [
  {
    key: 'pendingRegistration', label: 'Registrasi diterima / menunggu', desc: 'Email saat reservasi dibuat dan masih menunggu.',
    hint: 'Dikirim saat pengunjung mengirim reservasi baru berstatus Menunggu/Pending. Cocok untuk memberi kepastian bahwa permohonan sudah diterima. Gunakan variabel template seperti {{bookingId}}, {{visitDate}}, {{timeSlot}}.'
  },
  {
    key: 'approval', label: 'Persetujuan', desc: 'Email saat reservasi disetujui.',
    hint: 'Dikirim saat admin menyetujui reservasi, atau saat reservasi langsung disetujui oleh auto-confirm. Pastikan isi template memuat jadwal final dan instruksi kedatangan.'
  },
  {
    key: 'scheduleChange', label: 'Perubahan jadwal', desc: 'Email saat jadwal reservasi diubah admin.',
    hint: 'Dikirim saat admin mengubah tanggal/jam reservasi. Jika jadwal tidak berubah (tanggal & jam sama), sistem tidak mengirim email ini. Token {{previousVisitDate}}/{{previousTimeSlot}} berguna untuk menjelaskan perubahan.'
  },
  {
    key: 'cancellation', label: 'Pembatalan oleh tamu', desc: 'Email saat pengunjung membatalkan reservasi melalui layanan mandiri.',
    hint: 'Dikirim saat pengunjung membatalkan reservasi sendiri melalui layanan mandiri publik. Gunakan {{adminNotes}} untuk menampilkan alasan pembatalan yang diisi tamu, serta {{bookingURL}} jika ingin mengajak mereka membuat reservasi baru.'
  },
  {
    key: 'rejection', label: 'Penolakan', desc: 'Email saat reservasi ditolak.',
    hint: 'Dikirim saat admin menolak reservasi. Sertakan {{adminNotes}} di template agar alasan penolakan tersampaikan dengan jelas dan sopan kepada pengunjung.'
  },
  {
    key: 'reminder', label: 'Pengingat kunjungan', desc: 'Email pengingat sebelum waktu kunjungan.',
    hint: 'Dikirim sebelum kunjungan sesuai "Pengingat Sebelum (Jam)" dan memerlukan "Kirim email pengingat kunjungan" aktif. Di mode webhook GAS, pengingat diproses oleh otomasi harian; pastikan lead time > 0.'
  },
  {
    key: 'thankYou', label: 'Ucapan terima kasih', desc: 'Email tindak lanjut setelah kunjungan selesai.',
    hint: 'Dikirim setelah kunjungan selesai/eligible sesuai aturan otomatisasi. Tidak dikirim untuk status yang dikecualikan atau jika sudah terkirim (thankYouSent). Gunakan untuk apresiasi, dokumentasi, atau ajakan donasi lanjutan.'
  }
];

export const adminEventLabels: Array<{ key: keyof NonNullable<SystemConfig['notificationSettings']>['adminEvents']; label: string; desc: string; hint: string }> = [
  {
    key: 'newBooking', label: 'Reservasi baru', desc: 'Notifikasi ke admin saat ada reservasi baru.',
    hint: 'Dikirim ke email kontak utama dan penerima admin tambahan saat ada reservasi masuk. Berguna agar tim bisa merespons cepat, terutama saat mode persetujuan manual.'
  },
  {
    key: 'dailyDigest', label: 'Ringkasan harian', desc: 'Satu email ringkasan kunjungan hari ini dan reservasi menunggu (dikirim oleh otomasi harian).',
    hint: 'Mengirim satu ringkasan harian untuk operasional: kunjungan hari ini dan reservasi menunggu. Cocok untuk pimpinan/pengurus yang ingin pantauan cepat tanpa membuka dashboard. Diproses oleh otomasi harian GAS.'
  },
  {
    key: 'pendingSla', label: 'Pengingat SLA menunggu', desc: 'Notifikasi jika reservasi menunggu melewati ambang SLA.',
    hint: 'Memantau reservasi Pending yang belum ditindaklanjuti melewati ambang jam SLA. Membantu mencegah permohonan terlewat. Diproses saat otomasi harian Google Apps Script (mode webhook).'
  }
];
