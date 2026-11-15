import React from 'react';
import { AlertCircle } from 'lucide-react';

export const TroubleshootingGuide: React.FC = () => {
  return (
    <div className="space-y-3 pt-2">
      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
        Panduan Solusi Masalah Deployment (Troubleshooting)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        {/* Issue 1: GitHub CI/CD */}
        <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5 text-amber-900">
          <span className="font-bold block text-xs flex items-center gap-1.5 text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            1. Kenapa GitHub Actions Tidak Update?
          </span>
          <ul className="list-disc list-inside space-y-1 text-xs text-amber-800 leading-relaxed">
            <li>
              <strong>Google Apps Script API belum ON:</strong> Kunjungi <a href="https://script.google.com/home/usersettings" target="_blank" rel="noreferrer" title="Buka pengaturan Google Apps Script API" className="underline font-bold">script.google.com/home/usersettings</a> dan nyalakan Google Apps Script API.
            </li>
            <li>
              <strong>GitHub Secrets belum diisi:</strong> Buka Repo GitHub &rarr; Settings &rarr; Secrets &rarr; Actions. Wajib ada <code>SCRIPT_ID</code> dan <code>CLASPRC_JSON_SECRET</code>.
            </li>
            <li>
              <strong>Branch bukan main:</strong> Jika default branch Anda <code>master</code>, workflow terbaru kami kini mendukung <code>main</code> dan <code>master</code>.
            </li>
          </ul>
        </div>

        {/* Issue 2: Google Script Console Error */}
        <div className="p-3.5 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1.5 text-rose-950">
          <span className="font-bold block text-xs flex items-center gap-1.5 text-brand-dark">
            <AlertCircle className="w-4 h-4 text-brand-dark shrink-0" />
            2. Error di Google Script Console?
          </span>
          <ul className="list-disc list-inside space-y-1 text-xs text-slate-700 leading-relaxed">
            <li>
              <strong>Wajib Tekan Simpan (Ctrl+S / Cmd+S):</strong> Setelah paste <code>Code.gs</code>, Anda <em>harus</em> menekan tombol Simpan sebelum klik Deploy. Jika tidak, Google mendeploy file kosong!
            </li>
            <li>
              <strong>Izin Akses (Authorization Required):</strong> Klik menu Run pada fungsi <code>testRun</code>, lalu klik Review Permissions &rarr; pilih Akun &rarr; Advanced &rarr; Go to... (unsafe) &rarr; Allow.
            </li>
            <li>
              <strong>Deploy Web App:</strong> Klik Deploy &rarr; New deployment &rarr; Pilih jenis <em>Web app</em> &rarr; Siapa saja (Anyone) &rarr; Deploy.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
