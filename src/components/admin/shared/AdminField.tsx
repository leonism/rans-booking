import React, { useId } from 'react';
import { cn } from '@/src/lib/utils';
import { InlineInfo } from '@/src/components/admin/config/shared/InlineInfo';
import { useAdminGlossary } from '@/src/i18n/adminGlossary';
import { CONFIG_ERROR_CLASS, CONFIG_HELP_CLASS, CONFIG_LABEL_CLASS, CONFIG_REQUIRED_MARK_CLASS } from '@/src/components/admin/config/shared/fieldStyles';

interface AdminFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  help?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  optional?: boolean;
  className?: string;
  labelClassName?: string;
  children: React.ReactNode;
}

/** Canonical admin field wrapper: label + hint + control + help/error with aria wiring. */
export const AdminField: React.FC<AdminFieldProps> = ({
  label,
  htmlFor,
  hint,
  help,
  error,
  required,
  optional,
  className,
  labelClassName,
  children,
}) => {
  const tr = useAdminGlossary();
  const uid = useId();
  const helpId = help ? `${uid}-help` : undefined;
  const errorId = error ? `${uid}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(' ') || undefined;

  const control = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
        id: (children.props as Record<string, unknown>).id ?? htmlFor,
        'aria-invalid': error ? true : (children.props as Record<string, unknown>)['aria-invalid'],
        'aria-describedby':
          [(children.props as Record<string, unknown>)['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined,
        required: required ?? (children.props as Record<string, unknown>).required,
      })
    : children;

  return (
    <div className={className}>
      <div className={cn(CONFIG_LABEL_CLASS, 'flex items-center gap-1.5', labelClassName)}>
        {htmlFor ? <label htmlFor={htmlFor}>{tr(label)}</label> : <span>{tr(label)}</span>}
        {required ? <span className={CONFIG_REQUIRED_MARK_CLASS} aria-hidden="true">*</span> : null}
        {optional ? <span className="font-normal text-slate-500">{tr('(opsional)')}</span> : null}
        {hint ? <InlineInfo label={label} hint={hint} /> : null}
      </div>
      {control}
      {help ? <p id={helpId} className={CONFIG_HELP_CLASS}>{help}</p> : null}
      {error ? <p id={errorId} className={CONFIG_ERROR_CLASS} role="status">{error}</p> : null}
    </div>
  );
};
