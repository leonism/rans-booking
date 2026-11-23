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
    interactive ? 'cursor-pointer active:scale-[0.99]' : '',
    dragging ? 'opacity-60 scale-[0.99]' : '',
    over && dragging ? 'ring-2 ring-brand-primary/40' : '',
    highlighted ? 'bg-rose-50/40 ring-brand-primary/30' : interactive ? 'hover:ring-slate-300/80' : '',
    dragging ? 'z-20' : '',
    over ? 'ring-brand-primary/40' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div data-kpi-card-id={id} onClick={onClick} className={className}>
      {children}
    </div>
  );
};
