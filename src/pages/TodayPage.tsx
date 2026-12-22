import React from 'react';
import { CommitDiffDialog } from '../features/history/CommitDiffDialog';
import { TodayActivityStream } from '../features/today/components/TodayActivityStream';
import { TodayContinuePanel } from '../features/today/components/TodayContinuePanel';
import { TodayIntro } from '../features/today/components/TodayIntro';
import { TodayPortalGrid } from '../features/today/components/TodayPortalGrid';
import { TodaySubHeader } from '../features/today/components/TodaySubHeader';
import type { TodayPageProps } from '../features/today/todayModel';
import { useTodayPage } from '../features/today/useTodayPage';

export type { TodayPageProps };

export const TodayPage: React.FC<TodayPageProps> = (props) => {
  const {
    isLaunchpad,
    notes,
    labels,
    onOpenMemo,
    onOpenNote,
    onCreateDraftNote,
    onPromotedNote,
    onOpenSpace,
    onOpenLabel,
    readOnly = false,
  } = props;
  const today = useTodayPage(props);

  return (
    <div className="h-full overflow-y-auto bg-transparent" data-testid="today-page">
      {/* Subtle Context Sub-Header */}
      <TodaySubHeader
        dateHeader={today.dateHeader}
        isLaunchpad={isLaunchpad}
        readOnly={readOnly}
        onCreateDraftNote={onCreateDraftNote}
      />

      <div className="mx-auto max-w-5xl space-y-8 px-6 py-8 pb-16">
        <TodayIntro
          greeting={today.greeting}
          readOnly={readOnly}
          labels={labels}
          onPromotedNote={onPromotedNote}
        />

        {/* 4 Spatial Portal Cards (rendered when shell has no global sidebar) */}
        {isLaunchpad ? (
          <TodayPortalGrid actions={today.portalActions} isEditorial={today.isEditorial} />
        ) : null}

        {/* Two-Column Editorial Activity Pulse + Continue Writing */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 cols: Git Pulse Activity Stream */}
          <TodayActivityStream
            groups={today.activityGroups}
            activityLens={today.activityLens}
            lensCounts={today.activityLensCounts}
            isEditorial={today.isEditorial}
            onLensChange={today.setActivityLens}
            expandedEntries={today.expandedEntries}
            onToggleExpand={today.toggleExpand}
            onOpenEntry={today.openTimelineEntry}
            onOpenTimeline={() => onOpenSpace('timeline')}
          />

          {/* Right 5 cols: Continue Writing */}
          <TodayContinuePanel
            recentMemos={today.recentMemos}
            recentNotes={today.recentNotes}
            labels={labels}
            isLaunchpad={isLaunchpad}
            onOpenMemo={onOpenMemo}
            onOpenNote={onOpenNote}
            onOpenSpace={onOpenSpace}
            onOpenLabel={onOpenLabel}
          />
        </div>
      </div>

      <CommitDiffDialog
        commitId={today.inspectedCommitId}
        onClose={today.closeCommitDiff}
        onOpenNote={onOpenNote}
        onOpenMemoById={(id) => {
          const found = notes.find((n) => n.id === id);
          if (found) onOpenMemo(found);
        }}
      />
    </div>
  );
};
