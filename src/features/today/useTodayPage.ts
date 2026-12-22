import { useMemo, useState } from 'react';
import { useAppearance } from '../../appearance';
import type { TimelineEntryDTO } from '../../lib/gitkeep';
import {
  buildTodayActivityGroups,
  countTodayActivityLenses,
  filterTodayActivityGroups,
  greetingOfHour,
  selectRecentMemos,
  selectRecentNotes,
  todayDateHeader,
  type TodayActivityLens,
  type TodayPageProps,
} from './todayModel';
import { buildTodayPortalActions } from './todayPortalActions';

export function useTodayPage({
  notes,
  timeline,
  memoCount,
  noteCount,
  onCreateDraftNote,
  onOpenSpace,
}: TodayPageProps) {
  const [expandedEntries, setExpandedEntries] = useState<Record<string, boolean>>({});
  const [inspectedCommitId, setInspectedCommitId] = useState<string | null>(null);
  const [activityLens, setActivityLens] = useState<TodayActivityLens>('all');
  const { layout } = useAppearance();
  const isEditorial = layout === 'editorial';

  const now = new Date();
  const dateHeader = todayDateHeader(now);
  const greeting = greetingOfHour(now.getHours());

  const baseActivityGroups = useMemo(
    () => buildTodayActivityGroups(timeline),
    [timeline],
  );
  const activityLensCounts = useMemo(
    () => countTodayActivityLenses(baseActivityGroups),
    [baseActivityGroups],
  );
  const activityGroups = useMemo(
    () => filterTodayActivityGroups(baseActivityGroups, activityLens),
    [baseActivityGroups, activityLens],
  );
  const recentMemos = useMemo(() => selectRecentMemos(notes), [notes]);
  const recentNotes = useMemo(() => selectRecentNotes(notes), [notes]);

  const toggleExpand = (key: string) => {
    setExpandedEntries((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const openTimelineEntry = (entry: TimelineEntryDTO) => {
    if (entry.entryType !== 'commit') return;
    setInspectedCommitId(entry.id);
  };

  const portalActions = buildTodayPortalActions({
    memoCount,
    noteCount,
    timelineLength: timeline.length,
    onCreateDraftNote,
    onOpenSpace,
  });

  return {
    isEditorial,
    dateHeader,
    greeting,
    activityGroups,
    activityLens,
    activityLensCounts,
    setActivityLens: (lens: TodayActivityLens) => setActivityLens(lens),
    recentMemos,
    recentNotes,
    portalActions,
    expandedEntries,
    toggleExpand,
    openTimelineEntry,
    inspectedCommitId,
    closeCommitDiff: () => setInspectedCommitId(null),
  };
}

export type TodayPageState = ReturnType<typeof useTodayPage>;
