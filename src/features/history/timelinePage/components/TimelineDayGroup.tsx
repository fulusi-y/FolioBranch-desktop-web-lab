import React from 'react';
import type { TimelineEntryDTO } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { TimelineDayGroup as TimelineDayGroupData } from '../timelinePageModel';
import { TimelineEntryRow } from './TimelineEntryRow';

interface TimelineDayGroupProps {
  dayKey: string;
  group: TimelineDayGroupData;
  isEditorial: boolean;
  expandedMap: Record<string, boolean>;
  onToggleExpand: (key: string) => void;
  onInspect: (item: TimelineEntryDTO) => void;
  onOpenTarget: (item: TimelineEntryDTO) => void;
}

export const TimelineDayGroup: React.FC<TimelineDayGroupProps> = ({
  dayKey,
  group,
  isEditorial,
  expandedMap,
  onToggleExpand,
  onInspect,
  onOpenTarget,
}) => {
  return (
    <section
      id={`timeline-day-${dayKey}`}
      data-timeline-day={dayKey}
      className={cn(
        'scroll-mt-4 space-y-2.5',
        isEditorial && 'border-t border-[var(--color-border)] pt-4',
      )}
    >
      <div className="flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2.5">
          <h3
            className={cn(
              'text-[var(--color-text)]',
              isEditorial
                ? 'font-serif-editorial text-[19px] font-medium'
                : 'text-xs font-semibold'
            )}
          >
            {group.label}
          </h3>
          {group.added > 0 || group.removed > 0 ? (
            <span className="flex items-center gap-1.5 font-mono text-2xs tabular-nums">
              <span className="text-[var(--color-accent)]">+{group.added}</span>
              <span className="text-[var(--color-danger)]">-{group.removed}</span>
            </span>
          ) : null}
        </div>
        <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{group.items.length} 条</span>
      </div>

      <div
        className={cn(
          'divide-y divide-[var(--color-border-subtle)]',
          !isEditorial && 'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]'
        )}
      >
        {group.items.map((item) => {
          const rowKey = `${item.entryType}-${item.id}`;
          return (
            <TimelineEntryRow
              key={rowKey}
              item={item}
              isExpanded={Boolean(expandedMap[rowKey])}
              isEditorial={isEditorial}
              onToggleExpand={() => onToggleExpand(rowKey)}
              onInspect={() => onInspect(item)}
              onOpenTarget={() => onOpenTarget(item)}
            />
          );
        })}
      </div>
    </section>
  );
};
