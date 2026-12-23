import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ActivityLogEntry, ActivityLogQuery, ActivityLogResult } from '@/src/types/booking';
import { downloadLogsCsv, EMPTY_FILTERS, EXPORT_LIMIT, PAGE_SIZE, type Filters } from '@/src/components/admin/logs/activityLogUtils';
import { useI18n } from '@/src/i18n/LanguageContext';

interface UseActivityLogsArgs {
  onFetchLogs: (query: ActivityLogQuery) => Promise<ActivityLogResult>;
}

export function useActivityLogs({ onFetchLogs }: UseActivityLogsArgs) {
  const { t, language } = useI18n();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(EMPTY_FILTERS);
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');
  const [unsupported, setUnsupported] = useState(false);
  const [notice, setNotice] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [detailLog, setDetailLog] = useState<ActivityLogEntry | null>(null);

  const query = useMemo<ActivityLogQuery>(
    () => ({
      limit: PAGE_SIZE,
      offset,
      action: appliedFilters.action,
      actor: appliedFilters.actor,
      search: appliedFilters.search,
      from: appliedFilters.from,
      to: appliedFilters.to,
      outcome: appliedFilters.outcome,
      targetType: appliedFilters.targetType
    }),
    [offset, appliedFilters]
  );

  const load = useCallback(async () => {
    setIsLoading(true);
    setError('');
    setNotice('');
    try {
      const result = await onFetchLogs(query);
      setLogs(result.logs);
      setTotal(result.total);
      setUnsupported(result.unsupported === true);
    } catch (err) {
      setLogs([]);
      setTotal(0);
      setError(err instanceof Error ? err.message : String(t('admin.logs.loadError')));
    } finally {
      setIsLoading(false);
    }
  }, [onFetchLogs, query, t]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!detailLog) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailLog(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [detailLog]);

  const applyFilters = (event: React.FormEvent) => {
    event.preventDefault();
    setOffset(0);
    setAppliedFilters({ ...filters });
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setOffset(0);
  };

  const exportLogs = async () => {
    setIsExporting(true);
    setNotice('');
    try {
      const result = await onFetchLogs({ ...query, limit: EXPORT_LIMIT, offset: 0 });
      if (!result.logs.length) {
        setNotice(String(t('admin.logs.exportEmpty')));
        return;
      }
      downloadLogsCsv(result.logs, language);
      if (result.total > result.logs.length) {
        setNotice(String(t('admin.logs.exportCapped', { count: result.logs.length, total: result.total })));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(t('admin.logs.exportError')));
    } finally {
      setIsExporting(false);
    }
  };

  const pageStart = total === 0 ? 0 : offset + 1;
  const pageEnd = Math.min(offset + PAGE_SIZE, total);
  const canPrev = offset > 0;
  const canNext = offset + PAGE_SIZE < total;

  return {
    filters, setFilters, logs, total, offset, setOffset,
    isLoading, isExporting, error, unsupported, notice,
    expandedId, setExpandedId, detailLog, setDetailLog,
    load, applyFilters, resetFilters, exportLogs,
    pageStart, pageEnd, canPrev, canNext
  };
}

export type ActivityLogsModel = ReturnType<typeof useActivityLogs>;
