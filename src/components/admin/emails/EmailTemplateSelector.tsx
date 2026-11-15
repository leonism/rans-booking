import React from 'react';
import { EMAIL_TEMPLATE_OPTIONS } from '../constants';
import type { EmailTemplateKey } from '../types';
import { Tabs } from '../../ui/Tabs';

interface EmailTemplateSelectorProps {
  selectedTemplate: EmailTemplateKey;
  onSelect: (template: EmailTemplateKey) => void;
}

export const EmailTemplateSelector: React.FC<EmailTemplateSelectorProps> = ({
  selectedTemplate,
  onSelect
}) => {
  return (
    <Tabs
      selectedKey={selectedTemplate}
      onSelectionChange={(key) => onSelect(key as EmailTemplateKey)}
    >
      <Tabs.ListContainer>
        <Tabs.List
          aria-label="Template email notifikasi"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
          indicatorClassName="rounded-xl bg-rose-50/80 border border-brand-primary ring-2 ring-brand-primary/20"
        >
          {EMAIL_TEMPLATE_OPTIONS.map(tpl => {
            const isSelected = selectedTemplate === tpl.id;
            return (
              <Tabs.Tab
                key={tpl.id}
                id={tpl.id}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-transparent'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200'
                }`}
              >
                <span className={`text-xs font-bold block ${isSelected ? 'text-brand-dark' : 'text-slate-800'}`}>
                  {tpl.title}
                </span>
                <span className="text-xs text-slate-500 block mt-0.5 leading-snug">
                  {tpl.desc}
                </span>
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
};
