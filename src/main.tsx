import '@/src/lib/logger';
import {createRoot} from 'react-dom/client';
import * as Sentry from '@sentry/react';
import posthog from 'posthog-js';
import { PostHogErrorBoundary, PostHogProvider } from '@posthog/react';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { logger } from '@/src/lib/logger';
import { registerWebMcpTools } from '@/src/lib/webmcp';
import App from '@/src/App.tsx';
import { LanguageProvider } from '@/src/i18n/LanguageContext';
import '@/src/index.css';

const posthogKey = import.meta.env.VITE_POSTHOG_KEY;
const posthogHost = import.meta.env.VITE_POSTHOG_HOST;
const sentryDsn = import.meta.env.VITE_SENTRY_DSN;

if (sentryDsn) {
  Sentry.init({
    dsn: sentryDsn,
    integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: ['localhost', /^\/api\//],
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    environment: import.meta.env.MODE
  });
} else if (import.meta.env.DEV) {
  console.warn(
    'VITE_SENTRY_DSN variable required by Sentry is missing or un-configured, frontend errors will not be captured. This warning stops appearing once VITE_SENTRY_DSN is configured'
  );
}

if (posthogKey) {
  posthog.init(posthogKey, {
    api_host: posthogHost || 'https://us.i.posthog.com',
    defaults: '2026-08-30'
  });
} else if (import.meta.env.DEV) {
  throw new Error(
    'VITE_POSTHOG_KEY variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once VITE_POSTHOG_KEY is configured'
  );
}

logger.emit({
  severityNumber: SeverityNumber.INFO,
  severityText: 'INFO',
  body: 'App started',
  attributes: {
    'app.env': import.meta.env.MODE,
    'app.url': window.location.origin
  }
});

registerWebMcpTools();

createRoot(document.getElementById('root')!).render(
  <Sentry.ErrorBoundary fallback={<p>Terjadi kesalahan. Silakan muat ulang halaman. / Something went wrong. Please reload the page.</p>}>
    <PostHogProvider client={posthog}>
      <PostHogErrorBoundary>
        <LanguageProvider>
          <App />
        </LanguageProvider>
      </PostHogErrorBoundary>
    </PostHogProvider>
  </Sentry.ErrorBoundary>
);
