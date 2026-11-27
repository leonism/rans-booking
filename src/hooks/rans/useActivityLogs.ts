import { useCallback } from 'react';
import type { ActivityLogQuery, ActivityLogResult, AdminSession } from '@/src/types/booking';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';

interface UseActivityLogsArgs {
  session: AdminSession | null;
  getWebhookUrl: () => string;
  handleAuthFailure: () => void;
}

function buildQueryString(query: ActivityLogQuery): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

/**
 * Fetches audit/activity logs on demand for the admin activity-log tab.
 * Webhook and local API modes read server-side sheets/state; browser-local
 * mode has no durable audit trail and reports that explicitly.
 */
export function useActivityLogs({ session, getWebhookUrl, handleAuthFailure }: UseActivityLogsArgs) {
  const fetchActivityLogs = useCallback(
    async (query: ActivityLogQuery = {}): Promise<ActivityLogResult> => {
      if (!session) throw new Error('Sesi admin tidak tersedia.');

      try {
        if (session.mode === 'webhook') {
          const data = await callWebhook(getWebhookUrl(), {
            action: 'get_logs',
            token: session.token,
            limit: query.limit,
            offset: query.offset,
            actionFilter: query.action,
            actor: query.actor,
            search: query.search,
            from: query.from,
            to: query.to,
            outcome: query.outcome,
            targetType: query.targetType
          });
          return {
            logs: Array.isArray(data.logs) ? data.logs : [],
            total: Number(data.total) || 0
          };
        }

        if (session.mode === 'api') {
          const data = await fetchJson(`/api/logs${buildQueryString(query)}`, {
            headers: authHeader(session.token)
          });
          return {
            logs: Array.isArray(data.logs) ? data.logs : [],
            total: Number(data.total) || 0
          };
        }

        return { logs: [], total: 0, unsupported: true };
      } catch (error) {
        if (isAuthError(error)) handleAuthFailure();
        throw error;
      }
    },
    [session, getWebhookUrl, handleAuthFailure]
  );

  return { fetchActivityLogs };
}
