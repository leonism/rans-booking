import type { BookingPurpose, DataMode } from '@/src/types/booking';
import type { EmailTemplateKey } from '@/src/components/admin/types';

export const DATA_MODE_LABELS: Record<DataMode, string> = {
  webhook: 'Google Sheets',
  api: 'Server Lokal',
  local: 'Mode Lokal (Browser)'
};

export const STATUS_FILTER_OPTIONS = [
  { id: 'all', label: 'Semua' },
  { id: 'pending', label: 'Menunggu' },
  { id: 'approved', label: 'Disetujui' },
  { id: 'completed', label: 'Selesai' },
  { id: 'declined', label: 'Ditolak' },
  { id: 'cancelled', label: 'Dibatalkan' },
  { id: 'no_show', label: 'Tidak Hadir' }
];

export const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

export const CALENDAR_WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const OPERATING_DAY_OPTIONS = [
  { id: 0, label: 'Min' },
  { id: 1, label: 'Sen' },
  { id: 2, label: 'Sel' },
  { id: 3, label: 'Rab' },
  { id: 4, label: 'Kam' },
  { id: 5, label: 'Jum' },
  { id: 6, label: 'Sab' }
];

export const EMAIL_TEMPLATE_OPTIONS: Array<{ id: EmailTemplateKey; title: string; desc: string }> = [
  {
    id: 'pendingRegistration',
    title: '1. Registrasi Masuk (Pending)',
    desc: 'Notifikasi awal saat pendaftar selesai mengisi form'
  },
  {
    id: 'approvalNotification',
    title: '2. Jadwal Disetujui (Approval)',
    desc: 'Konfirmasi resmi saat admin menyetujui jadwal'
  },
  {
    id: 'scheduleChange',
    title: '3. Perubahan Jadwal (Reschedule)',
    desc: 'Pemberitahuan saat reservasi menunggu diubah oleh pengurus'
  },
  {
    id: 'cancellation',
    title: '4. Batal Jadwal (Cancellation)',
    desc: 'Konfirmasi saat pengunjung membatalkan reservasi melalui layanan mandiri'
  },
  {
    id: 'rejectionNotification',
    title: '5. Jadwal Ditolak (Rejected)',
    desc: 'Pemberitahuan saat jadwal kunjungan belum dapat disetujui'
  },
  {
    id: 'visitReminder',
    title: '6. Pengingat (Reminder)',
    desc: 'Pengingat otomatis sebelum jadwal kunjungan yang telah disetujui'
  },
  {
    id: 'thankYouNote',
    title: '7. Terima Kasih (Post-Visit)',
    desc: 'Apresiasi & doa setelah kunjungan selesai'
  }
];

/** Short, single-word purpose labels for dense admin surfaces. */
export const PURPOSE_LABELS: Record<BookingPurpose, string> = {
  silaturahmi: 'Silaturahmi',
  donation: 'Donasi',
  celebration: 'Perayaan',
  volunteering: 'Relawan',
  other: 'Lainnya'
};

export const EMAIL_VARIABLE_OPTIONS = [
  { tag: '{{visitorName}}', desc: 'Nama' },
  { tag: '{{bookingId}}', desc: 'ID' },
  { tag: '{{confirmationCode}}', desc: 'Kode' },
  { tag: '{{visitDate}}', desc: 'Tgl Baru' },
  { tag: '{{timeSlot}}', desc: 'Jam Baru' },
  { tag: '{{previousVisitDate}}', desc: 'Tgl Lama' },
  { tag: '{{previousTimeSlot}}', desc: 'Jam Lama' },
  { tag: '{{visitorCount}}', desc: 'Jml' },
  { tag: '{{purpose}}', desc: 'Tujuan' },
  { tag: '{{donationNotes}}', desc: 'Donasi' },
  { tag: '{{adminNotes}}', desc: 'Catatan' },
  { tag: '{{orgName}}', desc: 'Nama Org' },
  { tag: '{{orgPhone}}', desc: 'WA' },
  { tag: '{{orgAddress}}', desc: 'Alamat' },
  { tag: '{{bookingURL}}', desc: 'URL Booking' },
  { tag: '{{logoUrl}}', desc: 'URL Logo' },
  { tag: '{{timezone}}', desc: 'Zona Waktu' }
];
