import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { ActivityLogEntry } from '@/src/types/booking';
import { actionLabel, formatLogDetails, formatTimestamp, outcomeBadgeClass, statusLabel } from '@/src/components/admin/logs/activityLogUtils';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useI18n } from '@/src/i18n/LanguageContext';

interface ActivityLogDetailModalProps {
  log: ActivityLogEntry;
  onClose: () => void;
}

export const ActivityLogDetailModal: React.FC<ActivityLogDetailModalProps> = ({ log, onClose }) => {
  const { t, language } = useI18n();
  const dialogRef = useDialogA11y<HTMLDivElement>(true, onClose);
  const outcome = log.outcome || (log.status ? (log.status === 'failed' ? 'failure' : log.status === 'sent' ? 'success' : log.status) : '');

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm animate-fade sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="my-auto max-h-[85dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 shadow-xl ring-1 ring-slate-200/80 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-log-detail-title"
        tabIndex={-1}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="activity-log-detail-title" className="text-base font-semibold text-slate-900">{String(t('admin.logs.detailTitle'))}</h3>
            <p className="mt-0.5 text-xs text-slate-500">{formatTimestamp(log.timestamp)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={String(t('admin.a11y.closeLogDetail'))}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid gap-3 text-xs text-slate-600 sm:grid-cols-2 sm:text-[length:var(--text-13)]">
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.colAction'))}:</span> <span className="break-words">{actionLabel(log.action, language)}</span></div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.colOutcome'))}:</span> {outcome ? <span className={`inline-flex rounded-md px-2 py-0.5 text-[length:var(--text-10)] font-semibold ring-1 sm:text-[length:var(--text-11)] ${outcomeBadgeClass(outcome)}`}>{statusLabel(outcome, language)}</span> : '-'}</div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.actor'))}:</span> <span className="break-words">{log.actorDisplayName || log.actor || '-'}</span></div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.actorEmail'))}:</span> <span className="break-all">{log.actorEmail || '-'}</span></div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.actorRole'))}:</span> {log.actorRole || '-'}</div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldActorId'))}:</span> <span className="break-all">{log.actorUserId || '-'}</span></div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.colTarget'))}:</span> <span className="break-all">{[log.targetType, log.targetId || log.bookingId].filter(Boolean).join(': ') || '-'}</span></div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldRequestId'))}:</span> <span className="break-all">{log.requestId || '-'}</span></div>
          <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldIp'))}:</span> <span className="break-all">{log.ipAddress || String(t('admin.logs.ipUnavailableWebhook'))}</span></div>
          <div className="sm:col-span-2"><span className="font-medium text-slate-700">{'User Agent'}:</span> <span className="break-all">{log.userAgent || '-'}</span></div>
          <div className="sm:col-span-2"><span className="font-medium text-slate-700">{String(t('admin.logs.fieldDetail'))}:</span> <span className="whitespace-pre-wrap break-words">{formatLogDetails(log.details, language) || '-'}</span></div>
          <div className="sm:col-span-2"><span className="font-medium text-slate-700">{String(t('admin.logs.fieldPrevious'))}:</span> <span className="whitespace-pre-wrap break-all">{log.previousValue || '-'}</span></div>
          <div className="sm:col-span-2"><span className="font-medium text-slate-700">{String(t('admin.logs.fieldNew'))}:</span> <span className="whitespace-pre-wrap break-all">{log.newValue || '-'}</span></div>
        </div>
      </div>
    </div>,
    document.body
  );
};
