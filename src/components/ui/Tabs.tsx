import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type TabsVariant = 'primary' | 'secondary';
type Orientation = 'horizontal' | 'vertical';
type Align = 'start' | 'center' | 'end';

interface TabsContextValue {
  selectedKey?: string;
  onSelectionChange?: (key: string) => void;
  variant: TabsVariant;
  orientation: Orientation;
  align: Align;
  registerTab: (id: string, el: HTMLElement | null) => void;
  listRef: React.RefObject<HTMLDivElement | null>;
  tabVersion: number;
  followHover: boolean;
  hoveredKey?: string;
  setHoveredKey: (key: string | undefined) => void;
  idPrefix: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`${component} must be used within <Tabs>`);
  return ctx;
}

interface TabsProps {
  children: React.ReactNode;
  className?: string;
  variant?: TabsVariant;
  orientation?: Orientation;
  align?: Align;
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelectionChange?: (key: string) => void;
  /** Move the indicator to the hovered tab, then back to the selected one on leave. */
  followHover?: boolean;
  /** Prefix for generated DOM ids when two tab sets share selection keys. */
  idPrefix?: string;
}

interface TabsListContainerProps {
  children: React.ReactNode;
  className?: string;
}

interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  'aria-label'?: string;
  indicatorClassName?: string;
  showIndicator?: boolean;
}

interface TabsTabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  id: string;
  children: React.ReactNode;
  className?: string;
  isDisabled?: boolean;
}

interface TabsPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  id: string;
  children: React.ReactNode;
  className?: string;
}

interface TabsIndicatorProps {
  className?: string;
  style?: React.CSSProperties;
}

interface TabsSeparatorProps {
  className?: string;
}

const TabsRoot: React.FC<TabsProps> = ({
  children,
  className = '',
  variant = 'primary',
  orientation = 'horizontal',
  align = 'center',
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  followHover = false,
  idPrefix = ''
}) => {
  const [internalKey, setInternalKey] = useState<string | undefined>(defaultSelectedKey);
  const [hoveredKey, setHoveredKey] = useState<string | undefined>(undefined);
  const [tabVersion, setTabVersion] = useState(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabsMapRef = useRef<Map<string, HTMLElement>>(new Map());
  const isControlled = selectedKey !== undefined;
  const currentKey = isControlled ? selectedKey : internalKey;

  const handleSelect = useCallback((key: string) => {
    if (!isControlled) setInternalKey(key);
    onSelectionChange?.(key);
  }, [isControlled, onSelectionChange]);

  const registerTab = useCallback((id: string, el: HTMLElement | null) => {
    const map = tabsMapRef.current;
    const prev = map.get(id);
    if (el) {
      if (prev !== el) {
        map.set(id, el);
        setTabVersion(v => v + 1);
      }
    } else if (prev) {
      map.delete(id);
      setTabVersion(v => v + 1);
    }
  }, []);

  const ctx = useMemo(() => ({
    selectedKey: currentKey,
    onSelectionChange: handleSelect,
    variant,
    orientation,
    align,
    registerTab,
    listRef,
    tabVersion,
    followHover,
    hoveredKey,
    setHoveredKey,
    idPrefix
  }), [currentKey, handleSelect, variant, orientation, align, registerTab, tabVersion, followHover, hoveredKey, idPrefix]);

  return (
    <TabsContext.Provider value={ctx}>
      <div
        className={`tabs ${variant === 'secondary' ? 'tabs--secondary' : ''} ${orientation === 'vertical' ? 'tabs--vertical' : ''} ${className}`}
        data-orientation={orientation}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
};

const ListContainer: React.FC<TabsListContainerProps> = ({ children, className = '' }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  const updateOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const hasOverflow = maxScrollLeft > 1;
    setOverflow({
      left: hasOverflow && el.scrollLeft > 1,
      right: hasOverflow && el.scrollLeft < maxScrollLeft - 1
    });
  }, []);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateOverflow();
    const ro = new ResizeObserver(updateOverflow);
    ro.observe(el);
    if (el.firstElementChild instanceof HTMLElement) ro.observe(el.firstElementChild);
    Array.from(el.querySelectorAll<HTMLElement>('[role="tab"]')).forEach(tab => ro.observe(tab));
    el.addEventListener('scroll', updateOverflow, { passive: true });
    window.addEventListener('resize', updateOverflow);
    return () => {
      ro.disconnect();
      el.removeEventListener('scroll', updateOverflow);
      window.removeEventListener('resize', updateOverflow);
    };
  }, [updateOverflow, children]);

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const amount = Math.max(160, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({ left: dir * amount, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const scrollButtonBase =
    'absolute top-1/2 z-[var(--z-above-2)] flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-600 shadow-sm backdrop-blur-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:pointer-events-none disabled:opacity-0';

  return (
    <div className="tabs__list-container relative">
      {overflow.left && (
        <button
          type="button"
          aria-label="Geser tab ke kiri"
          className={`${scrollButtonBase} left-0`}
          onClick={() => scrollByAmount(-1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      <div
        ref={scrollRef}
        className={`tabs__list-scroll ${overflow.left ? 'pl-8' : ''} ${overflow.right ? 'pr-8' : ''} ${className}`}
      >
        {children}
      </div>
      {overflow.right && (
        <button
          type="button"
          aria-label="Geser tab ke kanan"
          className={`${scrollButtonBase} right-0`}
          onClick={() => scrollByAmount(1)}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

const List: React.FC<TabsListProps> = ({ children, className = '', indicatorClassName = '', showIndicator = true, style, ...props }) => {
  const { orientation, selectedKey, listRef, tabVersion, followHover, hoveredKey, setHoveredKey, idPrefix } = useTabsContext('Tabs.List');
  const activeKey = followHover && hoveredKey ? hoveredKey : selectedKey;
  const localRef = useRef<HTMLDivElement | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; top: number; width: number; height: number; ready: boolean }>({
    left: 0, top: 0, width: 0, height: 0, ready: false
  });

  const setRefs = (el: HTMLDivElement | null) => {
    localRef.current = el;
    (listRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  };

  useLayoutEffect(() => {
    const listEl = localRef.current;
    if (!listEl || !showIndicator || orientation !== 'horizontal') return;

    const update = () => {
      if (!activeKey) {
        setIndicator(prev => ({ ...prev, ready: false }));
        return;
      }
      const tabEl = listEl.querySelector<HTMLElement>(`[role="tab"][id="${CSS.escape(`tab-${idPrefix}${activeKey}`)}"]`);
      if (!tabEl) {
        setIndicator(prev => ({ ...prev, ready: false }));
        return;
      }
      setIndicator({
        left: tabEl.offsetLeft,
        top: tabEl.offsetTop,
        width: tabEl.offsetWidth,
        height: tabEl.offsetHeight,
        ready: true
      });
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(listEl);
    const tabEls = Array.from(listEl.querySelectorAll<HTMLElement>('[role="tab"]'));
    tabEls.forEach(el => ro.observe(el));
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [activeKey, tabVersion, showIndicator, orientation, children, idPrefix]);

  useLayoutEffect(() => {
    const listEl = localRef.current;
    if (!listEl || orientation !== 'horizontal' || !selectedKey) return;

    const tabEl = listEl.querySelector<HTMLElement>(`[role="tab"][id="${CSS.escape(`tab-${idPrefix}${selectedKey}`)}"]`);
    if (!tabEl) return;

    const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';

    const scrollContainer = listEl.closest<HTMLElement>('.tabs__list-scroll') || listEl.parentElement;
    if (!scrollContainer) return;
    const canScrollX = scrollContainer.scrollWidth > scrollContainer.clientWidth;
    if (!canScrollX) return;

    const containerRect = scrollContainer.getBoundingClientRect();
    const tabRect = tabEl.getBoundingClientRect();
    const padding = 40;
    const isFullyVisible = tabRect.left >= containerRect.left + padding && tabRect.right <= containerRect.right - padding;

    if (isFullyVisible) return;

    const targetLeft =
      tabRect.left < containerRect.left + padding
        ? scrollContainer.scrollLeft + (tabRect.left - containerRect.left) - padding
        : scrollContainer.scrollLeft + (tabRect.right - containerRect.right) + padding;

    scrollContainer.scrollTo({ left: Math.max(0, targetLeft), behavior });
  }, [selectedKey, tabVersion, orientation, children, idPrefix]);

  return (
    <div
      ref={setRefs}
      role="tablist"
      aria-orientation={orientation}
      className={`tabs__list relative ${className}`}
      style={style}
      onPointerLeave={followHover ? () => setHoveredKey(undefined) : undefined}
      {...props}
    >
      {showIndicator && orientation === 'horizontal' && (
        <span
          className={`tabs__indicator absolute pointer-events-none ${indicatorClassName}`}
          aria-hidden="true"
          style={{
            left: indicator.left,
            top: indicator.top,
            width: indicator.width,
            height: indicator.height,
            opacity: indicator.ready ? 'var(--motion-opacity-1)' : 'var(--motion-opacity-0)',
            transition: 'left var(--duration-220) var(--ease-expo), top var(--duration-220) var(--ease-expo), width var(--duration-220) var(--ease-expo), height var(--duration-220) var(--ease-expo), opacity var(--duration-120) ease-out'
          }}
        />
      )}
      {children}
    </div>
  );
};

const Tab: React.FC<TabsTabProps> = ({ id, children, className = '', isDisabled, onClick, ...props }) => {
  const { selectedKey, onSelectionChange, registerTab, followHover, setHoveredKey, idPrefix } = useTabsContext('Tabs.Tab');
  const isSelected = selectedKey === id;

  const refCallback = useCallback((el: HTMLButtonElement | null) => {
    registerTab(id, el);
  }, [id, registerTab]);

  return (
    <button
      ref={refCallback}
      type="button"
      role="tab"
      id={`tab-${idPrefix}${id}`}
      aria-selected={isSelected}
      aria-controls={`panel-${idPrefix}${id}`}
      data-selected={isSelected ? 'true' : 'false'}
      disabled={isDisabled}
      className={`tabs__tab relative z-[var(--z-above)] ${isSelected ? 'is-selected' : ''} ${className}`}
      onClick={(e) => {
        if (!isDisabled) onSelectionChange?.(id);
        onClick?.(e);
      }}
      onPointerEnter={followHover && !isDisabled ? () => setHoveredKey(id) : undefined}
      {...props}
    >
      {children}
    </button>
  );
};

const Panel: React.FC<TabsPanelProps> = ({ id, children, className = '', ...props }) => {
  const { selectedKey, idPrefix } = useTabsContext('Tabs.Panel');
  const isSelected = selectedKey === id;
  if (!isSelected) return null;
  return (
    <div
      role="tabpanel"
      id={`panel-${idPrefix}${id}`}
      aria-labelledby={`tab-${idPrefix}${id}`}
      className={`tabs__panel ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

const Indicator: React.FC<TabsIndicatorProps> = ({ className = '', style }) => (
  <span className={`tabs__indicator ${className}`} aria-hidden="true" style={style} />
);

const Separator: React.FC<TabsSeparatorProps> = ({ className = '' }) => (
  <span className={`tabs__separator ${className}`} aria-hidden="true" />
);

export const Tabs = Object.assign(TabsRoot, {
  ListContainer,
  List,
  Tab,
  Panel,
  Indicator,
  Separator
});
