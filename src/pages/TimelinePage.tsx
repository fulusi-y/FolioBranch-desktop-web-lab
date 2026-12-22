import React from 'react';
import { CommitDiffDialog } from '../features/history/CommitDiffDialog';
import { TimelineMonthIndex } from '../features/history/timelinePage/components/TimelineMonthIndex';
import { TimelinePageHeader } from '../features/history/timelinePage/components/TimelinePageHeader';
import { TimelineStream } from '../features/history/timelinePage/components/TimelineStream';
import type { TimelinePageProps } from '../features/history/timelinePage/timelinePageModel';
import { useTimelineMonthNavigation } from '../features/history/timelinePage/useTimelineMonthNavigation';
import { useTimelinePage } from '../features/history/timelinePage/useTimelinePage';
import { cn } from '../lib/utils';

export type { TimelinePageProps };

export const TimelinePage: React.FC<TimelinePageProps> = (props) => {
  const { onOpenNote, onOpenMemoById } = props;
  const timeline = useTimelinePage(props);
  const monthNav = useTimelineMonthNavigation(timeline.monthGroups);

  const stream = (
    <TimelineStream
      grouped={timeline.grouped}
      isEditorial={timeline.isEditorial}
      expandedMap={timeline.expandedMap}
      hasActiveFilter={timeline.hasActiveFilter}
      resetFilters={timeline.resetFilters}
      onToggleExpand={timeline.toggleExpand}
      onInspect={timeline.handleRowInspect}
      onOpenTarget={timeline.openEntryTarget}
    />
  );

  return (
    <div
      ref={monthNav.scrollRef}
      data-testid="timeline-page"
      className="h-full overflow-y-auto bg-transparent"
    >
      <div
        className={cn(
          'mx-auto max-w-5xl space-y-6 px-6 py-7 pb-16',
          timeline.isEditorial && 'max-w-6xl',
        )}
      >
        <TimelinePageHeader
          totalStats={timeline.totalStats}
          query={timeline.query}
          setQuery={timeline.setQuery}
          isEditorialChrome={timeline.isEditorialChrome}
          actionFilter={timeline.actionFilter}
          setActionFilter={timeline.setActionFilter}
          categoryCounts={timeline.categoryCounts}
          scopeFilter={timeline.scopeFilter}
          setScopeFilter={timeline.setScopeFilter}
          timeRange={timeline.timeRange}
          setTimeRange={timeline.setTimeRange}
          hasActiveFilter={timeline.hasActiveFilter}
          resetFilters={timeline.resetFilters}
        />

        {/* Month ledger index + filtered timeline stream */}
        {timeline.monthGroups.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[13.5rem_minmax(0,1fr)] xl:items-start xl:gap-7">
            <TimelineMonthIndex
              groups={timeline.monthGroups}
              activeMonth={monthNav.activeMonth}
              onSelect={monthNav.selectMonth}
              isEditorial={timeline.isEditorial}
            />
            <div className="min-w-0">{stream}</div>
          </div>
        ) : (
          stream
        )}
      </div>

      {/* In-Place Commit Diff & Snapshot Inspector Dialog */}
      <CommitDiffDialog
        commitId={timeline.inspectedCommitId}
        onClose={timeline.closeInspector}
        onOpenNote={onOpenNote}
        onOpenMemoById={onOpenMemoById}
      />
    </div>
  );
};
