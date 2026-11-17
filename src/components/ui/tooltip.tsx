import * as React from 'react';
import { createPortal } from 'react-dom';

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipContextValue {
  open: boolean;
  show: () => void;
  hide: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentId: string;
  placement: TooltipPlacement;
  delay: number;
  closeDelay: number;
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null);

function useTooltipContext(component: string): TooltipContextValue {
  const ctx = React.useContext(TooltipContext);
  if (!ctx) throw new Error(`${component} must be used within <Tooltip>`);
  return ctx;
}

interface TooltipProps {
  children: React.ReactNode;
  delay?: number;
  closeDelay?: number;
  placement?: TooltipPlacement;
  isDisabled?: boolean;
}

function Tooltip({
  children,
  delay = 400,
  closeDelay = 100,
  placement = 'top',
  isDisabled = false
}: TooltipProps) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const showTimer = React.useRef<number | null>(null);
  const hideTimer = React.useRef<number | null>(null);
  const contentId = React.useId();

  const clearTimers = React.useCallback(() => {
    if (showTimer.current) window.clearTimeout(showTimer.current);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    showTimer.current = null;
    hideTimer.current = null;
  }, []);

  const show = React.useCallback(() => {
    if (isDisabled) return;
    if (hideTimer.current) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
    if (open) return;
    showTimer.current = window.setTimeout(() => setOpen(true), delay);
  }, [closeDelay, delay, isDisabled, open]);

  const hide = React.useCallback(() => {
    if (showTimer.current) {
      window.clearTimeout(showTimer.current);
      showTimer.current = null;
    }
    hideTimer.current = window.setTimeout(() => setOpen(false), closeDelay);
  }, [closeDelay]);

  React.useEffect(() => () => clearTimers(), [clearTimers]);

  React.useEffect(() => {
    if (isDisabled) {
      clearTimers();
      setOpen(false);
    }
  }, [clearTimers, isDisabled]);

  const value = React.useMemo(
    () => ({ open, show, hide, triggerRef, contentId, placement, delay, closeDelay }),
    [open, show, hide, contentId, placement, delay, closeDelay]
  );

  return <TooltipContext.Provider value={value}>{children}</TooltipContext.Provider>;
}

interface TooltipTriggerProps {
  children: React.ReactElement;
  className?: string;
}

function composeEventHandlers<E>(
  theirs: ((event: E) => void) | undefined,
  ours: (event: E) => void
) {
  return (event: E) => {
    theirs?.(event);
    ours(event);
  };
}

function TooltipTrigger({ children, className }: TooltipTriggerProps) {
  const { show, hide, triggerRef, contentId, open } = useTooltipContext('Tooltip.Trigger');

  const child = React.Children.only(children) as React.ReactElement<any>;
  const mergedRef = (node: HTMLElement | null) => {
    (triggerRef as React.MutableRefObject<HTMLElement | null>).current = node;
    const childRef = (child as any).ref;
    if (typeof childRef === 'function') childRef(node);
    else if (childRef && typeof childRef === 'object') (childRef as React.MutableRefObject<HTMLElement | null>).current = node;
  };

  return React.cloneElement(child, {
    ref: mergedRef,
    className: cx(child.props.className, className),
    'aria-describedby': open ? cx(child.props['aria-describedby'], contentId) : child.props['aria-describedby'],
    onMouseEnter: composeEventHandlers(child.props.onMouseEnter, show),
    onMouseLeave: composeEventHandlers(child.props.onMouseLeave, hide),
    onFocus: composeEventHandlers(child.props.onFocus, show),
    onBlur: composeEventHandlers(child.props.onBlur, hide)
  });
}

interface TooltipContentProps {
  children: React.ReactNode;
  className?: string;
  showArrow?: boolean;
  offset?: number;
}

function TooltipContent({ children, className, showArrow = false, offset = 6 }: TooltipContentProps) {
  const { open, triggerRef, contentId, placement, show, hide } = useTooltipContext('Tooltip.Content');
  const [style, setStyle] = React.useState<React.CSSProperties>({});

  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === 'undefined') return;
    const rect = trigger.getBoundingClientRect();
    const gap = offset + (showArrow ? 4 : 0);
    let top = 0;
    let left = 0;
    let transform = '';

    switch (placement) {
      case 'bottom':
        top = rect.bottom + gap;
        left = rect.left + rect.width / 2;
        transform = 'translate(-50%, 0)';
        break;
      case 'left':
        top = rect.top + rect.height / 2;
        left = rect.left - gap;
        transform = 'translate(-100%, -50%)';
        break;
      case 'right':
        top = rect.top + rect.height / 2;
        left = rect.right + gap;
        transform = 'translate(0, -50%)';
        break;
      case 'top':
      default:
        top = rect.top - gap;
        left = rect.left + rect.width / 2;
        transform = 'translate(-50%, -100%)';
        break;
    }

    setStyle({ position: 'fixed', top, left, transform, zIndex: 60 });
  }, [offset, placement, showArrow, triggerRef]);

  React.useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition, children]);

  if (!open || typeof document === 'undefined') return null;

  const arrowBase =
    'absolute h-2 w-2 rotate-45 bg-slate-900';
  const arrowPos =
    placement === 'bottom'
      ? 'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2'
      : placement === 'left'
      ? 'right-0 top-1/2 translate-x-1/2 -translate-y-1/2'
      : placement === 'right'
      ? 'left-0 top-1/2 -translate-x-1/2 -translate-y-1/2'
      : 'left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2';

  return createPortal(
    <div
      id={contentId}
      role="tooltip"
      style={style}
      className={cx(
        'pointer-events-none max-w-xs rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium leading-snug text-white shadow-lg ring-1 ring-black/5 animate-in fade-in-0 zoom-in-95',
        className
      )}
      onMouseEnter={show}
      onMouseLeave={hide}
    >
      {children}
      {showArrow && <span aria-hidden="true" className={cx(arrowBase, arrowPos)} />}
    </div>,
    document.body
  );
}

function TooltipArrow({ className }: { className?: string }) {
  // Decorative arrow can be rendered via showArrow on Content; exported for API compatibility.
  return <span aria-hidden="true" className={className} />;
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipArrow };