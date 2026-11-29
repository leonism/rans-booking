import { useId, useState } from 'react';
import type { SystemConfig, VisitPurposeOption } from '@/src/types/booking';
import { normalizeVisitPurposes } from '@/src/data/mockDatabase';
import { useUndoAction } from '@/src/hooks/useUndoAction';
import { makeUniqueId } from '@/src/components/admin/config/blockers/shared';

interface Args {
  localConfig: SystemConfig;
  setLocalConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  defaultOpen?: boolean;
}

export function useVisitPurposesSection({ localConfig, setLocalConfig, defaultOpen = true }: Args) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId();
  const [confirmRemoveIndex, setConfirmRemoveIndex] = useState<number | null>(null);
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();
  const purposes = normalizeVisitPurposes(localConfig.visitPurposes);

  const handleAdd = () => {
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      const existing = new Set(current.map((p) => p.id));
      const id = makeUniqueId('tujuan-baru', existing);
      return { ...prev, visitPurposes: [...current, { id, label: 'Tujuan Baru', description: '' }] };
    });
  };

  const handleChange = (index: number, patch: Partial<VisitPurposeOption>) => {
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      const next = current.map((p, i) => (i === index ? { ...p, ...patch } : p));
      return { ...prev, visitPurposes: next };
    });
  };

  const handleRemove = (index: number) => {
    const removed = purposes[index];
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      if (current.length <= 1) return prev;
      return { ...prev, visitPurposes: current.filter((_, i) => i !== index) };
    });
    if (removed) {
      showUndoAction(`Tujuan "${removed.label || removed.id}" dihapus.`, () => {
        setLocalConfig((prev) => {
          const current = normalizeVisitPurposes(prev.visitPurposes);
          if (current.some((p) => p.id === removed.id)) return prev;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, removed);
          return { ...prev, visitPurposes: restored };
        });
      });
    }
  };

  const requestRemove = (index: number) => { if (purposes.length > 1) setConfirmRemoveIndex(index); };

  return {
    open, setOpen, contentId, confirmRemoveIndex, setConfirmRemoveIndex,
    undoAction, showUndoAction, dismissUndoAction, handleUndoAction,
    purposes, handleAdd, handleChange, handleRemove, requestRemove
  };
}
