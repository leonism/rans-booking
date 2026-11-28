import React, { useCallback, useState } from 'react';
import { Ban, CalendarCheck2, CalendarPlus, Loader2, Mail, Phone, RefreshCw, UserX, X } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { resolvePurposeLabel } from '@/src/data/mockDatabase';
import { formatDisplayDate, formatDisplayTimeRange, formatWhatsappDisplay, toWhatsAppNumber, normalizeTimezone } from '@/src/utils/date';
import { openBookingGoogleCalendar } from '@/src/utils/ics';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useBottomSheet } from '@/src/hooks/useBottomSheet';
import { BookingStatusBadge } from '@/src/components/admin/shared/BookingStatusBadge';
import { CopyBookingIdButton } from '@/src/components/admin/bookings/CopyBookingIdButton';

interface BookingDetailModalProps {
  booking: Booking;
  config: SystemConfig;
  isBusy?: boolean;
  onApprove?: (id: string) => void;
  onComplete?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDecline?: (booking: Booking) => void;
  onMarkNoShow?: (id: string) => void;
  onSyncCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  onClose: () => void;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  booking,
  config,
  isBusy = false,
  onApprove,
  onComplete,
  onCancel,
  onDecline,
  onMarkNoShow,
  onSyncCalendar,
  onClose
}) => {
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const { panelRef, overlayRef, dragging, closing, dismiss, dragHandlers } = useBottomSheet({
    onClose
  });
  // Escape / Tab trap stay off once the exit animation starts.
  const dialogRef = useDialogA11y<HTMLDivElement>(!closing, dismiss);
  // The panel is both the focus container and the thing the gesture moves.
  const attachPanel = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      dialogRef.current = node;
    },
    [dialogRef, panelRef]
  );

  const waNumber = toWhatsAppNumber(String(booking.whatsapp || ''));
  const waLink = waNumber ? `https://wa.me/${waNumber}` : null;

  const canSyncCalendar =
    booking.status === 'approved' ||
    booking.status === 'completed' ||
    booking.status === 'declined' ||
    booking.status === 'cancelled' ||
    booking.status === 'no_show';
  const calendarSynced = !!booking.calendarEventId;

  const handleSyncCalendar = async () => {
    if (!onSyncCalendar || syncBusy) return;
    setSyncBusy(true);
    setSyncMessage(null);
    const result = await onSyncCalendar(booking.id);
    setSyncBusy(false);
    setSyncMessage({
      ok: result.ok,
      text: result.message || (result.ok ? 'Sinkronisasi kalender berhasil.' : 'Gagal menyinkronkan kalender.')
    });
  };

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm animate-fade sm:items-center sm:p-4 ${
        closing ? 'sm:animate-fade-out' : ''
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div
        ref={attachPanel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-detail-title"
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.25rem] border border-slate-200 bg-white shadow-xl outline-none motion-reduce:animate-none sm:max-h-[90vh] sm:rounded-2xl ${
          closing ? 'animate-sheet-down sm:animate-pop-out' : 'animate-sheet-up sm:animate-pop'
        }`}
      >
        {/* Drag surface: the grip and header only, so the scrollable body keeps
            native scrolling and the footer keeps its buttons. */}
        <div
          {...dragHandlers}
          className="touch-none select-none"
          data-sheet-drag
        >
          <div className="flex justify-center pt-2 pb-0 sm:hidden" aria-hidden="true">
            <span
              className={`h-1 w-10 rounded-full transition-colors ${dragging ? 'bg-slate-400' : 'bg-slate-200'}`}
            />
          </div>
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
            <div className="min-w-0">
              <h3 id="booking-detail-title" className="text-[17px] font-semibold tracking-tight text-slate-900 sm:text-lg">
                Rincian Reservasi
              </h3>
              <div className="mt-0.5 flex items-center gap-1">
                <p className="font-mono text-xs font-medium text-brand-dark">{booking.id}</p>
                <span className="hidden lg:inline-flex">
                  <CopyBookingIdButton value={booking.id} className="h-5 w-5" iconClassName="h-3 w-3" />
                </span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <BookingStatusBadge status={booking.status} size="md" />
              <button
                type="button"
                onClick={dismiss}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="Tutup rincian reservasi"
                className="inline-flex h-[26px] w-[26px] touch-auto items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm text-slate-700 sm:px-6">
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100 sm:grid-cols-2">
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Nama Pengunjung</span>
              <span className="mt-0.5 block font-semibold text-slate-900">{booking.visitorName || '—'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Organisasi</span>
              <span className="mt-0.5 block font-medium text-slate-900">{booking.organization || '—'}</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Email</span>
              {booking.email ? (
                <a
                  href={`mailto:${booking.email}`}
                  title={`Kirim email ke ${booking.email}`}
                  className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-brand-dark hover:underline"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {booking.email}
                </a>
              ) : (
                <span className="mt-0.5 block text-slate-500">—</span>
              )}
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">WhatsApp</span>
              {waLink ? (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noreferrer"
                  title="Buka WhatsApp"
                  className="mt-0.5 inline-flex items-center gap-1.5 font-mono font-medium text-emerald-700 hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatWhatsappDisplay(booking.whatsapp)}
                </a>
              ) : (
                <span className="mt-0.5 block text-slate-500">—</span>
              )}
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Tanggal</span>
              <span className="mt-0.5 block font-semibold text-slate-900">{formatDisplayDate(booking.visitDate, config.dateFormat)}</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Waktu</span>
              <span className="mt-0.5 block font-mono font-semibold text-slate-900">
                {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Jumlah</span>
              <span className="mt-0.5 block font-semibold tabular-nums text-slate-900">{booking.visitorCount} orang</span>
            </div>
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Tujuan</span>
              <span className="mt-0.5 block font-medium text-slate-900">{resolvePurposeLabel(booking.purpose, config.visitPurposes)}</span>
            </div>
          </div>

          {booking.donationNotes && (
            <div>
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Catatan / Donasi</span>
              <p className="rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 ring-1 ring-slate-100">
                "{booking.donationNotes}"
              </p>
            </div>
          )}

          {booking.adminNotes && (
            <div>
              <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Catatan Pengurus</span>
              <p className="rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-900 ring-1 ring-amber-200/70">
                {booking.adminNotes}
              </p>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="mb-1 block text-[11px] font-medium uppercase tracking-[0.04em] text-slate-500">Google Calendar</span>
                {onSyncCalendar ? (
                  <>
                    <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                      <CalendarCheck2 className={`h-4 w-4 ${calendarSynced ? 'text-emerald-600' : 'text-slate-400'}`} aria-hidden="true" />
                      <span>
                        {calendarSynced
                          ? 'Tersinkron'
                          : canSyncCalendar
                            ? 'Belum tersinkron'
                            : 'Belum relevan untuk status ini'}
                      </span>
                    </div>
                    {booking.calendarSyncedAt && (
                      <p className="mt-0.5 text-xs text-slate-500">Terakhir sinkron: {new Date(booking.calendarSyncedAt).toLocaleString('id-ID')}</p>
                    )}
                    {!booking.calendarSyncedAt && booking.calendarEventId && (
                      <p className="mt-0.5 text-xs text-slate-500">Event ID tersimpan.</p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-slate-600">Buka acara ini di Google Calendar.</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openBookingGoogleCalendar(booking, config)}
                  aria-label="Buka di Google Calendar"
                  title="Buka di Google Calendar"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                </button>
                {onSyncCalendar && (
                  <button
                    type="button"
                    onClick={handleSyncCalendar}
                    disabled={syncBusy || !canSyncCalendar}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {syncBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                    Resync Kalender
                  </button>
                )}
              </div>
            </div>
            {syncMessage && (
              <p className={`mt-2 text-xs ${syncMessage.ok ? 'text-emerald-700' : 'text-red-700'}`}>
                {syncMessage.text}
              </p>
            )}
          </div>
        </div>

        {((booking.status === 'pending' && onApprove && onDecline) || (booking.status === 'approved' && (onComplete || onCancel || onMarkNoShow))) && (
          <div
            className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white px-4 py-3 sm:px-6"
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            {booking.status === 'pending' && onApprove && onDecline && (
              <>
                <button
                  type="button"
                  onClick={() => onApprove(booking.id)}
                  disabled={isBusy}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Setujui
                </button>
                <button
                  type="button"
                  onClick={() => onDecline(booking)}
                  disabled={isBusy}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Tolak
                </button>
              </>
            )}
            {booking.status === 'approved' && (onComplete || onCancel || onMarkNoShow) && (
              <>
                {onComplete && (
                  <button
                    type="button"
                    onClick={() => onComplete(booking.id)}
                    disabled={isBusy}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                    Selesai
                  </button>
                )}
                {onMarkNoShow && (
                  <button
                    type="button"
                    onClick={() => onMarkNoShow(booking.id)}
                    disabled={isBusy}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <UserX className="h-4 w-4" aria-hidden="true" />
                    )}
                    Tidak Hadir
                  </button>
                )}
                {onCancel && (
                  <button
                    type="button"
                    onClick={() => onCancel(booking.id)}
                    disabled={isBusy}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Ban className="h-4 w-4" aria-hidden="true" />
                    )}
                    Batalkan
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
