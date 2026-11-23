import React from 'react';
import { Plus } from 'lucide-react';
import { Skeleton } from '@/src/components/ui/skeleton';

interface AdminFabProps {
  ready: boolean;
  onClick: () => void;
}

/**
 * Floating manual-booking action for the whole dashboard. Shows a skeleton
 * while admin data is still loading.
 */
export const AdminFab: React.FC<AdminFabProps> = ({ ready, onClick }) => {
  if (!ready) {
    return (
      <Skeleton
        className="fixed right-4 z-30 hidden h-14 w-14 rounded-full sm:right-6 md:bottom-safe-fab md:block"
        aria-label="Memuat aksi reservasi"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Tambah reservasi manual"
      aria-keyshortcuts="N"
      title="Tambah reservasi manual (N)"
      className="fixed right-4 z-30 hidden h-14 w-14 items-center justify-center rounded-full bg-brand-primary text-white shadow-fab ring-1 ring-white/20 transition-[transform,background-color,box-shadow] duration-150 hover:bg-brand-dark hover:shadow-fab-hover active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary sm:right-6 md:bottom-safe-fab md:flex motion-reduce:transition-none"
    >
      <Plus className="h-6 w-6" aria-hidden="true" />
    </button>
  );
};
