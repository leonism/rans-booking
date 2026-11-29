import React from 'react';
import { Info, RefreshCw, Shield } from 'lucide-react';
import type { AdminSession } from '@/src/types/booking';
import { Button } from '@/src/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/ui/tooltip';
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
    <section className="rounded-2xl border border-slate-200 bg-white p-4 font-jakarta shadow-sm sm:p-5">
      <div className="mb-4 hidden md:block">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="hidden items-center gap-2 font-jakarta text-[length:var(--text-20)] font-bold leading-[1.2] tracking-[-0.015em] text-slate-900 md:flex">
            <Shield className="h-4 w-4 shrink-0 text-brand-dark" aria-hidden="true" />
            <span>Akses &amp; Peran</span>
          </h2>
          <span className="hidden md:inline-flex">
            <Tooltip>
              <TooltipTrigger>
                <button type="button" className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-500 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary" aria-label="Info Akses &amp; Peran">
                  <Info className="h-4 w-4" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[var(--size-tooltip-lg-max)] text-left">Kelola siapa yang bisa masuk ke portal admin, peran apa yang mereka miliki, dan izin apa saja yang boleh dilakukan. Perubahan sensitif dicatat di Log Aktivitas.</TooltipContent>
            </Tooltip>
          </span>
          <div className="ml-auto">
            <Tooltip>
              <TooltipTrigger>
                <span className="inline-flex">
                  <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                    Segarkan
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>Muat ulang daftar akun dan peran terbaru.</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <p className="mt-0.5 hidden text-xs leading-snug text-slate-500 sm:text-[length:var(--text-13)] md:block">
          Kelola akun admin Google, peran, dan izin. Perubahan peran/suspensi mencabut sesi aktif.
        </p>
      </div>

      <AccessUserCreateForm session={session} model={model} />
      <AccessUsersMobileCards session={session} model={model} />
      <AccessUsersDesktopTable session={session} model={model} />
    </section>
  );
};
