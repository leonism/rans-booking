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
            Kode Sumber Google Apps Script (<code className="text-[#C2185B]">Code.gs</code>)
          </span>
          <span className="text-[11px] text-slate-500">
            Mendukung script di dalam Sheet (Container-bound) maupun script mandiri (Standalone)
          </span>
        </div>
        <button
          onClick={handleCopyAppsScript}
          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#D81B60] hover:bg-[#C2185B] rounded-lg transition-colors flex items-center gap-1.5 shadow-2xs"
        >
          {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedCode ? 'Tersalin!' : 'Salin Seluruh Kode'}</span>
        </button>
      </div>

      <div className="relative">
        <pre className="p-4 bg-slate-950 text-slate-200 rounded-xl text-[11px] font-mono overflow-x-auto max-h-64 scrollbar-thin">
          {generateAppsScriptCode(googleSheetId, contactEmail)}
        </pre>
      </div>
    </div>
  );
};
