import React, { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';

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
  onSelectionChange
}) => {
  const [internalKey, setInternalKey] = useState<string | undefined>(defaultSelectedKey);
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
    tabVersion
  }), [currentKey, handleSelect, variant, orientation, align, registerTab, tabVersion]);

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

const ListContainer: React.FC<TabsListContainerProps> = ({ children, className = '' }) => (
  <div className={`tabs__list-container ${className}`}>{children}</div>
);

const List: React.FC<TabsListProps> = ({ children, className = '', indicatorClassName = '', showIndicator = true, style, ...props }) => {
  const { orientation, selectedKey, listRef, tabVersion } = useTabsContext('Tabs.List');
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
      if (!selectedKey) {
        setIndicator(prev => ({ ...prev, ready: false }));
        return;
      }
      const tabEl = listEl.querySelector<HTMLElement>(`[role="tab"][id="tab-${CSS.escape(selectedKey)}"]`);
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
  }, [selectedKey, tabVersion, showIndicator, orientation, children]);

  return (
    <div
      ref={setRefs}
      role="tablist"
      aria-orientation={orientation}
      className={`tabs__list relative ${className}`}
      style={style}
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
  const { selectedKey, onSelectionChange, registerTab } = useTabsContext('Tabs.Tab');
  const isSelected = selectedKey === id;

  const refCallback = useCallback((el: HTMLButtonElement | null) => {
    registerTab(id, el);
  }, [id, registerTab]);

  return (
    <button
      ref={refCallback}
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={isSelected}
      aria-controls={`panel-${id}`}
      data-selected={isSelected ? 'true' : 'false'}
      disabled={isDisabled}
      className={`tabs__tab relative z-[var(--z-above)] ${isSelected ? 'is-selected' : ''} ${className}`}
      onClick={(e) => {
        if (!isDisabled) onSelectionChange?.(id);
        onClick?.(e);
      }}
      {...props}
    >
      {children}
    </button>
  );
};

const Panel: React.FC<TabsPanelProps> = ({ id, children, className = '', ...props }) => {
  const { selectedKey } = useTabsContext('Tabs.Panel');
  const isSelected = selectedKey === id;
  if (!isSelected) return null;
  return (
    <div
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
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
