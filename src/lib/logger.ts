import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-http';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { LoggerProvider, SimpleLogRecordProcessor } from '@opentelemetry/sdk-logs';

const exporter = new OTLPLogExporter({
  url: 'https://us.i.posthog.com/i/v1/logs',
  headers: {
    Authorization: 'Bearer phc_zfBowCoyD3p8G3RjTSfWqkyLGe6JQm8U9Wb9ubsLmqWU'
  }
});

const loggerProvider = new LoggerProvider({
  resource: resourceFromAttributes({
    'service.name': 'my-app'
  }),
  processors: [new SimpleLogRecordProcessor({ exporter })]
});

export const logger = loggerProvider.getLogger('my-app');
