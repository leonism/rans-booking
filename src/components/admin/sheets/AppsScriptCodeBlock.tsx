import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { generateAppsScriptCode, generateAppsScriptFiles } from '../../../utils/appsScriptTemplate';

interface AppsScriptCodeBlockProps {
  googleSheetId: string;
  contactEmail: string;
}

const ALL_FILES = '__all__';

export const AppsScriptCodeBlock: React.FC<AppsScriptCodeBlockProps> = ({
  googleSheetId,
  contactEmail
}) => {
  const [copiedKey, setCopiedKey] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<string>(ALL_FILES);

  const files = useMemo(
    () => generateAppsScriptFiles(googleSheetId, contactEmail),
    [googleSheetId, contactEmail]
  );

  const code = useMemo(() => {
    if (selectedFile === ALL_FILES) return generateAppsScriptCode(googleSheetId, contactEmail);
    const file = files.find(item => item.name === selectedFile);
    return file ? file.content : generateAppsScriptCode(googleSheetId, contactEmail);
  }, [selectedFile, files, googleSheetId, contactEmail]);

  const isSingleFile = selectedFile === ALL_FILES;
  const copiedCode = copiedKey === selectedFile;

  // Copy the selected file (or the whole single-file script).
  const handleCopyAppsScript = () => {
    navigator.clipboard.writeText(code);
    setCopiedKey(selectedFile);
    setTimeout(() => setCopiedKey(''), 3000);
  };

  return (
    <div className="border-t border-slate-100 pt-3">
      <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <span className="block text-sm font-semibold text-slate-900 sm:text-[13px]">
            Kode Sumber Google Apps Script
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-slate-500 sm:text-[13px]">
            Pilih satu file <code className="font-mono text-brand-dark">Code.gs</code> atau tempel
            tiap file <code className="font-mono text-brand-dark">.gs</code> terpisah — semuanya
            berbagi satu deployment.
          </span>
        </div>
        <button
          onClick={handleCopyAppsScript}
          aria-live="polite"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary active:scale-[0.99] sm:min-h-10 sm:text-[13px]"
        >
          {copiedCode ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span>{copiedCode ? 'Tersalin!' : isSingleFile ? 'Salin Seluruh Kode' : 'Salin File Ini'}</span>
        </button>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih file Apps Script">
        <button
          type="button"
          role="tab"
          aria-selected={isSingleFile}
          onClick={() => setSelectedFile(ALL_FILES)}
          className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
            isSingleFile
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          Code.gs
        </button>
        {files.map(file => {
          const active = selectedFile === file.name;
          return (
            <button
              key={file.name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedFile(file.name)}
              className={`rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {file.name}
            </button>
          );
        })}
      </div>

      <div className="relative">
        <pre className="max-h-64 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 scrollbar-thin">
          {code}
        </pre>
      </div>
    </div>
  );
};
