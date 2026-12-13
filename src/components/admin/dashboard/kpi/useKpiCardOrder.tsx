import React, { useEffect, useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { DEFAULT_CARD_ORDER, type KpiCardId } from '@/src/components/admin/dashboard/kpi/types';
import { useI18n } from '@/src/i18n/LanguageContext';

const KPI_ORDER_STORAGE_KEY = 'rans_admin_kpi_order_v1';

function isValidCardOrder(value: unknown): value is KpiCardId[] {
  if (!Array.isArray(value) || value.length !== DEFAULT_CARD_ORDER.length) return false;
  return DEFAULT_CARD_ORDER.every((id) => value.includes(id));
}

function loadCardOrder(): KpiCardId[] {
  if (typeof window === 'undefined') return [...DEFAULT_CARD_ORDER];
  try {
    const raw = localStorage.getItem(KPI_ORDER_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return isValidCardOrder(parsed) ? parsed : [...DEFAULT_CARD_ORDER];
  } catch {
    return [...DEFAULT_CARD_ORDER];
  }
}

/**
 * Drag-to-reorder behaviour for KPI cards, persisted in localStorage.
 */
export function useKpiCardOrder(onShowPending: () => void) {
  const { t } = useI18n();
  const [order, setOrder] = useState<KpiCardId[]>(loadCardOrder);
  const [draggingId, setDraggingId] = useState<KpiCardId | null>(null);
  const [overId, setOverId] = useState<KpiCardId | null>(null);
  const orderRef = useRef(order);
  const draggingRef = useRef<KpiCardId | null>(null);
  const overRef = useRef<KpiCardId | null>(null);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  useEffect(() => {
    try {
      localStorage.setItem(KPI_ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // ignore
    }
  }, [order]);

  useEffect(() => {
    if (!draggingId) return;

    const previousUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const getCardIdAt = (x: number, y: number): KpiCardId | null => {
      const target = document.elementFromPoint(x, y) as HTMLElement | null;
      const card = target?.closest<HTMLElement>('[data-kpi-card-id]');
      const id = card?.dataset.kpiCardId as KpiCardId | undefined;
      return id && DEFAULT_CARD_ORDER.includes(id) ? id : null;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const nextId = getCardIdAt(event.clientX, event.clientY);
      const normalized = nextId && nextId !== draggingRef.current ? nextId : null;
      if (overRef.current === normalized) return;
      overRef.current = normalized;
      setOverId(normalized);
    };

    const finishDrag = (event: PointerEvent) => {
      const from = draggingRef.current;
      const to = getCardIdAt(event.clientX, event.clientY) ?? overRef.current;

      draggingRef.current = null;
      overRef.current = null;
      setDraggingId(null);
      setOverId(null);
      document.body.style.userSelect = previousUserSelect;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);

      if (!from || !to || from === to) return;
      const current = orderRef.current;
      const fromIndex = current.indexOf(from);
      const toIndex = current.indexOf(to);
      if (fromIndex < 0 || toIndex < 0) return;
      const next = [...current];
      next.splice(fromIndex, 1);
      next.splice(toIndex, 0, from);
      setOrder(next);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishDrag, { once: true });
    window.addEventListener('pointercancel', finishDrag, { once: true });
    return () => {
      document.body.style.userSelect = previousUserSelect;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [draggingId]);

  const startDrag = (id: KpiCardId) => (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = true;
    draggingRef.current = id;
    overRef.current = null;
    setDraggingId(id);
    setOverId(null);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // ignore
    }
  };

  const handlePendingCardClick = () => {
    if (suppressClickRef.current) return;
    onShowPending();
  };

  const dragHandle = (id: KpiCardId) => (
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          aria-label={String(t('admin.a11y.dragReorder'))}
          onPointerDown={startDrag(id)}
          onClick={(e) => e.stopPropagation()}
          className="absolute right-1.5 top-1.5 z-[var(--z-above)] inline-flex h-7 w-7 cursor-grab touch-none items-center justify-center rounded-lg text-slate-300 opacity-100 transition-[color,background-color,opacity] duration-150 hover:bg-slate-100 hover:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:cursor-grabbing sm:right-2 sm:top-2 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow>{String(t('admin.a11y.dragReorder'))}</TooltipContent>
    </Tooltip>
  );

  return { order, draggingId, overId, dragHandle, handlePendingCardClick };
}
