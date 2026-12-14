import React, { useState } from 'react';
import { Check, Info, Loader2, Plus, Send, Sparkles, X } from 'lucide-react';
import type { SystemConfig } from '@/src/types/booking';
import { renderEmailPreview } from '@/src/components/admin/utils/emailPreview';
import { HtmlPreviewFrame } from '@/src/components/admin/emails/HtmlPreviewFrame';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
import { useI18n } from '@/src/i18n/LanguageContext';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';

interface EmailPreviewProps {
  config: SystemConfig;
  subject: string;
  body: string;
  previewHtml: string;
  onSendTestEmail: (subject: string, body: string, additionalRecipients?: string[]) => Promise<{ ok: boolean; message: string }>;
  onChangeAdditionalRecipients?: (recipients: string[]) => void;
  canSendTest?: boolean;
}

export const EmailPreview: React.FC<EmailPreviewProps> = ({
  config,
  subject,
  body,
  previewHtml,
  onSendTestEmail,
  onChangeAdditionalRecipients,
  canSendTest = true
}) => {
  const { t } = useI18n();
  const tr = useAdminGlossary();
  const contactEmail = config.contactEmail || '';
  const additionalRecipients = (config.notificationSettings?.adminRecipients || []).filter((e) => e && e.includes('@'));
  const [recipientDraft, setRecipientDraft] = useState('');
  const [sendState, setSendState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [sendMessage, setSendMessage] = useState('');

  const selectedAdditional = additionalRecipients;

  const addRecipient = () => {
    const email = recipientDraft.trim().toLowerCase();
    if (!email || !email.includes('@')) return;
    if (additionalRecipients.includes(email)) { setRecipientDraft(''); return; }
    if (additionalRecipients.length >= 20) return;
    onChangeAdditionalRecipients?.([...additionalRecipients, email]);
    setRecipientDraft('');
  };

  const handleSendTest = async () => {
    if (!contactEmail) {
      setSendState('error');
      setSendMessage('Email Pengurus belum diatur di konfigurasi.');
      return;
    }
    setSendState('sending');
    setSendMessage('');
    const result = await onSendTestEmail(subject, body, selectedAdditional);
    setSendState(result.ok ? 'success' : 'error');
    setSendMessage(result.message || (result.ok ? 'Email uji coba berhasil dikirim.' : 'Gagal mengirim email uji coba.'));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 sm:text-[length:var(--text-13)]">
          <Sparkles className="h-3.5 w-3.5 text-brand-dark" />
          <span>{tr('Pratinjau Email (Live)')}</span>
        </span>
        <span className="text-[length:var(--text-11)] text-slate-500 sm:text-xs">Render HTML &amp; CSS</span>
      </div>

      <div className="space-y-3 rounded-2xl bg-slate-50/60 p-3 ring-1 ring-slate-200/70 sm:p-4">
        {/* Email Header Simulation */}
        <div className="space-y-1.5 rounded-xl bg-white p-3 text-xs ring-1 ring-slate-100 sm:text-[length:var(--text-13)]">
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 font-medium text-slate-500">{tr('Dari')}</span>
            <span className="truncate text-slate-800">Rumah Anak Surga Semarang &lt;{contactEmail || '—'}&gt;</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-14 shrink-0 font-medium text-slate-500">Kepada</span>
            <span className="truncate text-slate-800">
              Email Pengurus &lt;{contactEmail || '—'}&gt;
              {selectedAdditional.length > 0 ? `, +${selectedAdditional.length} penerima admin tambahan` : ''}
            </span>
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
        <div className="space-y-3 pt-0.5">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-2">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-medium text-slate-800">Penerima tambahan</p>
                <Tooltip>
                  <TooltipTrigger>
                    <button type="button" className="inline-flex text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary rounded-sm" aria-label={String(t('admin.a11y.infoAdditionalRecipients'))}>
                      <Info className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[var(--size-tooltip-max)] text-left">{tr('Tambahkan email penerima admin tambahan untuk menerima email uji coba ini. Daftar ini tersimpan di pengaturan notifikasi admin.')}</TooltipContent>
                </Tooltip>
              </div>
              <p className="text-[length:var(--text-11)] text-slate-500">
                {tr('Kirim ke')} <strong className="font-medium text-slate-600">{contactEmail || 'Email Pengurus (belum diatur)'}</strong>{tr('dan anda dapat menambahkan email lainnya')}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="email"
                value={recipientDraft}
                onChange={(e) => setRecipientDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addRecipient(); } }}
                placeholder={tr('admin@contoh.org')}
                className="h-10 min-w-0 flex-1 basis-[12rem] rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/15"
              />
              <button
                type="button"
                onClick={addRecipient}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" /> {tr('Tambah')}
              </button>
              <Tooltip>
                <TooltipTrigger>
                  <span className="inline-flex">
                    <button
                      type="button"
                      onClick={handleSendTest}
                      disabled={sendState === 'sending' || !contactEmail || !canSendTest}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sendState === 'sending' ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : sendState === 'success' ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Send className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{sendState === 'sending' ? 'Mengirim…' : 'Kirim'}</span>
                    </button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {!canSendTest
                    ? 'Anda tidak memiliki izin mengirim email uji.'
                    : contactEmail
                      ? `Kirim uji coba ke ${contactEmail}${selectedAdditional.length > 0 ? ` + ${selectedAdditional.length} penerima tambahan` : ''}`
                      : 'Email Pengurus belum diatur'}
                </TooltipContent>
              </Tooltip>
            </div>
            {additionalRecipients.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {additionalRecipients.map((email) => (
                  <span key={email} className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                    <span className="truncate">{email}</span>
                    <button
                      type="button"
                      onClick={() => onChangeAdditionalRecipients?.(additionalRecipients.filter((e) => e !== email))}
                      className="shrink-0 rounded-full p-0.5 hover:bg-slate-200"
                      aria-label={`Hapus ${email}`}
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}

            {sendMessage && (
              <p
                role={sendState === 'error' ? 'alert' : 'status'}
                className={`mt-3 rounded-xl p-3 text-sm ${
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
    </div>
  );
};
