import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { BatchLogRecordProcessor, LoggerProvider } from '@opentelemetry/sdk-logs';

const projectToken = process.env.VITE_POSTHOG_KEY;
const host = process.env.VITE_POSTHOG_HOST;
const isProduction = process.env.NODE_ENV === 'production';

let loggerProvider: LoggerProvider | undefined;

export function initializePostHogLogs() {
  if (!projectToken || !host) {
    if (!isProduction) {
      const missingVariable = !projectToken ? 'VITE_POSTHOG_KEY' : 'VITE_POSTHOG_HOST';
      console.warn(
        `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`
      );
    }
    return undefined;
  }

  loggerProvider = new LoggerProvider({
    resource: resourceFromAttributes({
      'service.name': 'rans-booking-api',
      'deployment.environment': isProduction ? 'production' : 'development'
    }),
    processors: [
      new BatchLogRecordProcessor({
        exporter: new OTLPLogExporter({
          url: new URL('/i/v1/logs', host).toString(),
          headers: { Authorization: `Bearer ${projectToken}` }
        })
      })
    ]
  });

  return loggerProvider.getLogger('rans-booking.posthog');
}

export async function shutdownPostHogLogs() {
  if (!loggerProvider) return;

  await Promise.race([
    loggerProvider.shutdown(),
    new Promise<void>(resolve => setTimeout(resolve, 2_000))
  ]).catch(() => undefined);
}
