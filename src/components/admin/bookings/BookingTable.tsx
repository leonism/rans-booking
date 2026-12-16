import React from 'react';
import {
  Ban,
  CalendarClock,
  CalendarPlus,
  CalendarX2,
  Check,
  CheckCircle2,
  FileText,
  Loader2,
  Mail,
  Phone,
  UserX,
  XCircle
} from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, formatWhatsappDisplay, toWhatsAppNumber, normalizeTimezone } from '@/src/utils/date';
import { openBookingGoogleCalendar } from '@/src/utils/ics';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { BookingStatusBadge } from '@/src/components/admin/shared/BookingStatusBadge';
import { BookingOverflowMenu, type BookingOverflowMenuItem } from '@/src/components/admin/bookings/BookingOverflowMenu';
import { CopyBookingIdButton } from '@/src/components/admin/bookings/CopyBookingIdButton';
import { useI18n } from '@/src/i18n/LanguageContext';

const CONTACT_ICON_ACTION_CLASS = [
  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-brand-primary/20',
  'bg-brand-soft/70 text-brand-primary transition-colors',
  'hover:border-brand-primary/35 hover:bg-brand-light hover:text-brand-dark',
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary',
].join(' ');

interface BookingTableProps {
  bookings: Booking[];
  config: SystemConfig;
  pendingBookingId?: string | null;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onEdit?: (booking: Booking) => void;
  onDetail: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
  /** Distinguishes a truly empty dataset from "no matches for current filters/search". */
  emptyKind?: 'empty' | 'no_results';
}

export const BookingTable: React.FC<BookingTableProps> = ({
  bookings,
  config,
  pendingBookingId = null,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onEdit,
  onDetail,
  onMarkNoShow,
  emptyKind = 'empty'
}) => {
  const { t } = useI18n();
  return (
    <div className="hidden flex-1 overflow-x-auto font-jakarta lg:block">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-3 py-3 text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">{String(t('admin.bookings.colVisitor'))}</th>
            <th className="px-3 py-3 text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">{String(t('admin.bookings.colSchedule'))}</th>
            <th className="px-3 py-3 text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">{String(t('admin.bookings.colPurpose'))}</th>
            <th className="w-14 px-3 py-3 text-center text-[length:var(--text-11)] font-semibold uppercase tracking-[length:var(--tracking-label)]">{String(t('admin.bookings.colAction'))}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700/80 dark:border-slate-700/80 text-slate-700">
          {bookings.length === 0 ? (
            <tr>
              <td colSpan={4} className="px-4 py-12 text-center">
                {emptyKind === 'no_results' ? (
                  <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
                ) : (
                  <CalendarX2 className="mx-auto mb-2 h-8 w-8 text-slate-300" aria-hidden="true" />
                )}
                <p className="text-sm font-medium text-slate-700">
                  {emptyKind === 'no_results' ? String(t('admin.bookings.noResults')) : String(t('admin.bookings.noData'))}                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {emptyKind === 'no_results'
                    ? String(t('admin.bookings.emptyNoResultsDesc'))
                    : String(t('admin.bookings.emptyNoDataDesc'))}
                </p>
              </td>
            </tr>
          ) : (
            bookings.map((b) => {
              const isPending = pendingBookingId === b.id;
              const whatsappNumber = toWhatsAppNumber(String(b.whatsapp || ''));
              const whatsappLink = whatsappNumber ? `https://wa.me/${whatsappNumber}` : null;

              const menuItems: BookingOverflowMenuItem[] = [];
              if (b.status === 'pending') {
                menuItems.push({
                  id: 'approve',
                  label: String(t('admin.bookings.approve')),
                  icon: Check,
                  onSelect: () => onApprove?.(b.id)
                });
                if (config.allowPendingScheduleEdit) {
                  menuItems.push({
                    id: 'edit-schedule',
                    label: String(t('admin.bookings.editSchedule')),
                    icon: CalendarClock,
                    onSelect: () => onEdit?.(b)
                  });
                }
                menuItems.push({
                  id: 'decline',
                  label: String(t('admin.bookings.decline')),
                  icon: XCircle,
                  destructive: true,
                  onSelect: () => onDecline?.(b)
                });
              } else if (b.status === 'approved') {
                if (config.allowApprovedScheduleEdit) {
                  menuItems.push({
                    id: 'edit-schedule',
                    label: String(t('admin.bookings.editSchedule')),
                    icon: CalendarClock,
                    onSelect: () => onEdit?.(b)
                  });
                }
                menuItems.push({
                  id: 'complete',
                  label: String(t('admin.bookings.markComplete')),
                  icon: CheckCircle2,
                  destructive: true,
                  onSelect: () => onComplete?.(b.id)
                });
                if (onMarkNoShow) {
                  menuItems.push({
                    id: 'no-show',
                    label: String(t('admin.bookings.markNoShow')),
                    icon: UserX,
                    destructive: true,
                    onSelect: () => onMarkNoShow(b.id)
                  });
                }
                menuItems.push({
                  id: 'cancel',
                  label: String(t('admin.bookings.cancelVisit')),
                  icon: Ban,
                  destructive: true,
                  onSelect: () => onCancel?.(b.id)
                });
              }
              menuItems.push({
                id: 'detail',
                label: String(t('admin.bookings.viewDetail')),
                icon: FileText,
                onSelect: () => onDetail(b)
              });

              return (
                <tr key={b.id} className="group transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/45">
                  <td className="px-3 py-3.5 align-top">
                    <div className="flex items-center gap-1.5">
                      <span className="max-w-[11rem] truncate rounded-md bg-brand-primary px-1.5 py-0.5 font-mono text-[length:var(--text-10)] font-medium tracking-tight text-white">
                        {b.id}
                      </span>
                      <CopyBookingIdButton value={b.id} className="h-5 w-5 shrink-0" iconClassName="h-3 w-3" />
                    </div>
                    <span className="mt-1 block max-w-[var(--size-booking-name-max)] truncate text-[length:var(--text-13)] font-semibold leading-[1.35] tracking-[-0.01em] text-slate-900">
                      {b.visitorName}
                    </span>
                    {b.organization && (
                      <span className="mt-0.5 block max-w-[var(--size-booking-name-max)] truncate text-[length:var(--text-12)] leading-[1.4] text-slate-500">
                        {b.organization}
                      </span>
                    )}
                    <div className="mt-1 flex items-center gap-1">
                      {whatsappLink ? (
                        <Tooltip placement="top">
                          <TooltipTrigger>
                            <a
                              href={whatsappLink}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Hubungi ${b.visitorName || 'pengunjung'} via WhatsApp`}
                              className={CONTACT_ICON_ACTION_CLASS}
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent showArrow>{formatWhatsappDisplay(b.whatsapp)}</TooltipContent>
                        </Tooltip>
                      ) : (
                        <span
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/70 bg-slate-50 text-slate-300"
                          title={String(t('admin.bookings.noWhatsapp'))}
                          aria-label={String(t('admin.bookings.noWhatsapp'))}
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                      {b.email ? (
                        <Tooltip placement="top">
                          <TooltipTrigger>
                            <a
                              href={`mailto:${b.email}`}
                              aria-label={`Kirim email ke ${b.visitorName || 'pengunjung'}`}
                              className={CONTACT_ICON_ACTION_CLASS}
                            >
                              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </TooltipTrigger>
                          <TooltipContent showArrow>{b.email}</TooltipContent>
                        </Tooltip>
                      ) : (
                        <span
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200/70 bg-slate-50 text-slate-300"
                          title={String(t('admin.bookings.noEmail'))}
                          aria-label={String(t('admin.bookings.noEmail'))}
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      )}
                      <Tooltip placement="top">
                        <TooltipTrigger>
                          <button
                            type="button"
                            onClick={() => openBookingGoogleCalendar(b, config)}
                            aria-label={`{String(t('admin.bookings.openGoogleCalendar'))} untuk ${b.id}`}
                            className={CONTACT_ICON_ACTION_CLASS}
                          >
                            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent showArrow>{String(t('admin.bookings.openGoogleCalendar'))}</TooltipContent>
                      </Tooltip>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <span className="block whitespace-nowrap text-[length:var(--text-14)] font-semibold leading-[1.35] tracking-tight text-slate-900 tabular-nums">
                      {formatDisplayDate(b.visitDate, config.dateFormat)}
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap text-[length:var(--text-12)] font-medium text-slate-500">
                      <span className="font-mono tabular-nums">{formatDisplayTimeRange(b.timeSlotStart, b.timeSlotEnd, config.timeFormat)}</span>
                      <span className="ml-1 font-normal text-slate-500">{normalizeTimezone(config.timezone)}</span>
                    </span>
                    <div className="mt-1.5">
                      <BookingStatusBadge status={b.status} />
                    </div>
                  </td>

                  <td className="px-3 py-3.5 align-top">
                    <span className="block leading-tight text-slate-800">
                      <span className="text-[length:var(--text-15)] font-semibold tabular-nums tracking-tight">{b.visitorCount}</span>
                      <span className="ml-1 text-[length:var(--text-12)] font-normal text-slate-500">orang</span>
                    </span>
                    <span className="mt-1 inline-flex max-w-[var(--size-booking-org-max)] items-center rounded-full bg-slate-100 px-2 py-[2px] text-[length:var(--text-11)] font-medium leading-tight text-slate-600 ring-1 ring-inset ring-slate-200/70">
                      <span className="truncate">{resolvePurposeLabel(b.purpose, config.visitPurposes)}</span>
                    </span>
                    {b.donationNotes && (
                      <span
                        className="mt-1 block max-w-[var(--size-booking-org-max)] truncate text-[length:var(--text-12)] leading-[1.4] text-slate-500"
                        title={b.donationNotes}
                      >
                        "{b.donationNotes}"
                      </span>
                    )}
                  </td>

                  <td className="px-2 py-3.5 align-top">
                    <div className="flex justify-end">
                      {isPending ? (
                        <span
                          role="status"
                          aria-label={String(t('admin.a11y.processingAction'))}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-brand-primary"
                        >
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        </span>
                      ) : (
                        <BookingOverflowMenu
                          contextLabel={b.visitorName || b.id}
                          items={menuItems}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
