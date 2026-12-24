import { useEffect, useRef, useState } from 'react';
import type { AdminLoginResult } from '@/src/types/booking';
import type { TestStatus } from '@/src/components/admin/types';
import { pingAppsScript } from '@/src/components/admin/utils/pingAppsScript';
import { useI18n } from '@/src/i18n/LanguageContext';

declare global { interface Window { google?: any; } }

function loadGisScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window unavailable'));
  if (window.google?.accounts?.id) return Promise.resolve();
  const existing = document.querySelector('script[data-gis-client="true"]') as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('gis_load_failed')), { once: true });
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true; script.defer = true; script.dataset.gisClient = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('gis_load_failed'));
    document.head.appendChild(script);
  });
}

interface Args {
  webhookUrl: string;
  googleClientId?: string;
  onGoogleLogin: (credential: string) => Promise<AdminLoginResult>;
  onSetWebhookUrl: (url: string) => void;
}

export function useAdminLoginScreen({ webhookUrl, googleClientId, onGoogleLogin, onSetWebhookUrl }: Args) {
  const { t, language } = useI18n();
  const [authError, setAuthError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [webhookInput, setWebhookInput] = useState<string>(webhookUrl || '');
  const [connectionStatus, setConnectionStatus] = useState<TestStatus>({ testing: false });
  const [gisReady, setGisReady] = useState(false);
  const [bootstrapping, setBootstrapping] = useState(true);
  const buttonRef = useRef<HTMLDivElement | null>(null);
  const onGoogleLoginRef = useRef(onGoogleLogin);
  onGoogleLoginRef.current = onGoogleLogin;
  const clientId = String(googleClientId || (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '').trim();
  const gisLoadFailedMsg = String(t('admin.login.gisLoadFailed'));
  const gisInitFailedMsg = String(t('admin.login.gisInitFailed'));
  const googleCredentialMissingMsg = String(t('admin.login.googleCredentialMissing'));
  const googleLoginFailedMsg = String(t('admin.login.googleLoginFailed'));

  useEffect(() => { setWebhookInput(webhookUrl || ''); }, [webhookUrl]);

  useEffect(() => {
    let cancelled = false;
    const minBoot = new Promise<void>((resolve) => window.setTimeout(resolve, 450));
    if (!clientId) { void minBoot.then(() => { if (!cancelled) setBootstrapping(false); }); return () => { cancelled = true; }; }
    Promise.allSettled([loadGisScript(), minBoot]).then((results) => {
      if (cancelled) return;
      const gisResult = results[0];
      if (gisResult.status === 'fulfilled') setGisReady(true);
      else setAuthError(gisLoadFailedMsg);
      setBootstrapping(false);
    });
    return () => { cancelled = true; };
  }, [clientId, gisLoadFailedMsg]);

  useEffect(() => {
    if (!gisReady || !clientId || !buttonRef.current || !window.google?.accounts?.id) return;
    let lastRenderedWidth = 0;
    const renderGoogleButton = (force = false) => {
      const container = buttonRef.current;
      if (!container || !window.google?.accounts?.id) return;
      const containerWidth = Math.max(240, Math.min(400, Math.floor(container.clientWidth || 320)));
      if (!force && lastRenderedWidth === containerWidth && container.childElementCount > 0) return;
      lastRenderedWidth = containerWidth;
      container.innerHTML = '';
      window.google.accounts.id.renderButton(container, { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', logo_alignment: 'left', width: containerWidth, locale: language === 'id' ? 'id' : 'en' });
    };

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: any) => {
          const credential = String(response?.credential || '').trim();
          if (!credential) { setAuthError(googleCredentialMissingMsg); return; }
          setIsLoggingIn(true); setAuthError('');
          try {
            const result = await onGoogleLoginRef.current(credential);
            if (!result.ok) setAuthError(result.message || googleLoginFailedMsg);
          } catch (error) { setAuthError(error instanceof Error ? error.message : googleLoginFailedMsg); }
          finally { setIsLoggingIn(false); }
        },
        ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true, context: 'signin'
      });
      renderGoogleButton();
      const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => renderGoogleButton()) : null;
      resizeObserver?.observe(buttonRef.current);
      return () => resizeObserver?.disconnect();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : gisInitFailedMsg);
    }
  }, [gisReady, clientId, language, gisInitFailedMsg, googleCredentialMissingMsg, googleLoginFailedMsg]);

  const handleSaveConnection = async () => {
    const url = webhookInput.trim();
    onSetWebhookUrl(url);
    if (!url) { setConnectionStatus({ testing: false, success: false, message: String(t('admin.login.webhookCleared')) }); return; }
    setConnectionStatus({ testing: true });
    const result = await pingAppsScript(url);
    setConnectionStatus({ testing: false, success: result.success, message: result.message });
  };

  return { authError, isLoggingIn, webhookInput, setWebhookInput, connectionStatus, bootstrapping, buttonRef, clientId, handleSaveConnection };
}
