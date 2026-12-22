import React from 'react';
import { cn } from '../../../../lib/utils';
import type { TimelineMonthGroup } from '../timelinePageModel';

interface TimelineMonthIndexProps {
  groups: TimelineMonthGroup[];
  activeMonth: string | null;
  onSelect: (monthKey: string) => void;
  isEditorial: boolean;
}

export const TimelineMonthIndex: React.FC<TimelineMonthIndexProps> = ({
  groups,
  activeMonth,
  onSelect,
  isEditorial,
}) => (
  <aside
    aria-label="时间线月份索引"
    className="min-w-0 xl:sticky xl:top-0 xl:z-10 xl:max-h-[calc(100vh-2rem)] xl:self-start xl:overflow-y-auto xl:pr-1"
  >
    <div className="hidden items-baseline justify-between gap-2 xl:flex">
      <span className="text-2xs font-medium uppercase tracking-[0.12em] text-[var(--color-text-faint)]">
        归档索引
      </span>
      <span className="font-mono text-2xs text-[var(--color-text-faint)]">
        {groups.length} 个月
      </span>
    </div>
    <nav
      aria-label="按月份定位时间线"
      className="mt-2 flex gap-1.5 overflow-x-auto pb-1 xl:mt-1 xl:grid xl:gap-1 xl:overflow-visible xl:pb-0"
    >
      {groups.map((group, index) => {
        const active = group.key === activeMonth;
        return (
          <button
            key={group.key}
            type="button"
            data-timeline-month={group.key}
            aria-current={active ? 'true' : undefined}
            onClick={() => onSelect(group.key)}
            className="timeline-month-tab min-w-[8.75rem] xl:min-w-0"
          >
            <span className="flex items-baseline justify-between gap-2">
              <span
                className={cn(
                  'font-serif-editorial leading-none text-[var(--color-text)]',
                  isEditorial ? 'text-[19px] font-medium' : 'text-base font-semibold',
                )}
              >
                {String(group.monthNumber).padStart(2, '0')} 月
              </span>
              <span className="font-mono text-2xs text-[var(--color-text-faint)]">
                {group.year}
              </span>
            </span>
            <span className="mt-1.5 flex items-center justify-between gap-2 text-2xs text-[var(--color-text-muted)]">
              <span>
                {String(index + 1).padStart(2, '0')} · {group.count} 条
              </span>
              {group.added > 0 || group.removed > 0 ? (
                <span className="font-mono tabular-nums">
                  <span className="text-[var(--color-accent-strong)]">+{group.added}</span>{' '}
                  <span className="text-[var(--color-danger)]">-{group.removed}</span>
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </nav>
  </aside>
);
