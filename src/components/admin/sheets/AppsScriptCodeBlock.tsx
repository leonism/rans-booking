import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { generateAppsScriptCode } from '@/src/utils/appsScriptTemplate';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface AppsScriptCodeBlockProps {
  googleSheetId: string;
  contactEmail: string;
}

export const AppsScriptCodeBlock: React.FC<AppsScriptCodeBlockProps> = ({
  googleSheetId,
  contactEmail
}) => {
  const tr = useAdminGlossary();
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Copy Apps Script Code
  const handleCopyAppsScript = () => {
    const code = generateAppsScriptCode(googleSheetId, contactEmail);
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="border-t border-slate-100 pt-3">
      <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span className="block text-sm font-semibold text-slate-900 sm:text-[length:var(--text-13)]">
            Kode Sumber Google Apps Script (<code className="font-mono text-brand-dark">Code.gs</code>)
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
            Container-bound (dalam Sheet) maupun standalone.
          </span>
        </div>
        <button
          onClick={handleCopyAppsScript}
          aria-live="polite"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[var(--scale-press-xs)] sm:min-h-10 sm:text-[length:var(--text-13)]"
        >
          {copiedCode ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span>{copiedCode ? tr('Tersalin!') : tr('Salin Seluruh Kode')}</span>
        </button>
      </div>

      <div className="relative">
        <pre className="max-h-64 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 scrollbar-thin">
          {generateAppsScriptCode(googleSheetId, contactEmail)}
        </pre>
      </div>
    </div>
  );
};
