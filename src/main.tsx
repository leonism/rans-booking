import '@/src/lib/logger';
import {createRoot} from 'react-dom/client';
import { SeverityNumber } from '@opentelemetry/api-logs';
import { logger } from '@/src/lib/logger';
import App from '@/src/App.tsx';
import { LanguageProvider } from '@/src/i18n/LanguageContext.tsx';
import '@/src/index.css';

logger.emit({
  severityNumber: SeverityNumber.INFO,
  severityText: 'INFO',
  body: 'App started',
  attributes: {
    'app.env': import.meta.env.MODE,
    'app.url': window.location.origin
  }
});

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
