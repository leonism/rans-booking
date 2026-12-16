import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

export const TroubleshootingGuide: React.FC = () => {
  const tr = useAdminGlossary();
  return (
    <div className="space-y-3 pt-2">
      <h3 className="text-[length:var(--text-11)] font-semibold uppercase tracking-[0.05em] text-slate-500 sm:text-xs">
        Panduan Troubleshooting
      </h3>

      <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
        {/* Issue 1: manual deployment */}
        <div className="space-y-1.5 rounded-xl bg-amber-50/70 p-3.5 text-amber-900 ring-1 ring-amber-200/70">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            1. Kode di Apps Script Belum Diperbarui?
          </span>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-amber-800 sm:text-[length:var(--text-13)]">
            <li>
              <strong>{tr('Belum ditempel:')}</strong> salin ulang <code className="font-mono">google-apps-script/Code.gs</code> ke editor Apps Script, lalu simpan.
            </li>
            <li>
              <strong>{tr('Belum versi baru:')}</strong> Deploy → Manage deployments → Edit → Version: <em>New version</em>{tr('→ Deploy. Menyimpan kode saja tidak mengubah URL')}<code className="font-mono">/exec</code>{tr('yang aktif.')}</li>
            <li>
              <strong><code className="font-mono">Code.gs</code>{tr('di repo usang:')}</strong> jalankan <code className="font-mono">npm run build:gas</code>{tr('lalu tempel ulang. CI menolak commit yang belum diregenerasi.')}</li>
          </ul>
        </div>

        {/* Issue 2: Google Script Console Error */}
        <div className="space-y-1.5 rounded-xl bg-rose-50/60 p-3.5 text-slate-800 ring-1 ring-rose-200/70">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-brand-dark">
            <AlertCircle className="h-4 w-4 shrink-0 text-brand-dark" />
            2. Error di Apps Script Console?
          </span>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 sm:text-[length:var(--text-13)]">
            <li>
              <strong>{tr('Simpan dulu (Ctrl/Cmd+S):')}</strong> setelah paste <code className="font-mono">Code.gs</code>, simpan sebelum Deploy.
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
