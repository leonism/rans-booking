import React from 'react';
import { CalendarCheck2, CalendarPlus, Loader2, RefreshCw } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { openBookingGoogleCalendar } from '@/src/utils/ics';
import { isBookingVisitPast } from '@/src/utils/bookingCompletion';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface BookingDetailCalendarProps {
  booking: Booking;
  config: SystemConfig;
  onSyncCalendar?: (id: string) => Promise<{ ok: boolean; message?: string; booking?: Booking }>;
  syncBusy: boolean;
  syncMessage: { ok: boolean; text: string } | null;
  onSync: () => void;
}

export const BookingDetailCalendar: React.FC<BookingDetailCalendarProps> = ({ booking, config, onSyncCalendar, syncBusy, syncMessage, onSync }) => {
  const { t, language } = useI18n();
  const tr = useAdminGlossary();
  const canSyncCalendar = ['approved', 'completed', 'declined', 'cancelled', 'no_show'].includes(booking.status);
  const visitPast = isBookingVisitPast(booking);
  const calendarSynced = !!booking.calendarEventId;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="mb-1 block text-[length:var(--text-11)] font-medium uppercase tracking-[length:var(--tracking-label)] text-slate-500">Google Calendar</span>
          {onSyncCalendar ? (
            <>
              <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                <CalendarCheck2 className={`h-4 w-4 ${calendarSynced ? 'text-emerald-600' : 'text-slate-400'}`} aria-hidden="true" />
                <span>{calendarSynced ? String(t('admin.bookings.calendarSynced')) : canSyncCalendar ? String(t('admin.bookings.calendarNotSynced')) : String(t('admin.bookings.calendarNotRelevant'))}</span>
              </div>
              {booking.calendarSyncedAt && <p className="mt-0.5 text-xs text-slate-500">{String(t('admin.bookings.lastSyncedAt', { time: new Date(booking.calendarSyncedAt).toLocaleString(language === 'en' ? 'en-US' : 'id-ID') }))}</p>}
              {!booking.calendarSyncedAt && booking.calendarEventId && <p className="mt-0.5 text-xs text-slate-500">{String(t('admin.bookings.eventIdSaved'))}</p>}
            </>
          ) : (
            <p className="text-sm text-slate-600">{tr('Buka acara ini di Google Calendar.')}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openBookingGoogleCalendar(booking, config)}
            disabled={visitPast}
            aria-label={String(t('admin.a11y.openInCalendar'))}
            title={String(t('admin.a11y.openInCalendar'))}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          </button>
          {onSyncCalendar && (
            <button
              type="button"
              onClick={onSync}
              disabled={syncBusy || !canSyncCalendar || visitPast}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {syncBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
              {String(t('admin.bookings.resyncCalendar'))}
            </button>
          )}
        </div>
      </div>
      {syncMessage && <p className={`mt-2 text-xs ${syncMessage.ok ? 'text-emerald-700' : 'text-red-700'}`}>{syncMessage.text}</p>}
    </div>
  );
};
