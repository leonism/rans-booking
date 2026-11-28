import React, { useId } from 'react';
import { Loader2 } from 'lucide-react';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';

type ConfirmDialogTone = 'danger' | 'warning' | 'default';

interface ConfirmDialogProps {
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
  confirmDisabled?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}

const CONFIRM_BUTTON_CLASSES: Record<ConfirmDialogTone, string> = {
  danger:
    'bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600',
  warning:
    'bg-amber-600 text-white hover:bg-amber-700 focus-visible:outline-amber-600',
  default:
    'bg-brand-primary text-white hover:bg-brand-dark focus-visible:outline-brand-primary'
};

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  tone = 'danger',
  confirmDisabled = false,
  busy = false,
  onConfirm,
  onCancel,
  children
}) => {
  const titleId = useId();
  const descriptionId = useId();
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(
    true,
    onCancel,
    { controlled: false }
  );

  if (!mounted) return null;

  const handleConfirm = () => {
    if (busy || confirmDisabled) return;
    requestClose(() => onConfirm());
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4 ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) requestClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={`relative w-full max-w-md overflow-hidden rounded-t-[1.25rem] border border-slate-200 bg-white shadow-xl outline-none sm:rounded-2xl ${closing ? 'animate-pop-out' : 'animate-pop'}`}
      >
        <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-slate-200" />
        </div>
        <div className="p-4 sm:p-6">
          <h3 id={titleId} className="text-[17px] font-semibold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h3>
          {description ? (
            <div id={descriptionId} className="mt-1 text-sm leading-snug text-slate-500">
              {description}
            </div>
          ) : null}

          {children ? <div className="mt-4">{children}</div> : null}

          <div
            className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end"
            style={{ paddingBottom: 'max(0rem, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={() => requestClose()}
              disabled={busy}
              className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={busy || confirmDisabled}
              data-autofocus
              className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-60 ${CONFIRM_BUTTON_CLASSES[tone]}`}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
