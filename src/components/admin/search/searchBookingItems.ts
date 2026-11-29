import type { Booking, SystemConfig } from '@/src/types/booking';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, formatWhatsappDisplay } from '@/src/utils/date';
import { normalizeDigits } from '@/src/components/admin/search/searchUtils';
import type { BookingSearchItem } from '@/src/components/admin/search/searchTypes';

const STATUS_LABELS: Record<Booking['status'], { id: string; en: string }> = {
  pending: { id: 'Menunggu', en: 'Pending' },
  approved: { id: 'Disetujui', en: 'Approved' },
  declined: { id: 'Ditolak', en: 'Declined' },
  completed: { id: 'Selesai', en: 'Completed' },
  cancelled: { id: 'Dibatalkan', en: 'Cancelled' },
  no_show: { id: 'Tidak Hadir', en: 'No show' }
};

export function buildBookingItems(bookings: Booking[], config: SystemConfig): BookingSearchItem[] {
  return bookings.map((booking) => {
    const statusInfo = STATUS_LABELS[booking.status] || { id: booking.status, en: booking.status };
    const purposeLabel = resolvePurposeLabel(booking.purpose, config.visitPurposes);
    const dateLabel = formatDisplayDate(booking.visitDate, config.dateFormat);
    const timeLabel = formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat);
    const contactLabel = [booking.email, formatWhatsappDisplay(booking.whatsapp)].filter(Boolean).join(' • ');
    const subtitleParts = [dateLabel, timeLabel, statusInfo.id].filter(Boolean);

    return {
      id: `booking-${booking.id}`,
      kind: 'booking',
      group: 'bookings',
      bookingId: booking.id,
      status: booking.status,
      statusLabel: statusInfo.id,
      dateLabel,
      timeLabel,
      contactLabel,
      title: booking.visitorName || booking.id,
      subtitle: subtitleParts.join(' • '),
      keywords: [
        booking.id,
        booking.confirmationCode,
        booking.visitorName,
        booking.email,
        booking.whatsapp,
        normalizeDigits(booking.whatsapp),
        booking.organization || '',
        booking.purpose,
        purposeLabel,
        booking.status,
        statusInfo.id,
        statusInfo.en,
        booking.visitDate,
        dateLabel,
        timeLabel,
        booking.donationNotes || '',
        booking.adminNotes || ''
      ].filter(Boolean)
    };
  });
}

