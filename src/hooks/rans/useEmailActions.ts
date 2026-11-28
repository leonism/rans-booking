import type { Dispatch, SetStateAction } from 'react';
import type { AdminSession } from '@/src/types/booking';
import { authHeader, callWebhook, fetchJson, isAuthError } from '@/src/utils/apiClient';
import posthog, { isPostHogConfigured } from '@/src/lib/posthog';

interface UseEmailActionsArgs {
  session: AdminSession | null;
  getWebhookUrl: () => string;
  setSyncError: Dispatch<SetStateAction<string>>;
  handleAuthFailure: () => void;
}

/**
 * Sends the configuration tab's test email through the active deployment.
 */
export function useEmailActions({ session, getWebhookUrl, setSyncError, handleAuthFailure }: UseEmailActionsArgs) {
  const handleSendTestEmail = async (subject: string, body: string): Promise<{ ok: boolean; message: string }> => {
    if (!session) {
      return { ok: false, message: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    try {
      if (session.mode === 'webhook') {
        const url = getWebhookUrl();
        if (!url) return { ok: false, message: 'URL webhook Google Apps Script belum dikonfigurasi.' };
        const data = await callWebhook(url, {
          action: 'send_test_email',
          token: session.token,
          subject,
          body
        });
        if (isPostHogConfigured) posthog.capture('test_email_sent', { data_mode: session.mode });
        return { ok: true, message: data?.message || 'Email uji coba berhasil dikirim.' };
      }

      if (session.mode === 'api') {
        const data = await fetchJson('/api/admin/email/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeader(session.token) },
          body: JSON.stringify({ subject, body })
        });
        if (isPostHogConfigured) posthog.capture('test_email_sent', { data_mode: session.mode });
        return { ok: true, message: data?.message || 'Email uji coba berhasil dikirim.' };
      }

      return {
        ok: false,
        message: 'Pengiriman email uji coba tidak tersedia di mode lokal browser. Gunakan mode Google Apps Script webhook.'
      };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, message: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Gagal mengirim email uji coba.'
      };
    }
  };

  const handleTestCalendarConnection = async (
    calendarId?: string
  ): Promise<{ ok: boolean; message: string; calendarName?: string }> => {
    if (!session) {
      return { ok: false, message: 'Sesi admin tidak ditemukan. Silakan masuk kembali.' };
    }

    try {
      if (session.mode === 'webhook') {
        const url = getWebhookUrl();
        if (!url) return { ok: false, message: 'URL webhook Google Apps Script belum dikonfigurasi.' };
        const data = await callWebhook(url, {
          action: 'test_calendar_connection',
          token: session.token,
          calendarId: String(calendarId || '').trim()
        });
        if (isPostHogConfigured) posthog.capture('calendar_connection_tested', { data_mode: session.mode });
        return {
          ok: true,
          message: data?.message || 'Koneksi kalender berhasil.',
          calendarName: typeof data?.calendarName === 'string' ? data.calendarName : undefined
        };
      }

      if (session.mode === 'api') {
        return {
          ok: false,
          message: 'Tes koneksi Google Calendar otomatis saat ini tersedia di mode Google Apps Script webhook.'
        };
      }

      return {
        ok: false,
        message: 'Tes koneksi Google Calendar otomatis tidak tersedia di mode lokal browser. Mode lokal tetap mendukung Google Calendar/ICS manual.'
      };
    } catch (error) {
      if (isAuthError(error)) {
        handleAuthFailure();
        return { ok: false, message: 'Sesi admin sudah berakhir. Silakan masuk kembali.' };
      }
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Gagal menguji koneksi kalender.'
      };
    }
  };

  return { handleSendTestEmail, handleTestCalendarConnection };
}
