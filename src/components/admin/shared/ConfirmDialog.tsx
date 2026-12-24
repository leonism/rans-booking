import React, { useId, useState, useCallback } from 'react';
import { Loader2, X } from 'lucide-react';
import { useAnimatedDialog } from '@/src/hooks/useAnimatedDialog';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { useMediaQuery } from '@/src/hooks/useMediaQuery';
import { useI18n } from '@/src/i18n/LanguageContext';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '@/src/components/ui/drawer';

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
  const tr = useAdminGlossary();
  const { t } = useI18n();
  const titleId = useId();
  const descriptionId = useId();
  const isMobile = useMediaQuery('(max-width: 639px)');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const { dialogRef, mounted, closing, requestClose } = useAnimatedDialog<HTMLDivElement>(
    !isMobile,
    onCancel,
    { controlled: false }
  );

  const handleDrawerOpenChange = useCallback((open: boolean) => {
    if (open) return;
    setDrawerOpen(false);
    window.setTimeout(() => onCancel(), 300);
  }, [onCancel]);

  const requestCloseMobile = useCallback(() => {
    if (busy) return;
    handleDrawerOpenChange(false);
  }, [busy, handleDrawerOpenChange]);

  if (!isMobile && !mounted) return null;

  const handleConfirm = () => {
    if (busy || confirmDisabled) return;
    if (isMobile) {
      setDrawerOpen(false);
      window.setTimeout(() => onConfirm(), 300);
      return;
    }
    requestClose(() => onConfirm());
  };

  const header = (
    <div className="border-b border-slate-100 px-4 pb-3 pt-2 sm:px-6 sm:pt-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {isMobile ? (
            <DrawerTitle id={titleId} className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {tr(title)}
            </DrawerTitle>
          ) : (
            <h3 id={titleId} className="text-[length:var(--text-17)] font-semibold tracking-tight text-slate-900 sm:text-lg">
              {tr(title)}
            </h3>
          )}
          {description ? (
            <div id={descriptionId} className="mt-1 text-sm leading-snug text-slate-500">
              {typeof description === 'string' ? tr(description) : description}
            </div>
          ) : null}
        </div>
        {isMobile ? (
          <DrawerClose asChild>
            <button type="button" aria-label={String(t('admin.a11y.close'))} disabled={busy} className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-transparent text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-60">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </DrawerClose>
        ) : null}
      </div>
    </div>
  );

  const body = (
    <>
      {children ? <div className="px-4 py-4 sm:px-6">{children}</div> : null}
      <div className={`flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-4 pt-3 pb-safe-dialog sm:flex-row sm:justify-end sm:px-6 ${children ? '' : ''}`}>
        <button
          type="button"
          onClick={() => (isMobile ? requestCloseMobile() : requestClose())}
          disabled={busy}
          className="min-h-11 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 active:scale-[var(--scale-press-xs)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {tr(cancelLabel)}
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={busy || confirmDisabled}
          data-autofocus
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors active:scale-[var(--scale-press-xs)] focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-60 ${CONFIRM_BUTTON_CLASSES[tone]}`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {tr(confirmLabel)}
        </button>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Drawer open={drawerOpen} onOpenChange={handleDrawerOpenChange}>
        <DrawerContent className="max-h-[var(--size-drawer-max-h)]">
          {header}
          <div className="overflow-y-auto">{body}</div>
        </DrawerContent>
      </Drawer>
    );
  }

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
        {header}
        {body}
      </div>
    </div>
  );
};
