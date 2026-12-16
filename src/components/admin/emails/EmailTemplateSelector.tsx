import React from 'react';
import { EMAIL_TEMPLATE_OPTIONS } from '@/src/components/admin/constants';
import type { EmailTemplateKey } from '@/src/components/admin/types';
import { Tabs } from '@/src/components/ui/Tabs';
import { useI18n } from '@/src/i18n/LanguageContext';

interface EmailTemplateSelectorProps {
  selectedTemplate: EmailTemplateKey;
  onSelect: (template: EmailTemplateKey) => void;
}

export const EmailTemplateSelector: React.FC<EmailTemplateSelectorProps> = ({
  selectedTemplate,
  onSelect
}) => {
  const { t } = useI18n();
  return (
    <Tabs selectedKey={selectedTemplate} onSelectionChange={(key) => onSelect(key as EmailTemplateKey)} followHover>
      <Tabs.ListContainer className="overflow-x-auto scrollbar-none">
        <Tabs.List
          aria-label={String(t('admin.a11y.emailTemplateSelector'))}
          className="flex min-w-max flex-nowrap gap-2 sm:min-w-0 sm:w-full"
          indicatorClassName="rounded-xl bg-rose-50/80 ring-1 ring-inset ring-brand-primary/30 dark:bg-slate-800/90 dark:ring-rose-300/20"
        >
          {EMAIL_TEMPLATE_OPTIONS.map(tpl => {
            const isSelected = selectedTemplate === tpl.id;
            return (
              <Tabs.Tab
                key={tpl.id}
                id={tpl.id}
                className={`min-w-[10.5rem] flex-1 rounded-xl border border-b-2 p-3 text-left transition-colors sm:min-w-0 ${
                  isSelected ? 'border-transparent border-b-brand-primary/40 dark:text-slate-100 dark:border-b-rose-300/40' : 'border-slate-200 border-b-slate-300 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-700 dark:border-b-slate-500 dark:bg-slate-900/40 dark:hover:bg-slate-800/60'
                }`}
              >
                <span className={`block text-sm font-semibold leading-snug ${isSelected ? 'text-brand-dark' : 'text-slate-900'}`}>
                  {tpl.title}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-slate-500">{tpl.desc}</span>
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
};
