import { useEffect, useMemo, useState } from 'react';
import { useAppearance } from '../../appearance';
import { filterMemos, splitMemoColumns, type MemoPageProps } from './memoPageModel';

export function useMemoPage({
  memos,
  archivedMemos,
  presetLabelId,
  onClearPreset,
}: Pick<MemoPageProps, 'memos' | 'archivedMemos' | 'presetLabelId' | 'onClearPreset'>) {
  const [selectedLabelIds, setSelectedLabelIds] = useState<string[]>([]);
  const [colorFilter, setColorFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const { layout, chrome } = useAppearance();
  const isEditorial = layout === 'editorial';
  const isEditorialChrome = chrome === 'editorial';

  useEffect(() => {
    if (presetLabelId) {
      setSelectedLabelIds([presetLabelId]);
      onClearPreset?.();
    }
  }, [presetLabelId, onClearPreset]);

  const sourceList = showArchived ? archivedMemos : memos;

  const filtered = useMemo(
    () => filterMemos(sourceList, { colorFilter, selectedLabelIds, searchQuery }),
    [sourceList, colorFilter, selectedLabelIds, searchQuery],
  );

  const toggleLabelFilter = (id: string) => {
    setSelectedLabelIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const hasFilters = selectedLabelIds.length > 0 || Boolean(colorFilter) || Boolean(searchQuery.trim());

  const clearFilters = () => {
    setSelectedLabelIds([]);
    setColorFilter(null);
    setSearchQuery('');
  };

  const folioColumns = splitMemoColumns(filtered);

  return {
    selectedLabelIds,
    colorFilter,
    setColorFilter,
    searchQuery,
    setSearchQuery,
    showArchived,
    setShowArchived,
    isEditorial,
    isEditorialChrome,
    filtered,
    folioColumns,
    toggleLabelFilter,
    hasFilters,
    clearFilters,
  };
}

export type MemoPageState = ReturnType<typeof useMemoPage>;
