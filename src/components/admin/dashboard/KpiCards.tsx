import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowRight, CalendarRange, GripVertical, PieChart as PieChartIcon, Target } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import type { SystemConfig } from '../../../types/booking';
import type { AdminTabId } from '../types';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '../../ui/chart';
import { Skeleton } from '../../ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip';

const KPI_ORDER_STORAGE_KEY = 'rans_admin_kpi_order_v1';
const DEFAULT_CARD_ORDER = ['trend', 'purpose', 'upcoming', 'status'] as const;

type KpiCardId = (typeof DEFAULT_CARD_ORDER)[number];

function isValidCardOrder(value: unknown): value is KpiCardId[] {
  if (!Array.isArray(value) || value.length !== DEFAULT_CARD_ORDER.length) return false;
  return DEFAULT_CARD_ORDER.every(id => value.includes(id));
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

export interface RegistrationTrendPoint {
  day: string;
  label: string;
  registrations: number;
}

export interface UpcomingLoadPoint {
  day: string;
  label: string;
  approved: number;
  pending: number;
}

export interface StatusBreakdown {
  pending: number;
  approved: number;
  completed: number;
  declined: number;
  cancelled: number;
}

export interface PurposeBreakdownPoint {
  purpose: string;
  label: string;
  count: number;
}

interface KpiCardsProps {
  config: SystemConfig;
  pendingCount: number;
  statusBreakdown: StatusBreakdown;
  purposeBreakdown: PurposeBreakdownPoint[];
  activeTab: AdminTabId;
  statusFilter: string;
  registrationTrend: RegistrationTrendPoint[];
  upcomingLoad: UpcomingLoadPoint[];
  onShowPending: () => void;
  isLoading?: boolean;
}

export const KpiCards: React.FC<KpiCardsProps> = ({
  config,
  pendingCount,
  statusBreakdown,
  purposeBreakdown,
  activeTab,
  statusFilter,
  registrationTrend,
  upcomingLoad,
  onShowPending,
  isLoading = false
}) => {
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

  const cardBase =
    'group relative rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 transition-[box-shadow,background-color,ring-color,transform,opacity] duration-150 hover:shadow-[0_8px_24px_-16px_rgba(15,23,42,0.18)] sm:p-4';
  const interactiveCard = 'cursor-pointer active:scale-[0.99]';
  const labelClass = 'text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 leading-snug';
  const metaClass = 'mt-1.5 text-xs leading-snug text-slate-500';

  const dragHandle = (id: KpiCardId) => (
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          aria-label="Geser untuk mengatur urutan kartu"
          onPointerDown={startDrag(id)}
          onClick={e => e.stopPropagation()}
          className="absolute right-1.5 top-1.5 z-[1] inline-flex h-7 w-7 cursor-grab touch-none items-center justify-center rounded-lg text-slate-300 opacity-100 transition-[color,background-color,opacity] duration-150 hover:bg-slate-100 hover:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:cursor-grabbing sm:right-2 sm:top-2 sm:opacity-0 sm:group-hover:opacity-100"
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow>Geser untuk mengatur urutan kartu</TooltipContent>
    </Tooltip>
  );

  const dragStateClass = (id: KpiCardId) => {
    if (draggingId === id) return 'opacity-60 scale-[0.99]';
    if (overId === id && draggingId) return 'ring-2 ring-brand-primary/40';
    return '';
  };

  const trendTotal = useMemo(
    () => registrationTrend.reduce((sum, point) => sum + point.registrations, 0),
    [registrationTrend]
  );

  const upcomingTotal = useMemo(
    () => upcomingLoad.reduce((sum, point) => sum + point.approved + point.pending, 0),
    [upcomingLoad]
  );

  const statusTotal = useMemo(
    () =>
      statusBreakdown.pending +
      statusBreakdown.approved +
      statusBreakdown.completed +
      statusBreakdown.declined +
      statusBreakdown.cancelled,
    [statusBreakdown]
  );

  const purposeTotal = useMemo(
    () => purposeBreakdown.reduce((sum, point) => sum + point.count, 0),
    [purposeBreakdown]
  );

  const statusData = useMemo(
    () =>
      [
        { key: 'pending', label: 'Menunggu', value: statusBreakdown.pending, color: 'var(--color-chart-primary)' },
        { key: 'approved', label: 'Disetujui', value: statusBreakdown.approved, color: 'var(--color-chart-approved)' },
        { key: 'completed', label: 'Selesai', value: statusBreakdown.completed, color: 'var(--color-chart-completed)' },
        { key: 'declined', label: 'Ditolak', value: statusBreakdown.declined, color: 'var(--color-chart-declined)' },
        { key: 'cancelled', label: 'Batal', value: statusBreakdown.cancelled, color: 'var(--color-chart-cancelled)' }
      ].filter(item => item.value > 0),
    [statusBreakdown]
  );

  const trendChartConfig = {
    registrations: {
      label: 'Registrasi diterima',
      color: 'var(--color-chart-primary)'
    }
  } satisfies ChartConfig;

  const upcomingChartConfig = {
    approved: {
      label: 'Disetujui',
      color: 'var(--color-chart-approved)'
    },
    pending: {
      label: 'Menunggu',
      color: 'var(--color-chart-primary)'
    }
  } satisfies ChartConfig;

  const statusChartConfig = {
    pending: { label: 'Menunggu', color: 'var(--color-chart-primary)' },
    approved: { label: 'Disetujui', color: 'var(--color-chart-approved)' },
    completed: { label: 'Selesai', color: 'var(--color-chart-completed)' },
    declined: { label: 'Ditolak', color: 'var(--color-chart-declined)' },
    cancelled: { label: 'Batal', color: 'var(--color-chart-cancelled)' }
  } satisfies ChartConfig;

  const purposeChartConfig = {
    count: { label: 'Reservasi', color: 'var(--color-chart-accent)' }
  } satisfies ChartConfig;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4" aria-busy="true" aria-label="Memuat ringkasan">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-white p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/70 sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3 w-24 max-w-full" />
                <div className="flex items-baseline gap-2">
                  <Skeleton className="h-8 w-14 sm:h-9" />
                  <Skeleton className="h-3 w-16" />
                </div>
              </div>
              <Skeleton className="h-7 w-7 shrink-0 rounded-xl sm:h-8 sm:w-8" />
            </div>
            <Skeleton className="mt-3 h-[60px] w-full rounded-xl min-[420px]:h-[72px] sm:h-[80px]" />
            <Skeleton className="mt-2 h-3 w-3/4" />
          </div>
        ))}
      </div>
    );
  }

  const renderCard = (id: KpiCardId) => {
    const isDragging = draggingId === id;
    const isOver = overId === id && draggingId && draggingId !== id;

    switch (id) {
      case 'status':
        return (
          <div
            key={id}
            data-kpi-card-id={id}
            onClick={handlePendingCardClick}
            className={`${cardBase} ${interactiveCard} ${dragStateClass(id)} ${
              statusFilter === 'pending' && activeTab === 'bookings'
                ? 'bg-rose-50/40 ring-brand-primary/30'
                : 'hover:ring-slate-300/80'
            } ${isDragging ? 'z-20' : ''} ${isOver ? 'ring-brand-primary/40' : ''}`}
          >
            {dragHandle(id)}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className={labelClass}>Status Reservasi</h3>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold leading-none tracking-tight text-brand-primary tabular-nums min-[420px]:text-[1.75rem] sm:text-[2rem]">
                    {pendingCount}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 sm:text-xs">menunggu</span>
                </div>
              </div>
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-brand-primary ring-1 ring-rose-100 sm:h-8 sm:w-8">
                <PieChartIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
            </div>
            <ChartContainer
              config={statusChartConfig}
              className="mt-2 aspect-auto h-[60px] w-full min-[420px]:h-[72px] sm:h-[80px]"
            >
              <PieChart margin={{ left: 0, right: 0, top: 0, bottom: 0 }}>
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                <Pie
                  data={
                    statusData.length
                      ? statusData
                      : [{ key: 'empty', label: 'Belum ada data', value: 1, color: 'var(--color-chart-muted)' }]
                  }
                  dataKey="value"
                  nameKey="label"
                  innerRadius="55%"
                  outerRadius="95%"
                  paddingAngle={statusData.length > 1 ? 2 : 0}
                  strokeWidth={0}
                >
                  {(statusData.length
                    ? statusData
                    : [{ key: 'empty', color: 'var(--color-chart-muted)' }]
                  ).map(entry => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <p className={`${metaClass} flex items-center justify-between gap-2`}>
              <span>{statusTotal} total reservasi</span>
              <span className="hidden items-center gap-0.5 text-[11px] font-semibold text-brand-dark/90 opacity-0 transition-opacity sm:inline-flex sm:group-hover:opacity-100">
                Filter <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </p>
          </div>
        );
      case 'upcoming':
        return (
          <div
            key={id}
            data-kpi-card-id={id}
            className={`${cardBase} ${dragStateClass(id)} ${isDragging ? 'z-20' : ''} ${isOver ? 'ring-brand-primary/40' : ''}`}
          >
            {dragHandle(id)}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className={labelClass}>Kunjungan Mendatang</h3>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold leading-none tracking-tight text-slate-900 tabular-nums min-[420px]:text-[1.75rem] sm:text-[2rem]">
                    {upcomingTotal}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 sm:text-xs">tamu · 7 hari</span>
                </div>
              </div>
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 sm:h-8 sm:w-8">
                <CalendarRange className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
            </div>
            <ChartContainer
              config={upcomingChartConfig}
              className="mt-2 aspect-auto h-[60px] w-full min-[420px]:h-[72px] sm:h-[80px]"
            >
              <BarChart
                accessibilityLayer
                data={upcomingLoad}
                margin={{ left: -2, right: 0, top: 4, bottom: 0 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={4}
                  minTickGap={12}
                  interval="preserveStartEnd"
                  tick={{ fontSize: 9 }}
                />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Bar dataKey="approved" stackId="load" fill="var(--color-approved)" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" stackId="load" fill="var(--color-pending)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ChartContainer>
            <p className={metaClass}>Disetujui + menunggu ({config.maxVisitorsPerDay}/hari)</p>
          </div>
        );
      case 'purpose': {
        const purposeMax = Math.max(1, ...purposeBreakdown.map(p => p.count));
        return (
          <div
            key={id}
            data-kpi-card-id={id}
            className={`${cardBase} ${dragStateClass(id)} ${isDragging ? 'z-20' : ''} ${isOver ? 'ring-brand-primary/40' : ''}`}
          >
            {dragHandle(id)}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className={labelClass}>Tujuan Kunjungan</h3>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold leading-none tracking-tight text-slate-900 tabular-nums min-[420px]:text-[1.75rem] sm:text-[2rem]">
                    {purposeTotal}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 sm:text-xs">30 hari</span>
                </div>
              </div>
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100 sm:h-8 sm:w-8">
                <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
            </div>
            <div
              className="mt-2 space-y-1 sm:space-y-1.5"
              role="list"
              aria-label="Rincian tujuan kunjungan 30 hari terakhir"
            >
              {purposeBreakdown.map(item => (
                <div key={item.purpose} role="listitem" className="flex items-center gap-2">
                  <span className="w-[4.5rem] shrink-0 truncate text-[10px] font-medium leading-none text-slate-600 sm:w-[5rem] sm:text-[11px]" title={item.label}>
                    {item.label}
                  </span>
                  <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-100 sm:h-2" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-[var(--color-chart-accent)]"
                      style={{ width: `${Math.max(item.count > 0 ? 8 : 0, (item.count / purposeMax) * 100)}%` }}
                    />
                  </div>
                  <span className="w-5 shrink-0 text-right text-[10px] font-semibold tabular-nums text-slate-700 sm:text-[11px]">
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
            <p className={metaClass}>30 Hari terakhir</p>
          </div>
        );
      }
      case 'trend':
        return (
          <div
            key={id}
            data-kpi-card-id={id}
            className={`${cardBase} ${dragStateClass(id)} ${isDragging ? 'z-20' : ''} ${isOver ? 'ring-brand-primary/40' : ''}`}
          >
            {dragHandle(id)}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className={labelClass}>Tren Registrasi</h3>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-2xl font-semibold leading-none tracking-tight text-slate-900 tabular-nums min-[420px]:text-[1.75rem] sm:text-[2rem]">
                    {trendTotal}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 sm:text-xs">7 hari</span>
                </div>
              </div>
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-brand-primary ring-1 ring-rose-100 sm:h-8 sm:w-8">
                <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
            </div>
            <ChartContainer
              config={trendChartConfig}
              className="mt-2 aspect-auto h-[60px] w-full min-[420px]:h-[72px] sm:h-[80px]"
            >
              <AreaChart
                accessibilityLayer
                data={registrationTrend}
                margin={{ left: -2, right: 2, top: 4, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fillRegistrations" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-registrations)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-registrations)" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={4}
                  minTickGap={12}
                  interval="preserveStartEnd"
                  tick={{ fontSize: 9 }}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      indicator="line"
                      formatter={(value) => (
                        <div className="flex w-full items-center justify-between gap-3">
                          <span className="text-slate-500">Registrasi diterima</span>
                          <span className="font-mono font-medium tabular-nums text-slate-900">{value}</span>
                        </div>
                      )}
                    />
                  }
                />
                <Area
                  dataKey="registrations"
                  type="monotone"
                  fill="url(#fillRegistrations)"
                  stroke="var(--color-registrations)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 3, strokeWidth: 0, fill: 'var(--color-registrations)' }}
                />
              </AreaChart>
            </ChartContainer>
            <p className={metaClass}>Registrasi harian</p>
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-3 lg:grid-cols-4 lg:gap-4">
      {order.map(renderCard)}
    </div>
  );
};
