import { useMemo, useState } from 'react';
import { useAppearance } from '../../../appearance';
import type { TimelineEntryDTO } from '../../../lib/gitkeep';
import {
  countTimelineCategories,
  filterTimelineBaseEntries,
  filterTimelineByCategory,
  groupTimelineByDay,
  groupTimelineByMonth,
  summarizeTimelineEntries,
  type ActionFilter,
  type ScopeFilter,
  type TimeRangeFilter,
  type TimelinePageProps,
} from './timelinePageModel';

export function useTimelinePage({
  entries,
  onOpenNote,
  onOpenMemoById,
}: TimelinePageProps) {
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<ActionFilter>('all');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>('all');
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [inspectedCommitId, setInspectedCommitId] = useState<string | null>(null);
  const { layout, chrome } = useAppearance();
  const isEditorial = layout === 'editorial';
  const isEditorialChrome = chrome === 'editorial';

  // Pre-filter by scope, time range & query so action-category counts stay accurate
  const baseMatched = useMemo(
    () => filterTimelineBaseEntries(entries, { query, scopeFilter, timeRange }),
    [entries, query, scopeFilter, timeRange],
  );

  const categoryCounts = useMemo(
    () => countTimelineCategories(baseMatched),
    [baseMatched],
  );

  const filtered = useMemo(
    () => filterTimelineByCategory(baseMatched, actionFilter),
    [baseMatched, actionFilter],
  );

  const totalStats = useMemo(
    () => summarizeTimelineEntries(filtered),
    [filtered],
  );

  const grouped = useMemo(() => groupTimelineByDay(filtered), [filtered]);
  const monthGroups = useMemo(() => groupTimelineByMonth(grouped), [grouped]);

  const hasActiveFilter =
    query.trim().length > 0 || actionFilter !== 'all' || scopeFilter !== 'all' || timeRange !== 'all';

  const resetFilters = () => {
    setQuery('');
    setActionFilter('all');
    setScopeFilter('all');
    setTimeRange('all');
  };

  const toggleExpand = (key: string) => {
    setExpandedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const openEntryTarget = (item: TimelineEntryDTO) => {
    const isCommit = item.entryType === 'commit';
    const clickable =
      (isCommit && item.noteId && !item.noteDeleted) ||
      (!isCommit && item.noteId && item.noteExists);
    if (!clickable || !item.noteId) return;
    if ((isCommit && item.noteType === 'memo') || (!isCommit && item.noteType === 'memo')) {
      onOpenMemoById(item.noteId);
    } else {
      onOpenNote(item.noteId, false);
    }
  };

  const handleRowInspect = (item: TimelineEntryDTO) => {
    if (item.entryType === 'commit') {
      setInspectedCommitId(item.id);
    }
  };

  return {
    isEditorial,
    isEditorialChrome,
    query,
    setQuery,
    actionFilter,
    setActionFilter,
    scopeFilter,
    setScopeFilter,
    timeRange,
    setTimeRange,
    expandedMap,
    toggleExpand,
    categoryCounts,
    totalStats,
    grouped,
    monthGroups,
    hasActiveFilter,
    resetFilters,
    openEntryTarget,
    handleRowInspect,
    inspectedCommitId,
    closeInspector: () => setInspectedCommitId(null),
  };
}

export type TimelinePageState = ReturnType<typeof useTimelinePage>;
