import React, { useCallback, useEffect, useRef, useState } from 'react';

interface ScrollShadowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show shadows only at/above this viewport behavior is handled by caller; component always reacts to overflow. */
  shadowColor?: string;
  shadowSize?: number;
}

export function ScrollShadow({
  children,
  className = '',
  shadowColor = 'white',
  shadowSize = 40,
  ...props
}: ScrollShadowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [showBottom, setShowBottom] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const canScroll = scrollHeight > clientHeight + 1;
    setShowTop(canScroll && scrollTop > 1);
    setShowBottom(canScroll && scrollTop + clientHeight < scrollHeight - 1);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [update, children]);

  const topStyle: React.CSSProperties = {
    height: shadowSize,
    background: `linear-gradient(to bottom, ${shadowColor}, transparent)`,
    opacity: showTop ? 1 : 0,
  };
  const bottomStyle: React.CSSProperties = {
    height: shadowSize,
    background: `linear-gradient(to top, ${shadowColor}, transparent)`,
    opacity: showBottom ? 1 : 0,
  };

  return (
    <div className={`relative flex min-h-0 flex-col overflow-hidden ${className}`.trim()} {...props}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 transition-opacity duration-200"
        style={topStyle}
      />
      <div ref={ref} className="min-h-0 flex-1 overflow-y-auto">
        {children}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 transition-opacity duration-200"
        style={bottomStyle}
      />
    </div>
  );
}
