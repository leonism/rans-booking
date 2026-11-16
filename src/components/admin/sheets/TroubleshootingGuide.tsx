import React from 'react';
import { AlertCircle } from 'lucide-react';

export const TroubleshootingGuide: React.FC = () => {
  return (
    <div className="space-y-3 pt-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-500 sm:text-xs">
        Panduan Troubleshooting
      </h3>

      <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
        {/* Issue 1: GitHub CI/CD */}
        <div className="space-y-1.5 rounded-xl bg-amber-50/70 p-3.5 text-amber-900 ring-1 ring-amber-200/70">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            1. GitHub Actions Tidak Update?
          </span>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-800 sm:text-[13px]">
            <li>
              <strong>Google Apps Script API belum ON:</strong> buka{' '}
              <a href="https://script.google.com/home/usersettings" target="_blank" rel="noreferrer" title="Buka pengaturan Google Apps Script API" className="font-semibold underline">script.google.com/home/usersettings</a> lalu nyalakan API.
            </li>
            <li>
              <strong>GitHub Secrets belum diisi:</strong> Repo → Settings → Secrets → Actions. Wajib <code className="font-mono">SCRIPT_ID</code> dan <code className="font-mono">CLASPRC_JSON_SECRET</code>.
            </li>
            <li>
              <strong>Branch:</strong> workflow mendukung <code className="font-mono">main</code> dan <code className="font-mono">master</code>.
            </li>
          </ul>
        </div>

        {/* Issue 2: Google Script Console Error */}
        <div className="space-y-1.5 rounded-xl bg-rose-50/60 p-3.5 text-slate-800 ring-1 ring-rose-200/70">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-brand-dark">
            <AlertCircle className="h-4 w-4 shrink-0 text-brand-dark" />
            2. Error di Apps Script Console?
          </span>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 sm:text-[13px]">
            <li>
              <strong>Simpan dulu (Ctrl/Cmd+S):</strong> setelah paste <code className="font-mono">Code.gs</code>, simpan sebelum Deploy.
            </li>
            <li>
              <strong>Authorization:</strong> jalankan <code className="font-mono">testRun</code> → Review Permissions → Advanced → Allow.
            </li>
            <li>
              <strong>Deploy Web App:</strong> Deploy → New deployment → Web app → Siapa saja (Anyone) → Deploy.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
