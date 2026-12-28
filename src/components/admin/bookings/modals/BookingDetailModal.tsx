import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Clock3, X } from 'lucide-react';
import type { Booking, BookingStatusHistoryEntry, SystemConfig } from '@/src/types/booking';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { BookingStatusBadge } from '@/src/components/admin/shared/BookingStatusBadge';
import { CopyBookingIdButton } from '@/src/components/admin/bookings/CopyBookingIdButton';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/src/components/ui/drawer';
import { BookingDetailInfo } from '@/src/components/admin/bookings/modals/BookingDetailInfo';
import { BookingDetailCalendar } from '@/src/components/admin/bookings/modals/BookingDetailCalendar';
import { BookingDetailFooter } from '@/src/components/admin/bookings/modals/BookingDetailFooter';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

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
  onFetchStatusHistory?: (bookingId: string) => Promise<BookingStatusHistoryEntry[]>;
  onClose: () => void;
}

function formatHistoryTime(value: string, language: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value || '-';
  return d.toLocaleString(language === 'en' ? 'en-US' : 'id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  booking, config, isBusy = false, onApprove, onComplete, onCancel, onDecline, onMarkNoShow, onSyncCalendar, onFetchStatusHistory, onClose
}) => {
  const { t, language } = useI18n();
  const tr = useAdminGlossary();
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [desktopClosing, setDesktopClosing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [history, setHistory] = useState<BookingStatusHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const isMobile = useMediaQuery('(max-width: 639px)');

  useEffect(() => {
    let alive = true;
    const fallback: BookingStatusHistoryEntry[] = booking.id && booking.createdAt
      ? [{
          id: `synthetic-${booking.id}`,
          timestamp: booking.createdAt,
          action: 'BOOKING_CREATED',
          status: 'pending',
          actor: 'System',
          how: 'public_submit',
          source: 'booking_record',
          details: String(t('admin.bookings.statusHistoryFallbackDetail')),
        }]
      : [];
    if (!onFetchStatusHistory || !booking.id) {
      setHistory(fallback);
      setHistoryLoading(false);
      return;
    }
    setHistoryLoading(true);
    onFetchStatusHistory(booking.id)
      .then((rows) => {
        if (!alive) return;
        const list = Array.isArray(rows) ? rows.slice() : [];
        const hasCreated = list.some((r) => r.action === 'BOOKING_CREATE' || r.action === 'BOOKING_CREATED');
        if (!hasCreated && fallback.length) list.unshift(fallback[0]);
        setHistory(list);
      })
      .catch(() => { if (alive) setHistory(fallback); })
      .finally(() => { if (alive) setHistoryLoading(false); });
    return () => { alive = false; };
  }, [booking.id, booking.createdAt, onFetchStatusHistory, t]);

  const statusLabel = (status: string): string => {
    const raw = String(status || '').replace(/^status\./, '');
    const map: Record<string, string> = {
      pending: String(t('admin.bookings.statusPending')),
      approved: String(t('admin.bookings.statusApproved')),
      declined: String(t('admin.bookings.statusDeclined')),
      completed: String(t('admin.bookings.statusCompleted')),
      cancelled: String(t('admin.bookings.statusCancelled')),
      no_show: String(t('admin.bookings.statusNoShow')),
    };
    return map[raw] || raw || '-';
  };

  const howLabel = (how?: string): string => {
    if (how === 'automated') return String(t('admin.bookings.howAutomated'));
    if (how === 'manual') return String(t('admin.bookings.howManual'));
    if (how === 'public_submit') return String(t('admin.bookings.howPublicSubmit'));
    return '';
  };

  const dismissDesktop = useCallback(() => {
    if (desktopClosing) return;
    setDesktopClosing(true);
    window.setTimeout(() => onClose(), 150);
  }, [desktopClosing, onClose]);

  const handleDrawerOpenChange = useCallback((open: boolean) => {
    if (open) return;
    setDrawerOpen(false);
    window.setTimeout(() => onClose(), 300);
  }, [onClose]);

  const dialogRef = useDialogA11y<HTMLDivElement>(!isMobile && !desktopClosing, dismissDesktop);

  const handleSyncCalendar = async () => {
    if (!onSyncCalendar || syncBusy) return;
    setSyncBusy(true);
    setSyncMessage(null);
    const result = await onSyncCalendar(booking.id);
    setSyncBusy(false);
    setSyncMessage({ ok: result.ok, text: result.message || (result.ok ? String(t('admin.bookings.syncSuccess')) : String(t('admin.bookings.syncFailed'))) });
  };

  const header = (
    <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div className="min-w-0">
        {isMobile ? (
          <DrawerTitle id="booking-detail-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">{tr('Rincian Reservasi')}</DrawerTitle>
        ) : (
          <h2 id="booking-detail-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">{tr('Rincian Reservasi')}</h2>
        )}
        {isMobile ? <DrawerDescription className="sr-only">{tr('Detail reservasi pengunjung')}</DrawerDescription> : <p className="sr-only">{tr('Detail reservasi pengunjung')}</p>}
        <div className="mt-0.5 flex items-center gap-1">
          <p className="font-mono text-xs font-medium text-brand-dark">{booking.id}</p>
          <span className="inline-flex"><CopyBookingIdButton value={booking.id} className="h-5 w-5" iconClassName="h-3 w-3" /></span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <BookingStatusBadge status={booking.status} size="md" />
        {isMobile ? (
          <DrawerClose asChild>
            <button type="button" aria-label={String(t('admin.a11y.closeBookingDetail'))} className="inline-flex h-[26px] w-[26px] touch-auto items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </DrawerClose>
        ) : (
          <button type="button" onClick={dismissDesktop} aria-label={String(t('admin.a11y.closeBookingDetail'))} className="inline-flex h-[26px] w-[26px] touch-auto items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  const body = (
    <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm text-slate-700 sm:px-6">
      <BookingDetailInfo booking={booking} config={config} />
      <BookingDetailCalendar booking={booking} config={config} onSyncCalendar={onSyncCalendar} syncBusy={syncBusy} syncMessage={syncMessage} onSync={() => void handleSyncCalendar()} />
      <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{String(t('admin.bookings.statusProgress'))}</span>
        </div>
        {historyLoading ? (
          <p className="text-xs text-slate-500">{String(t('admin.bookings.loadingStatusHistory'))}</p>
        ) : history.length === 0 ? (
          <p className="text-xs text-slate-500">{String(t('admin.bookings.noStatusHistory'))}</p>
        ) : (
          <ol className="space-y-0">
            {history.map((h, i) => (
              <li key={h.id} className="relative pb-2 pl-4 text-xs last:pb-0">
                {i < history.length - 1 && (
                  <span className="absolute left-[2px] top-[8px] bottom-[-2px] border-l border-dotted border-brand-dark/60" aria-hidden="true" />
                )}
                <span className="absolute left-0 top-1.5 h-1.5 w-1.5 rounded-full bg-brand-dark" aria-hidden="true" />
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-medium text-slate-800">{statusLabel(h.status)}</span>
                  {howLabel(h.how) && <span className="rounded bg-white px-1.5 py-0.5 text-[10px] text-slate-500 ring-1 ring-slate-200">{howLabel(h.how)}</span>}
                  <span className="text-slate-400">{formatHistoryTime(h.timestamp, language)}</span>
                </div>
                <div className="text-slate-500">
                  {h.actor || '-'}{h.source ? ` · ${h.source}` : ''}{h.previousStatus ? ` · ${statusLabel(String(h.previousStatus))} → ${statusLabel(String(h.status))}` : ''}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );

  const footer = <BookingDetailFooter booking={booking} isBusy={isBusy} onApprove={onApprove} onComplete={onComplete} onCancel={onCancel} onDecline={onDecline} onMarkNoShow={onMarkNoShow} />;

  if (isMobile) {
    return (
      <Drawer open={drawerOpen} onOpenChange={handleDrawerOpenChange}>
        <DrawerContent className="max-h-[var(--size-drawer-max-h)]">{header}{body}{footer}</DrawerContent>
      </Drawer>
    );
  }

  return createPortal(
    <div className={`fixed inset-0 z-[var(--z-modal)] overflow-y-auto bg-slate-900/50 backdrop-blur-sm animate-fade ${desktopClosing ? 'animate-fade-out' : ''}`}>
      <div
        className="flex min-h-full items-center justify-center p-4"
        onClick={(e) => { if (e.target === e.currentTarget) dismissDesktop(); }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-detail-title"
          tabIndex={-1}
          className={[
            'relative flex max-h-[var(--size-modal-max-h)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl outline-none motion-reduce:animate-none',
            desktopClosing ? 'animate-pop-out' : 'animate-pop',
          ].join(' ')}
        >
          {header}{body}{footer}
        </div>
      </div>
    </div>,
    document.body
  );
};
