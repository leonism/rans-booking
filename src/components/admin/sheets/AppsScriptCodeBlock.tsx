import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { generateAppsScriptCode } from '../../../utils/appsScriptTemplate';

interface AppsScriptCodeBlockProps {
  googleSheetId: string;
  contactEmail: string;
}

export const AppsScriptCodeBlock: React.FC<AppsScriptCodeBlockProps> = ({
  googleSheetId,
  contactEmail
}) => {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Copy Apps Script Code
  const handleCopyAppsScript = () => {
    const code = generateAppsScriptCode(googleSheetId, contactEmail);
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="pt-2 border-t border-slate-200">
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-xs font-semibold text-slate-900 block">
            Kode Sumber Google Apps Script (<code className="text-brand-dark">Code.gs</code>)
          </span>
          <span className="text-xs text-slate-500">
            Mendukung script di dalam Sheet (Container-bound) maupun script mandiri (Standalone)
          </span>
        </div>
        <button
          onClick={handleCopyAppsScript}
          aria-live="polite"
          className="px-3 py-1.5 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-dark rounded-lg transition-[color,background-color,transform] duration-150 flex items-center gap-1.5 shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary active:scale-[var(--scale-press)]"
        >
          {copiedCode ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{copiedCode ? 'Tersalin!' : 'Salin Seluruh Kode'}</span>
        </button>
      </div>

      <div className="relative">
        <pre className="p-4 bg-slate-950 text-slate-200 rounded-xl text-xs font-mono overflow-x-auto max-h-64 scrollbar-thin">
          {generateAppsScriptCode(googleSheetId, contactEmail)}
        </pre>
      </div>
    </div>
  );
};
