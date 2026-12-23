import React from 'react';
import { ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react';
import type { ActivityLogEntry } from '@/src/types/booking';
import { actionLabel, formatLogDetails, formatLogEntryText, formatTimestamp, outcomeBadgeClass, statusLabel, truncate } from '@/src/components/admin/logs/activityLogUtils';
import { CopyBookingIdButton } from '@/src/components/admin/bookings/CopyBookingIdButton';
import { useI18n } from '@/src/i18n/LanguageContext';

interface ActivityLogTableProps {
  logs: ActivityLogEntry[];
  expandedId: string | null;
  setExpandedId: React.Dispatch<React.SetStateAction<string | null>>;
  onOpenDetail: (log: ActivityLogEntry) => void;
}

export const ActivityLogTable: React.FC<ActivityLogTableProps> = ({ logs, expandedId, setExpandedId, onOpenDetail }) => {
  const { t, language } = useI18n();
  return (
  <div className="overflow-x-auto rounded-xl border border-slate-200">
    <table className="w-full min-w-full border-collapse text-left md:min-w-[1040px]">
      <thead className="bg-slate-50 text-[length:var(--text-10)] font-semibold uppercase tracking-wider text-slate-500 sm:text-2xs">
        <tr>
          <th scope="col" className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">{String(t('admin.logs.colTime'))}</th>
          <th scope="col" className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">{String(t('admin.logs.colAction'))}</th>
          <th scope="col" className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">{String(t('admin.logs.colActor'))}</th>
          <th scope="col" className="hidden whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">{String(t('admin.logs.colTarget'))}</th>
          <th scope="col" className="hidden whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">{String(t('admin.logs.colOutcome'))}</th>
          <th scope="col" className="hidden px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">{String(t('admin.logs.colDetail'))}</th>
          <th scope="col" className="whitespace-nowrap px-2.5 py-2 text-center sm:px-3 sm:py-2.5 md:hidden">{String(t('admin.logs.colDetail'))}</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700/80 dark:border-slate-700/80 text-[length:var(--text-11)] text-slate-700 sm:text-xs">
        {logs.map((log) => {
          const expanded = expandedId === log.id;
          const actorPrimary = log.actorDisplayName || log.actor || '-';
          const actorSecondary = log.actorEmail || log.actorRole || '';
          const target = [log.targetType, log.targetId || log.bookingId].filter(Boolean).join(': ') || '-';
          const outcome = log.outcome || (log.status ? (log.status === 'failed' ? 'failure' : log.status === 'sent' ? 'success' : log.status) : '');
          return (
            <React.Fragment key={`${log.id}-${log.timestamp}`}>
              <tr className={`align-middle transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/45 ${expanded ? 'bg-slate-50/40 dark:bg-slate-800/35' : ''}`}>
                <td className="whitespace-nowrap px-2.5 py-2 text-slate-500 sm:px-3 sm:py-2.5">{formatTimestamp(log.timestamp)}</td>
                <td className="whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5">
                  <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">{actionLabel(log.action, language)}</span>
                </td>
                <td className="px-2.5 py-2 sm:px-3 sm:py-2.5">
                  <div className="font-medium text-slate-700">{actorPrimary}</div>
                  {actorSecondary ? <div className="text-[length:var(--text-10)] text-slate-500">{actorSecondary}</div> : null}
                </td>
                <td className="hidden whitespace-nowrap px-2.5 py-2 font-mono text-[length:var(--text-10)] text-slate-600 sm:px-3 sm:py-2.5 sm:text-[length:var(--text-11)] md:table-cell">{target}</td>
                <td className="hidden whitespace-nowrap px-2.5 py-2 sm:px-3 sm:py-2.5 md:table-cell">
                  {outcome ? (
                    <span className={`inline-flex rounded-md px-2 py-0.5 text-[length:var(--text-10)] font-semibold ring-1 sm:text-[length:var(--text-11)] ${outcomeBadgeClass(outcome)}`}>
                      {statusLabel(outcome, language)}
                    </span>
                  ) : <span className="text-slate-500">-</span>}
                </td>
                <td className="hidden min-w-[260px] px-2.5 py-2 leading-relaxed text-slate-600 sm:px-3 sm:py-2.5 md:table-cell">
                  <div className="flex items-start gap-1">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : log.id)}
                      className="flex min-w-0 flex-1 items-start gap-2 text-left"
                      aria-expanded={expanded}
                    >
                      <span className="block max-w-[420px] truncate xl:max-w-[560px]" title={formatLogDetails(log.details, language) || '-'}>
                        {truncate(formatLogDetails(log.details, language) || '-', 90)}
                      </span>
                      {expanded ? <ChevronUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" /> : <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />}
                    </button>
                    <CopyBookingIdButton
                      value={formatLogEntryText(log, language)}
                      label={String(t('admin.logs.copyLogDetail'))}
                      copiedLabel={String(t('admin.logs.copiedLogDetail'))}
                      className="h-7 w-7 shrink-0"
                    />
                  </div>
                </td>
                <td className="px-2.5 py-2 text-center sm:px-3 sm:py-2.5 md:hidden">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(log)}
                      className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
                      aria-label={String(t('admin.logs.viewLogDetailFor', { action: actionLabel(log.action, language) }))}
                    >
                      <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <CopyBookingIdButton
                      value={formatLogEntryText(log, language)}
                      label={String(t('admin.logs.copyLogDetail'))}
                      copiedLabel={String(t('admin.logs.copiedLogDetail'))}
                      className="h-8 w-8 shrink-0"
                    />
                  </div>
                </td>
              </tr>
              {expanded && (
                <tr className="hidden bg-slate-50/60 dark:bg-slate-800/35 md:table-row">
                  <td colSpan={6} className="px-3 py-3 text-[length:var(--text-11)] text-slate-600 sm:text-xs">
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldDetail'))}:</span> <span className="whitespace-pre-wrap break-words">{formatLogDetails(log.details, language) || '-'}</span></div>
                      <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldActorId'))}:</span> {log.actorUserId || '-'}</div>
                      <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldRole'))}:</span> {log.actorRole || '-'}</div>
                      <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldRequestId'))}:</span> {log.requestId || '-'}</div>
                      <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldIp'))}:</span> {log.ipAddress || '-'}</div>
                      <div><span className="font-medium text-slate-700">{String(t('admin.logs.fieldUa'))}:</span> <span className="break-all">{log.userAgent || '-'}</span></div>
                      <div className="sm:col-span-2 lg:col-span-3"><span className="font-medium text-slate-700">{String(t('admin.logs.fieldPrevious'))}:</span> <span className="whitespace-pre-wrap break-all">{log.previousValue || '-'}</span></div>
                      <div className="sm:col-span-2 lg:col-span-3"><span className="font-medium text-slate-700">{String(t('admin.logs.fieldNew'))}:</span> <span className="whitespace-pre-wrap break-all">{log.newValue || '-'}</span></div>
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          );
        })}
      </tbody>
    </table>
  </div>
  );
};
