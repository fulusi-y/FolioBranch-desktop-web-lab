import React from 'react';
import { cn } from '../../lib/utils';
import { TimelineBranches } from './timeline/TimelineBranches';
import { TimelineCommitList } from './timeline/TimelineCommitList';
import { TimelineHeader } from './timeline/TimelineHeader';
import {
  useTimeline,
  type TimelineProps,
} from './timeline/useTimeline';

export type { TimelineProps };

export const Timeline: React.FC<TimelineProps> = (props) => {
  const timeline = useTimeline(props);

  return (
    <aside
      className={cn(
        'flex h-full w-full shrink-0 flex-col border-l border-[var(--color-border)] sm:w-[360px]',
        timeline.isEditorial ? 'bg-[var(--color-bg)]' : 'bg-[var(--color-surface-muted)]'
      )}
    >
      <TimelineHeader timeline={timeline} />
      <TimelineBranches timeline={timeline} />
      <TimelineCommitList timeline={timeline} />
    </aside>
  );
};
