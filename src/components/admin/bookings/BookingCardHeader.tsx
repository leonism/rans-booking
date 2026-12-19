import React from 'react';
import { Ban, CalendarClock, Check, CheckCircle2, FileText, UserX, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { BookingStatusBadge } from '@/src/components/admin/shared/BookingStatusBadge';
import { CopyBookingIdButton } from '@/src/components/admin/bookings/CopyBookingIdButton';
import { BookingOverflowMenu, type BookingOverflowMenuItem } from '@/src/components/admin/bookings/BookingOverflowMenu';

interface BookingCardHeaderProps {
  booking: Booking;
  config: SystemConfig;
  compact?: boolean;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel: (id: string) => void;
  onDecline: (booking: Booking) => void;
  onEdit: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
}

export const BookingCardHeader: React.FC<BookingCardHeaderProps> = ({
  booking,
  config,
  compact = false,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail,
  onMarkNoShow
}) => {

  const menuItems: BookingOverflowMenuItem[] = [];

  if (booking.status === 'pending' && onApprove) {
    menuItems.push({
      id: 'approve',
      label: 'Setujui kunjungan',
      icon: Check,
      onSelect: () => onApprove(booking.id)
    });
  }

  if (
    (booking.status === 'pending' && config.allowPendingScheduleEdit) ||
    (booking.status === 'approved' && config.allowApprovedScheduleEdit)
  ) {
    menuItems.push({
      id: 'edit-schedule',
      label: 'Ubah jadwal',
      icon: CalendarClock,
      onSelect: () => onEdit(booking)
    });
  }

  if (booking.status === 'approved' && onComplete) {
    menuItems.push({
      id: 'complete',
      label: 'Tandai selesai hadir',
      icon: CheckCircle2,
      destructive: true,
      onSelect: () => onComplete(booking.id)
    });
  }

  if (booking.status === 'approved' && onMarkNoShow) {
    menuItems.push({
      id: 'no-show',
      label: 'Tandai tidak hadir',
      icon: UserX,
      destructive: true,
      onSelect: () => onMarkNoShow(booking.id)
    });
  }

  if (booking.status === 'approved') {
    menuItems.push({
      id: 'cancel',
      label: 'Batalkan kunjungan',
      icon: Ban,
      destructive: true,
      onSelect: () => onCancel(booking.id)
    });
  }

  if (booking.status === 'pending') {
    menuItems.push({
      id: 'decline',
      label: 'Tolak kunjungan',
      icon: XCircle,
      destructive: true,
      onSelect: () => onDecline(booking)
    });
  }

  menuItems.push({
    id: 'detail',
    label: 'Lihat detail',
    icon: FileText,
    onSelect: () => onDetail(booking)
  });

  return (
    <header className="flex flex-nowrap items-center gap-1.5 sm:gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
        <span
          className={`inline-flex min-h-[26px] shrink-0 items-center rounded-lg bg-brand-light px-2 font-mono text-[10px] font-medium tracking-tight text-brand-dark whitespace-nowrap sm:min-h-[28px] sm:px-2.5 sm:text-[length:var(--text-11)] ${
            compact ? 'min-h-[24px] px-1.5 text-[10px]' : ''
          }`}
          title={booking.id}
        >
          {booking.id}
        </span>
        <CopyBookingIdButton
          value={booking.id}
          className={compact ? 'h-7 w-7 shrink-0' : 'h-7 w-7 shrink-0 sm:h-8 sm:w-8'}
          iconClassName={compact ? 'h-3.5 w-3.5' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'}
        />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        <BookingStatusBadge status={booking.status} size="sm" />
        <BookingOverflowMenu
          contextLabel={booking.visitorName || booking.id}
          items={menuItems}
        />
      </div>
    </header>
  );
};
