import React from 'react';
import { KPI_CARD_BASE } from '@/src/components/admin/dashboard/kpi/styles';
import type { KpiCardId } from '@/src/components/admin/dashboard/kpi/types';

interface KpiCardShellProps {
  id: KpiCardId;
  dragging: boolean;
  over: boolean;
  interactive?: boolean;
  highlighted?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

/**
 * Shared wrapper for every draggable KPI card: data attribute for hit-testing,
 * drag/drop visual state, and the optional click-to-filter affordance.
 */
export const KpiCardShell: React.FC<KpiCardShellProps> = ({
  id,
  dragging,
  over,
  interactive = false,
  highlighted = false,
  onClick,
  children
}) => {
  const className = [
    KPI_CARD_BASE,
    interactive ? 'cursor-pointer active:scale-[var(--scale-press-xs)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary' : '',
    dragging ? 'opacity-60 scale-[var(--scale-press-xs)]' : '',
    over && dragging ? 'ring-2 ring-brand-primary/40' : '',
    highlighted ? 'bg-rose-50/40 ring-brand-primary/30' : interactive ? 'hover:ring-slate-300/80 focus-visible:ring-slate-300/80' : '',
    dragging ? 'z-20' : '',
    over ? 'ring-brand-primary/40' : ''
  ]
    .filter(Boolean)
    .join(' ');

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive || !onClick) return;
    if (event.key === 'Enter' || event.key === ' ') {
      if (event.key === ' ') event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      data-kpi-card-id={id}
      onClick={onClick}
      onKeyDown={interactive ? handleKeyDown : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={interactive ? highlighted : undefined}
      className={className}
    >
      {children}
    </div>
  );
};
