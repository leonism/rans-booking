import React from 'react';
import { AlertCircle, CalendarX2, Inbox, SearchX, WifiOff, RefreshCw, Clock3 } from 'lucide-react';

type StateKind = 'empty' | 'no_results' | 'error' | 'offline' | 'slow';

interface ViewStatePanelProps {
  kind: StateKind;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
  className?: string;
  compact?: boolean;
}

const DEFAULT_ICON: Record<StateKind, React.ReactNode> = {
  empty: <Inbox className="h-6 w-6" aria-hidden="true" />,
  no_results: <SearchX className="h-6 w-6" aria-hidden="true" />,
  error: <AlertCircle className="h-6 w-6" aria-hidden="true" />,
  offline: <WifiOff className="h-6 w-6" aria-hidden="true" />,
  slow: <Clock3 className="h-6 w-6" aria-hidden="true" />,
};

const TONE: Record<StateKind, string> = {
  empty: 'text-slate-400 bg-slate-100/80 ring-slate-200/70',
  no_results: 'text-slate-400 bg-slate-100/80 ring-slate-200/70',
  error: 'text-red-500 bg-red-50 ring-red-200/70',
  offline: 'text-amber-600 bg-amber-50 ring-amber-200/70',
  slow: 'text-amber-600 bg-amber-50 ring-amber-200/70',
};

export const ViewStatePanel: React.FC<ViewStatePanelProps> = ({
  kind,
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className = '',
  compact = false,
}) => {
  const role = kind === 'error' || kind === 'offline' ? 'alert' : 'status';
  return (
    <div
      role={role}
      aria-live={kind === 'slow' ? 'polite' : undefined}
      className={`flex flex-col items-center justify-center text-center ${compact ? 'py-8 px-4' : 'py-10 px-6'} ${className}`}
    >
      <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ring-1 ${TONE[kind]}`}>
        {icon ?? DEFAULT_ICON[kind]}
      </div>
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p> : null}
      {onAction && actionLabel ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
};

export const EmptyRecordsIcon = CalendarX2;
