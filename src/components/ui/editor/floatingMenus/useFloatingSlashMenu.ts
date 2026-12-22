import { useEffect, useMemo, useRef, useState } from 'react';
import { noteColorOf } from '../../../../lib/gitkeep';
import type { InsertCommand, InsertCommandGroup } from '../insertCommands';
import type { FloatingSlashMenuProps } from './floatingMenuTypes';
import {
  computePopupPlacement,
  scrollChildIntoContainer,
} from './popupPlacement';

export function useFloatingSlashMenu({
  items,
  selectedIndex,
  coords,
  query,
  variant = 'palette',
  recentIds = [],
  surfaceColor,
  compact = false,
  bounds,
  popupRef,
  isKeyboardNavRef,
  onSelect,
  onHover,
  onBrowseAll,
}: FloatingSlashMenuProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const colorDef = noteColorOf(surfaceColor);
  const isQuick = variant === 'quick';
  const isCapture = variant === 'capture';
  const isFlat = isQuick || isCapture;
  const trimmedQuery = query.trim();
  const isSearching = !isFlat && Boolean(trimmedQuery);
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(pointer: coarse)');
    const update = () => setCoarsePointer(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${selectedIndex}"]`) ?? null;
    scrollChildIntoContainer(listRef.current, el);
  }, [selectedIndex]);

  const menuWidth = isCapture ? 288 : 320;
  const { containerStyle, listMaxHeight } = computePopupPlacement(
    coords,
    menuWidth,
    isCapture ? 168 : isQuick ? 296 : 300,
    isCapture ? 36 : isQuick ? 96 : 64,
    bounds,
  );

  const recentEntries = useMemo(() => {
    if (isFlat || isSearching || recentIds.length === 0) return [];
    const ids = new Set(recentIds);
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => ids.has(item.id));
  }, [isFlat, isSearching, recentIds, items]);

  const flatEntries = useMemo(
    () => items.map((item, idx) => ({ item, idx })),
    [items],
  );

  const restEntries = useMemo(() => {
    if (isFlat || isSearching) return flatEntries;
    const recentSet = new Set(recentEntries.map(({ item }) => item.id));
    return flatEntries.filter(({ item }) => !recentSet.has(item.id));
  }, [flatEntries, isFlat, isSearching, recentEntries]);

  const grouped = useMemo(() => {
    if (isFlat || isSearching) return [];
    const groups: {
      group: InsertCommandGroup;
      entries: { item: InsertCommand; idx: number }[];
    }[] = [];
    for (const entry of restEntries) {
      let bucket = groups.find((group) => group.group === entry.item.group);
      if (!bucket) {
        bucket = { group: entry.item.group, entries: [] };
        groups.push(bucket);
      }
      bucket.entries.push(entry);
    }
    return groups;
  }, [isFlat, isSearching, restEntries]);

  const showDescription = !isCapture;
  const denseRows = isCapture || (isQuick && compact);
  const emptyHints = isCapture
    ? '试试：待办、列表、引用、图片'
    : isQuick
      ? '试试：标题、待办、图片'
      : '试试：标题、待办、表格';

  return {
    items,
    selectedIndex,
    coords,
    query,
    recentIds,
    compact,
    popupRef,
    isKeyboardNavRef,
    onSelect,
    onHover,
    onBrowseAll,
    listRef,
    colorDef,
    isQuick,
    isCapture,
    isFlat,
    trimmedQuery,
    isSearching,
    coarsePointer,
    setCoarsePointer,
    menuWidth,
    containerStyle,
    listMaxHeight,
    recentEntries,
    flatEntries,
    restEntries,
    grouped,
    showDescription,
    denseRows,
    emptyHints,
  };
}

export type FloatingSlashMenuState = ReturnType<typeof useFloatingSlashMenu>;
