import type { Booking, SystemConfig } from '@/src/types/booking';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';

function escapeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function downloadBookingsCsv(bookings: Booking[], config: SystemConfig) {
  const headers = [
    'ID', 'Dibuat', 'Nama', 'Email', 'WhatsApp', 'Organisasi',
    'Tanggal Kunjungan', 'Mulai', 'Selesai', 'Jumlah', 'Tujuan', 'Status',
    'Catatan/Donasi', 'Catatan Admin', 'Kode Konfirmasi',
    'Reminder Terkirim', 'Terima Kasih Terkirim', 'Consent Version'
  ];
  const rows = bookings.map((b) => [
    b.id, b.createdAt, b.visitorName, b.email, b.whatsapp, b.organization || '',
    b.visitDate, b.timeSlotStart, b.timeSlotEnd, b.visitorCount,
    resolvePurposeLabel(b.purpose, config.visitPurposes), b.status,
    b.donationNotes || '', b.adminNotes || '', b.confirmationCode || '',
    b.reminderSent ? 'yes' : 'no', b.thankYouSent ? 'yes' : 'no', b.consentVersion || ''
  ]);

  const csv = '\ufeff' + [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  a.href = url;
  a.download = `reservasi-rans-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
