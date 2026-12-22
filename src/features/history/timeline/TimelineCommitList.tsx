import React from 'react';
import { TimelineCommitItem } from './TimelineCommitItem';
import type { TimelineState } from './useTimeline';

interface TimelineCommitListProps {
  timeline: TimelineState;
}

export const TimelineCommitList: React.FC<TimelineCommitListProps> = ({ timeline }) => {
  const { detail } = timeline;

  return (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
      {detail.commits.map((commit, idx) => (
        <TimelineCommitItem key={commit.id} commit={commit} idx={idx} timeline={timeline} />
      ))}
    </div>
  );
};
