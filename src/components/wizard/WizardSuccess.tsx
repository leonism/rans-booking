import React, { useState } from 'react';
import { Calendar as CalendarIcon, CalendarPlus, Check, CheckCircle2, Copy, ExternalLink, Share2 } from 'lucide-react';
import type { Booking, SystemConfig } from '@/src/types/booking';
import { formatDisplayDate, formatDisplayTimeRange, normalizeTimezone } from '@/src/utils/date';
import { useI18n } from '@/src/i18n/LanguageContext';
import { downloadIcsFile, generateGoogleCalendarUrl, getWhatsAppShareUrl } from '@/src/components/wizard/wizardUtils';
import { SuccessConfetti } from '@/src/components/wizard/SuccessConfetti';

interface WizardSuccessProps {
  booking: Booking;
  config: SystemConfig;
  onCreateNew: () => void;
  onManageBooking?: () => void;
}

export const WizardSuccess: React.FC<WizardSuccessProps> = ({ booking, config, onCreateNew, onManageBooking }) => {
  const { t } = useI18n();
  const [copiedBookingId, setCopiedBookingId] = useState(false);
  const [copiedConfirmationCode, setCopiedConfirmationCode] = useState(false);

  const handleCopyBookingId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedBookingId(true);
    setTimeout(() => setCopiedBookingId(false), 3000);
  };

  const handleCopyConfirmationCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedConfirmationCode(true);
    setTimeout(() => setCopiedConfirmationCode(false), 3000);
  };

  const confettiEnabled = config.publicContent?.successConfettiEnabled !== false;
  const confettiStyle = config.publicContent?.successConfettiStyle || 'fireworks';

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6">
      <SuccessConfetti enabled={confettiEnabled} style={confettiStyle} />
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-center relative overflow-hidden">
        <div
          className="flex items-center justify-center gap-2 mb-3 animate-rise-in"
          style={{ animationDelay: 'var(--delay-0)' }}
        >
          <span className="text-xl">✨</span>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-primary to-brand-accent text-white flex items-center justify-center shadow-md shadow-rose-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="text-xl">🎉</span>
        </div>

        <h2
          className="font-jakarta font-bold text-3xl sm:text-4xl text-slate-900 tracking-tight mb-2 animate-rise-in"
          style={{ animationDelay: 'var(--delay-1)' }}
        >
          {t('wizard.successThanks', { name: booking.visitorName || '' })}
        </h2>
        <p
          className="text-sm text-slate-600 max-w-lg mx-auto mb-6 leading-relaxed animate-rise-in whitespace-pre-line"
          style={{ animationDelay: 'var(--delay-2)' }}
        >
          {(() => {
            const custom = config.publicContent?.successMessage?.trim();
            if (custom) {
              // Strip leftover "Terimakasih"/"Terima kasih" fragments (heading already shows thanks).
              const cleaned = custom
                .replace(/\bTerima\s*kasih\b[,.!]*\s*/gi, '')
                .replace(/\s{2,}/g, ' ')
                .trim();
              if (cleaned) return cleaned;
            }
            return `${t('wizard.successDesc', { email: booking.email })} ${t('wizard.successSpamNote')} ${t('wizard.successContactNote')}`;
          })()}
        </p>

        <div
          className="bg-slate-50 border border-slate-200/90 rounded-2xl p-5 mb-6 text-left max-w-lg mx-auto shadow-2xs animate-rise-in"
          style={{ animationDelay: 'var(--delay-3)' }}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
            <div>
              <span className="text-xs text-slate-500 block font-medium">{t('wizard.bookingCode')}</span>
              <span className="text-base font-semibold text-brand-dark font-mono">{booking.id}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyBookingId(booking.id)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
            >
              {copiedBookingId ? (
                <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="text-emerald-700">{t('wizard.copied')}</span>
                </span>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t('wizard.copyCode')}</span>
                </>
              )}
            </button>
          </div>
          {booking.confirmationCode && (
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 mb-3">
              <div>
                <span className="text-xs text-slate-500 block font-medium">{t('wizard.confirmationCode')}</span>
                <span className="text-base font-semibold text-brand-primary font-mono">{booking.confirmationCode}</span>
                <span className="mt-0.5 block text-[length:var(--text-11)] text-slate-500">{t('wizard.confirmationCodeHint')}</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyConfirmationCode(booking.confirmationCode)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 flex items-center gap-1.5 shadow-2xs transition-all active:scale-95 cursor-pointer"
              >
                {copiedConfirmationCode ? (
                  <span role="status" aria-live="polite" className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">{t('wizard.copied')}</span>
                  </span>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>{t('wizard.copyCode')}</span>
                  </>
                )}
              </button>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block">{t('wizard.visitDateLabel')}</span>
              <span className="font-semibold text-slate-900">{formatDisplayDate(booking.visitDate, config.dateFormat)}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{t('wizard.sessionTime')}</span>
              <span className="font-semibold text-slate-900">
                {formatDisplayTimeRange(booking.timeSlotStart, booking.timeSlotEnd, config.timeFormat)} {normalizeTimezone(config.timezone)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">{t('wizard.attendeeCount')}</span>
              <span className="font-semibold text-slate-900">
                {booking.visitorCount} {t('wizard.people')}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">{t('wizard.statusLabel')}</span>
              <span className="font-semibold text-emerald-700">
                {booking.status === 'approved' ? t('wizard.statusApproved') : t('wizard.statusPending')}
              </span>
            </div>
          </div>
          {booking.donationNotes && (
            <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs">
              <span className="text-slate-500 block mb-0.5">{t('wizard.donationNoteLabel')}</span>
              <p className="text-slate-700 italic">"{booking.donationNotes}"</p>
            </div>
          )}
        </div>

        <div className="space-y-3 max-w-lg mx-auto">
          <a
            href={generateGoogleCalendarUrl(booking, config, t)}
            target="_blank"
            rel="noreferrer"
            title={t('wizard.saveGoogleCalendar')}
            className="w-full py-2.5 px-4 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs flex items-center justify-center gap-2 transition-colors"
          >
            <CalendarPlus className="w-4 h-4 text-blue-600" />
            <span>{t('wizard.saveGoogleCalendar')}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => downloadIcsFile(booking, config, t)}
              className="w-full py-2.5 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <CalendarIcon className="w-4 h-4 text-slate-600" />
              <span>{t('wizard.downloadIcs')}</span>
            </button>

            <a
              href={getWhatsAppShareUrl(booking, config, t)}
              target="_blank"
              rel="noreferrer"
              title={t('wizard.sendProofWhatsapp')}
              className="w-full py-2.5 px-3 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-4 h-4 text-emerald-600" />
              <span>{t('wizard.sendProofWhatsapp')}</span>
            </a>
          </div>

          {config.publicContent?.donationLinkUrl ? (
            <a
              href={config.publicContent.donationLinkUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full py-2.5 px-4 text-xs font-semibold text-brand-dark bg-brand-light hover:bg-rose-100 border border-rose-200 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>{t('wizard.supportDonation')}</span>
            </a>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {onManageBooking && (
              <button
                type="button"
                onClick={onManageBooking}
                className="inline-flex items-center justify-center rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
              >
                {t('wizard.manageBooking')}
              </button>
            )}
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center justify-center rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
            >
              {t('wizard.createNew')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
