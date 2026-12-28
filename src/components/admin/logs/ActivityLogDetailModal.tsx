import React, { useCallback, useState } from 'react';
import { X } from 'lucide-react';
import type { ActivityLogEntry } from '@/src/types/booking';
import { actionLabel, formatLogDetails, formatTimestamp, outcomeBadgeClass, statusLabel } from '@/src/components/admin/logs/activityLogUtils';
import { useDialogA11y } from '@/src/hooks/useDialogA11y';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from '@/src/components/ui/drawer';
import { useI18n } from '@/src/i18n/LanguageContext';

interface ActivityLogDetailModalProps {
  log: ActivityLogEntry;
  onClose: () => void;
}

export const ActivityLogDetailModal: React.FC<ActivityLogDetailModalProps> = ({ log, onClose }) => {
  const { t, language } = useI18n();
  const isMobile = useMediaQuery('(max-width: 639px)');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const handleDrawerOpenChange = useCallback((open: boolean) => {
    if (open) return;
    setDrawerOpen(false);
    window.setTimeout(() => onClose(), 300);
  }, [onClose]);
  const dialogRef = useDialogA11y<HTMLDivElement>(!isMobile, onClose);
  const outcome = log.outcome || (log.status ? (log.status === 'failed' ? 'failure' : log.status === 'sent' ? 'success' : log.status) : '');

  const header = (
    <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {isMobile ? (
            <DrawerTitle id="activity-log-detail-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {String(t('admin.logs.detailTitle'))}
            </DrawerTitle>
          ) : (
            <h3 id="activity-log-detail-title" className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {String(t('admin.logs.detailTitle'))}
            </h3>
          )}
          {isMobile ? (
            <DrawerDescription className="mt-1 text-xs text-slate-500">{formatTimestamp(log.timestamp)}</DrawerDescription>
          ) : (
            <p className="mt-1 text-xs text-slate-500">{formatTimestamp(log.timestamp)}</p>
          )}
        </div>
        {isMobile ? (
          <DrawerClose asChild>
            <button
              type="button"
              aria-label={String(t('admin.a11y.closeLogDetail'))}
              className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </DrawerClose>
        ) : (
          <button
            type="button"
            onClick={onClose}
            aria-label={String(t('admin.a11y.closeLogDetail'))}
            className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  const body = (
    <div className="grid gap-3 px-4 py-4 text-xs text-slate-600 sm:grid-cols-2 sm:px-6 sm:text-[length:var(--text-13)]">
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
  );

  if (isMobile) {
    return (
      <Drawer open={drawerOpen} onOpenChange={handleDrawerOpenChange}>
        <DrawerContent className="max-h-[90dvh] overflow-hidden" aria-labelledby="activity-log-detail-title">
          {header}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {body}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center overflow-y-auto bg-slate-900/50 p-3 backdrop-blur-sm animate-fade sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="my-auto max-h-[85dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-xl ring-1 ring-slate-200/80"
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-log-detail-title"
        tabIndex={-1}
      >
        {header}
        {body}
      </div>
    </div>
  );
};
