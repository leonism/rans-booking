import React, { useState } from 'react';
import { Check, Loader2, Send, Sparkles } from 'lucide-react';
import type { SystemConfig } from '../../../types/booking';
import { renderEmailPreview } from '../utils/emailPreview';
import { HtmlPreviewFrame } from './HtmlPreviewFrame';

interface EmailPreviewProps {
  config: SystemConfig;
  subject: string;
  body: string;
  previewHtml: string;
  onSendTestEmail: (subject: string, body: string) => Promise<{ ok: boolean; message: string }>;
}

export const EmailPreview: React.FC<EmailPreviewProps> = ({
  config,
  subject,
  body,
  previewHtml,
  onSendTestEmail
}) => {
  const contactEmail = config.contactEmail || '';
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [sendMessage, setSendMessage] = useState('');

  const handleSendTest = async () => {
    if (!contactEmail) {
      setSendState('error');
      setSendMessage('Email Pengurus belum diatur di konfigurasi.');
      return;
    }
    setSendState('sending');
    setSendMessage('');
    const result = await onSendTestEmail(subject, body);
    setSendState(result.ok ? 'success' : 'error');
    setSendMessage(result.message || (result.ok ? 'Email uji coba berhasil dikirim.' : 'Gagal mengirim email uji coba.'));
  };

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
              Rumah Anak Surga Semarang &lt;{contactEmail || '—'}&gt;
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-500 w-14 shrink-0 text-xs">Kepada:</span>
            <span className="text-slate-800 truncate">
              Email Pengurus (Uji Coba) &lt;{contactEmail || '—'}&gt;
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
        <div className="space-y-2 pt-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
            <span>Kirim uji coba ke <strong className="text-slate-700">{contactEmail || 'Email Pengurus (belum diatur)'}</strong>.</span>
            <button
              type="button"
              onClick={handleSendTest}
              disabled={sendState === 'sending' || !contactEmail}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              title={contactEmail ? `Kirim uji coba ke ${contactEmail}` : 'Email Pengurus belum diatur'}
            >
              {sendState === 'sending' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : sendState === 'success' ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{sendState === 'sending' ? 'Mengirim...' : 'Kirim Uji Coba ke Email Pengurus'}</span>
            </button>
          </div>
          {sendMessage && (
            <p
              role={sendState === 'error' ? 'alert' : 'status'}
              className={`text-xs ${sendState === 'success' ? 'text-emerald-700' : 'text-red-700'}`}
            >
              {sendMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
