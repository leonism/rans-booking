import React from 'react';
import { Send, Sparkles } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { renderEmailPreview } from '../utils/emailPreview';
import { HtmlPreviewFrame } from './HtmlPreviewFrame';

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
          <Sparkles className="w-3.5 h-3.5 text-brand-dark" />
          <span>Simulasi Tampilan Email Penerima (Live HTML Preview)</span>
        </span>
        <span className="text-xs text-slate-500">Render HTML &amp; CSS nyata</span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 shadow-2xs space-y-3">
        {/* Email Header Simulation */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-500 w-14 shrink-0 text-xs">Dari:</span>
            <span className="text-slate-800 font-medium truncate">
              Rumah Anak Surga Semarang &lt;{contactEmail}&gt;
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-500 w-14 shrink-0 text-xs">Kepada:</span>
            <span className="text-slate-800 truncate">
              Budi Santoso &amp; Keluarga &lt;budi.santoso@gmail.com&gt;
            </span>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 pt-1.5">
            <span className="font-semibold text-slate-500 w-14 shrink-0 text-xs">Subjek:</span>
            <span className="text-brand-dark font-bold truncate">
              {renderEmailPreview(subject, config)}
            </span>
          </div>
        </div>

        {/* Email Body Simulation Box (Full HTML Render) */}
        <HtmlPreviewFrame
          title="Email preview"
          srcDoc={previewHtml}
          className="w-full bg-white rounded-xl border border-slate-200 h-[var(--size-preview-h)]"
        />

        {/* Quick Test Action */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>Otomatis terhubung dengan Google Apps Script.</span>
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent(
              renderEmailPreview(subject, config)
            )}&body=${encodeURIComponent(renderEmailPreview(body, config))}`}
            title="Kirim pratinjau via email"
            className="font-semibold text-brand-dark hover:underline flex items-center gap-1"
          >
            <Send className="w-3 h-3" />
            <span>Kirim Uji Coba ke Mailbox Saya</span>
          </a>
        </div>
      </div>
    </div>
  );
};
