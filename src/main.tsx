import {createRoot} from 'react-dom/client';
import App from '@/src/App.tsx';
import { LanguageProvider } from '@/src/i18n/LanguageContext.tsx';
import '@/src/lib/posthog';
import '@/src/index.css';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>
);
