import React from 'react';
import { Ban, CalendarClock, Check, CheckCircle2, FileText, UserX, XCircle } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { BookingStatusBadge } from '@/src/components/admin/shared/BookingStatusBadge';
import { CopyBookingIdButton } from '@/src/components/admin/bookings/CopyBookingIdButton';
import { BookingOverflowMenu, type BookingOverflowMenuItem } from '@/src/components/admin/bookings/BookingOverflowMenu';
import { useI18n } from '@/src/i18n/LanguageContext';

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
  const { t } = useI18n();

  const menuItems: BookingOverflowMenuItem[] = [];

  if (booking.status === 'pending' && onApprove) {
    menuItems.push({
      id: 'approve',
      label: String(t('admin.a11y.approveVisit')),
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
      label: String(t('admin.bookings.editSchedule')),
      icon: CalendarClock,
      onSelect: () => onEdit(booking)
    });
  }

  if (booking.status === 'approved' && onComplete) {
    menuItems.push({
      id: 'complete',
      label: String(t('admin.bookings.markComplete')),
      icon: CheckCircle2,
      destructive: true,
      onSelect: () => onComplete(booking.id)
    });
  }

  if (booking.status === 'approved' && onMarkNoShow) {
    menuItems.push({
      id: 'no-show',
      label: String(t('admin.bookings.markNoShow')),
      icon: UserX,
      destructive: true,
      onSelect: () => onMarkNoShow(booking.id)
    });
  }

  if (booking.status === 'approved') {
    menuItems.push({
      id: 'cancel',
      label: String(t('admin.bookings.cancelVisit')),
      icon: Ban,
      destructive: true,
      onSelect: () => onCancel(booking.id)
    });
  }

  if (booking.status === 'pending') {
    menuItems.push({
      id: 'decline',
      label: String(t('admin.a11y.declineVisit')),
      icon: XCircle,
      destructive: true,
      onSelect: () => onDecline(booking)
    });
  }

  menuItems.push({
    id: 'detail',
    label: String(t('admin.bookings.viewDetail')),
    icon: FileText,
    onSelect: () => onDetail(booking)
  });

  return (
    <header className="flex flex-wrap items-center gap-1.5 min-[400px]:flex-nowrap sm:gap-2">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
        <span
          className={`inline-flex min-h-[26px] min-w-0 max-w-full items-center rounded-lg bg-brand-light px-2 font-mono text-[10px] font-medium tracking-tight text-brand-dark sm:min-h-[28px] sm:px-2.5 sm:text-[length:var(--text-11)] ${
            compact ? 'min-h-[24px] px-1.5 text-[10px]' : ''
          }`}
          title={booking.id}
        >
          <span className="truncate min-[400px]:overflow-visible min-[400px]:whitespace-nowrap">{booking.id}</span>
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
