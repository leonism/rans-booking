import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';

interface CopyBookingIdButtonProps {
  value: string;
  className?: string;
  iconClassName?: string;
  label?: string;
  copiedLabel?: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      field.style.pointerEvents = 'none';
      document.body.appendChild(field);
      field.select();
      field.setSelectionRange(0, field.value.length);
      const copied = document.execCommand('copy');
      document.body.removeChild(field);
      return copied;
    } catch {
      return false;
    }
  }
}

export const CopyBookingIdButton: React.FC<CopyBookingIdButtonProps> = ({
  value,
  className = '',
  iconClassName = 'h-3.5 w-3.5',
  label = 'Salin nomor registrasi',
  copiedLabel = 'Nomor registrasi tersalin'
}) => {
  const [copied, setCopied] = useState<'idle' | 'done' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const handleCopy = async () => {
    const ok = await copyToClipboard(value);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setCopied(ok ? 'done' : 'error');
    timerRef.current = window.setTimeout(() => setCopied('idle'), 1800);
  };

  const tooltipText = copied === 'done' ? 'Tersalin' : copied === 'error' ? 'Gagal menyalin' : label;
  const Icon = copied === 'done' ? Check : Copy;

  return (
    <Tooltip placement="top">
      <TooltipTrigger>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void handleCopy();
          }}
          aria-label={copied === 'done' ? copiedLabel : label}
          className={`inline-flex items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary ${
            copied === 'done' ? 'text-emerald-600 hover:text-emerald-700' : ''
          } ${copied === 'error' ? 'text-red-600 hover:text-red-700' : ''} ${className || 'h-8 w-8'}`}
        >
          <Icon
            key={copied}
            className={`${iconClassName} ${copied === 'idle' ? '' : 'animate-pop'}`}
            aria-hidden="true"
          />
        </button>
      </TooltipTrigger>
      <TooltipContent showArrow>{tooltipText}</TooltipContent>
    </Tooltip>
  );
};
