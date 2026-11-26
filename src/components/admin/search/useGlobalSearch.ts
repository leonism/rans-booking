import { useCallback, useEffect, useMemo, useState } from 'react';
import { searchAdminItems, type SearchGroup, type SearchItem } from '@/src/components/admin/search/searchIndex';

interface UseGlobalSearchArgs {
  items: SearchItem[];
  limitPerGroup?: number;
  onSelect: (item: SearchItem) => void;
}

export function useGlobalSearch({ items, limitPerGroup = 8, onSelect }: UseGlobalSearchArgs) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const groups = useMemo(() => {
    const q = query.trim();
    if (!q) return [] as SearchGroup[];
    return searchAdminItems(items, q, limitPerGroup);
  }, [items, query, limitPerGroup]);

  const flatItems = useMemo(() => groups.flatMap((group) => group.items), [groups]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, []);

  const openPalette = useCallback(() => {
    setOpen(true);
  }, []);

  const toggle = useCallback(() => {
    setOpen((prev) => {
      if (prev) {
        setQuery('');
        setActiveIndex(0);
      }
      return !prev;
    });
  }, []);

  const moveActive = useCallback(
    (direction: 1 | -1) => {
      setActiveIndex((prev) => {
        if (flatItems.length === 0) return 0;
        const next = prev + direction;
        if (next < 0) return flatItems.length - 1;
        if (next >= flatItems.length) return 0;
        return next;
      });
    },
    [flatItems.length]
  );

  const selectActive = useCallback(() => {
    const item = flatItems[activeIndex];
    if (!item) return;
    if (item.kind === 'action' && item.disabled) return;
    onSelect(item);
    close();
  }, [flatItems, activeIndex, onSelect, close]);

  const selectItem = useCallback(
    (item: SearchItem) => {
      if (item.kind === 'action' && item.disabled) return;
      onSelect(item);
      close();
    },
    [onSelect, close]
  );

  return {
    open,
    setOpen,
    openPalette,
    close,
    toggle,
    query,
    setQuery,
    groups,
    flatItems,
    activeIndex,
    setActiveIndex,
    moveActive,
    selectActive,
    selectItem
  };
}
