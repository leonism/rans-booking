import React from 'react';
import { EMAIL_TEMPLATE_OPTIONS } from '../constants';
import type { EmailTemplateKey } from '../types';

interface EmailTemplateSelectorProps {
  selectedTemplate: EmailTemplateKey;
  onSelect: (template: EmailTemplateKey) => void;
}

export const EmailTemplateSelector: React.FC<EmailTemplateSelectorProps> = ({
  selectedTemplate,
  onSelect
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
      {EMAIL_TEMPLATE_OPTIONS.map(tpl => {
        const isSelected = selectedTemplate === tpl.id;
        return (
          <button
            key={tpl.id}
            type="button"
            onClick={() => onSelect(tpl.id)}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              isSelected
                ? 'bg-rose-50/60 border-[#D81B60] ring-2 ring-[#D81B60]/20'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
            }`}
          >
            <span className={`text-xs font-bold block ${isSelected ? 'text-[#C2185B]' : 'text-slate-800'}`}>
              {tpl.title}
            </span>
            <span className="text-xs text-slate-500 block mt-0.5 leading-snug">
              {tpl.desc}
            </span>
          </button>
        );
      })}
    </div>
  );
};
