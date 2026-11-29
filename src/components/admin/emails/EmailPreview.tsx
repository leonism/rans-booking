import React, { useState } from 'react';
import { Check, Loader2, Send, Sparkles } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { renderEmailPreview } from '@/src/components/admin/utils/emailPreview';
import { HtmlPreviewFrame } from '@/src/components/admin/emails/HtmlPreviewFrame';

interface EmailPreviewProps {
  config: SystemConfig;
  subject: string;
  body: string;
  previewHtml: string;
  onSendTestEmail: (subject: string, body: string) => Promise<{ ok: boolean; message: string }>;
  canSendTest?: boolean;
}

export const EmailPreview: React.FC<EmailPreviewProps> = ({
  config,
  subject,
  body,
  previewHtml,
  onSendTestEmail,
  canSendTest = true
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 sm:text-[length:var(--text-13)]">
          <Sparkles className="h-3.5 w-3.5 text-brand-dark" />
          <span>Pratinjau Email (Live)</span>
        </span>
        <span className="text-[length:var(--text-11)] text-slate-500 sm:text-xs">Render HTML &amp; CSS</span>
      </div>

      <div className="space-y-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-200/70 sm:p-4">
        {/* Email Header Simulation */}
        <div className="space-y-1.5 rounded-xl bg-white p-3 text-xs ring-1 ring-slate-100 sm:text-[length:var(--text-13)]">
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 font-medium text-slate-500">Dari</span>
            <span className="truncate text-slate-800">Rumah Anak Surga Semarang &lt;{contactEmail || '—'}&gt;</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 font-medium text-slate-500">Kepada</span>
            <span className="truncate text-slate-800">Email Pengurus &lt;{contactEmail || '—'}&gt;</span>
          </div>
          <div className="flex items-center gap-2 border-t border-slate-100 pt-1.5">
            <span className="w-14 shrink-0 font-medium text-slate-500">Subjek</span>
            <span className="truncate font-semibold text-brand-dark">{renderEmailPreview(subject, config)}</span>
          </div>
        </div>

        {/* Email Body Simulation Box (Full HTML Render) */}
        <HtmlPreviewFrame
          title="Email preview"
          srcDoc={previewHtml}
          className="h-[var(--size-preview-h)] w-full rounded-xl bg-white ring-1 ring-slate-200/70"
        />

        {/* Quick Test Action */}
        <div className="space-y-2 pt-0.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
              Kirim uji coba ke <strong className="font-medium text-slate-700">{contactEmail || 'Email Pengurus (belum diatur)'}</strong>.
            </span>
            <button
              type="button"
              onClick={handleSendTest}
              disabled={sendState === 'sending' || !contactEmail || !canSendTest}
              title={
                !canSendTest
                  ? 'Anda tidak memiliki izin mengirim email uji.'
                  : contactEmail
                    ? `Kirim uji coba ke ${contactEmail}`
                    : 'Email Pengurus belum diatur'
              }
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10 sm:text-[length:var(--text-13)]"
            >
              {sendState === 'sending' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : sendState === 'success' ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{sendState === 'sending' ? 'Mengirim…' : 'Kirim Uji Coba'}</span>
            </button>
          </div>
          {sendMessage && (
            <p
              role={sendState === 'error' ? 'alert' : 'status'}
              className={`rounded-xl p-3 text-sm ${
                sendState === 'success'
                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/70'
                  : 'bg-red-50 text-red-800 ring-1 ring-red-200/70'
              }`}
            >
              {sendMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
