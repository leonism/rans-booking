import React from 'react';
import { Sparkles, Send } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { renderEmailPreview } from '../utils/emailPreview';

interface EmailPreviewProps {
  config: SystemConfig;
  subject: string;
  body: string;
  previewHtml: string;
}

export const EmailPreview: React.FC<EmailPreviewProps> = ({
  config,
  subject,
  body,
  previewHtml
}) => {
  const contactEmail = config.contactEmail;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#C2185B]" />
          <span>Simulasi Tampilan Email Penerima (Live HTML Preview)</span>
        </span>
        <span className="text-[10px] text-slate-400">Render HTML & CSS nyata</span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 shadow-2xs space-y-3">
        {/* Email Header Simulation */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 w-14 shrink-0 text-[11px]">Dari:</span>
            <span className="text-slate-800 font-medium truncate">
              Rumah Anak Surga Semarang &lt;{contactEmail}&gt;
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400 w-14 shrink-0 text-[11px]">Kepada:</span>
            <span className="text-slate-800 truncate">
              Budi Santoso & Keluarga &lt;budi.santoso@gmail.com&gt;
            </span>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 pt-1.5">
            <span className="font-semibold text-slate-400 w-14 shrink-0 text-[11px]">Subjek:</span>
            <span className="text-[#C2185B] font-bold truncate">
              {renderEmailPreview(subject, config)}
            </span>
          </div>
        </div>

        {/* Email Body Simulation Box (Full HTML Render) */}
        <div
          className="bg-white p-4 rounded-xl border border-slate-200 max-h-[380px] overflow-y-auto text-xs text-slate-700 leading-relaxed font-sans"
          dangerouslySetInnerHTML={{ __html: previewHtml }}
        />

        {/* Quick Test Action */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>Otomatis terhubung dengan Google Apps Script.</span>
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent(
              renderEmailPreview(subject, config)
            )}&body=${encodeURIComponent(renderEmailPreview(body, config))}`}
            className="font-semibold text-[#C2185B] hover:underline flex items-center gap-1"
          >
            <Send className="w-3 h-3" />
            <span>Kirim Uji Coba ke Mailbox Saya</span>
          </a>
        </div>
      </div>
    </div>
  );
};
