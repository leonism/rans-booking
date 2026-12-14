import React, { useCallback, useState } from 'react';
import { X } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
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
  onClose: () => void;
}

export const BookingDetailModal: React.FC<BookingDetailModalProps> = ({
  booking, config, isBusy = false, onApprove, onComplete, onCancel, onDecline, onMarkNoShow, onSyncCalendar, onClose
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMessage, setSyncMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [desktopClosing, setDesktopClosing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const isMobile = useMediaQuery('(max-width: 639px)');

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
    setSyncMessage({ ok: result.ok, text: result.message || (result.ok ? 'Sinkronisasi kalender berhasil.' : 'Gagal menyinkronkan kalender.') });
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
          <span className="hidden lg:inline-flex"><CopyBookingIdButton value={booking.id} className="h-5 w-5" iconClassName="h-3 w-3" /></span>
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

  return (
    <div className={`fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm animate-fade ${desktopClosing ? 'animate-fade-out' : ''}`}>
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
    </div>
  );
};
