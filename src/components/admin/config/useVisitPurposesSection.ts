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
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => {
    const initial = normalizeVisitPurposes(localConfig.visitPurposes);
    return new Set(initial.slice(1).map((p) => p.id));
  });
  const { undoAction, showUndoAction, dismissUndoAction, handleUndoAction } = useUndoAction();
  const purposes = normalizeVisitPurposes(localConfig.visitPurposes);

  const toggleCollapsed = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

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

  const togglePublished = (index: number) => {
    const purpose = purposes[index];
    if (!purpose) return;
    handleChange(index, { isPublished: purpose.isPublished === false });
  };

  const movePurpose = (fromIndex: number, toIndex: number) => {
    setLocalConfig((prev) => {
      const current = normalizeVisitPurposes(prev.visitPurposes);
      if (
        fromIndex < 0 || fromIndex >= current.length ||
        toIndex < 0 || toIndex >= current.length ||
        fromIndex === toIndex
      ) return prev;
      const next = [...current];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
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
    collapsedIds, toggleCollapsed, togglePublished, movePurpose,
    undoAction, showUndoAction, dismissUndoAction, handleUndoAction,
    purposes, handleAdd, handleChange, handleRemove, requestRemove
  };
}
