import React from 'react';
import type { TimelineEntryDTO } from '../../../../lib/gitkeep';
import type { TimelineDayGroup as TimelineDayGroupData } from '../timelinePageModel';
import { TimelineDayGroup } from './TimelineDayGroup';

interface TimelineStreamProps {
  grouped: Array<[string, TimelineDayGroupData]>;
  isEditorial: boolean;
  expandedMap: Record<string, boolean>;
  hasActiveFilter: boolean;
  resetFilters: () => void;
  onToggleExpand: (key: string) => void;
  onInspect: (item: TimelineEntryDTO) => void;
  onOpenTarget: (item: TimelineEntryDTO) => void;
}

export const TimelineStream: React.FC<TimelineStreamProps> = ({
  grouped,
  isEditorial,
  expandedMap,
  hasActiveFilter,
  resetFilters,
  onToggleExpand,
  onInspect,
  onOpenTarget,
}) => {
  if (grouped.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] px-6 py-14 text-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          {hasActiveFilter ? '没有匹配当前筛选条件的时间线记录。' : '暂无时间线记录，保存笔记或捕捉小记后将自动汇入此处。'}
        </p>
        {hasActiveFilter ? (
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 rounded-lg bg-[var(--color-text)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-inverse-text)] hover:opacity-90"
          >
            清空筛选条件
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {grouped.map(([dayKey, group]) => (
        <TimelineDayGroup
          key={dayKey}
          dayKey={dayKey}
          group={group}
          isEditorial={isEditorial}
          expandedMap={expandedMap}
          onToggleExpand={onToggleExpand}
          onInspect={onInspect}
          onOpenTarget={onOpenTarget}
        />
      ))}
    </div>
  );
};
