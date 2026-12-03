import React from 'react';
import { RefreshCw, Shield } from 'lucide-react';
import type { AdminSession } from '@/src/types/booking';
import type { AccessTabModel } from '@/src/components/admin/access/useAccessTab';
import { AccessUserCreateForm } from '@/src/components/admin/access/AccessUserCreateForm';
import { AccessUsersMobileCards } from '@/src/components/admin/access/AccessUsersMobileCards';
import { AccessUsersDesktopTable } from '@/src/components/admin/access/AccessUsersDesktopTable';

interface AccessUsersSectionProps {
  session: AdminSession | null;
  model: AccessTabModel;
}

export const AccessUsersSection: React.FC<AccessUsersSectionProps> = ({ session, model }) => {
  const { loading, load } = model;

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-surface sm:p-5 md:p-6">
      <div className="hidden flex-col gap-3 pb-3 md:flex sm:flex-row sm:items-start sm:justify-between sm:pb-4">
        <div className="hidden min-w-0 md:block">
          <h2 className="flex items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900">
            <Shield className="h-4 w-4 text-brand-dark" aria-hidden="true" />
            <span>Akses &amp; Peran</span>
          </h2>
          <p className="mt-0.5 text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)]">
            Kelola akun admin Google, peran, dan izin. Perubahan peran/suspensi mencabut sesi aktif.
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary disabled:cursor-not-allowed disabled:opacity-50 sm:text-[length:var(--text-13)]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
        </div>
      </div>



      <AccessUserCreateForm session={session} model={model} />
      <AccessUsersMobileCards session={session} model={model} />
      <AccessUsersDesktopTable session={session} model={model} />
    </section>
  );
};
