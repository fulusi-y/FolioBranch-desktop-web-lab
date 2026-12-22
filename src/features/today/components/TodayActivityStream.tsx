import React from 'react';
import { ChevronRight } from 'lucide-react';
import { FilterChips } from '../../../components/ui/FilterChips';
import type { TimelineEntryDTO } from '../../../lib/gitkeep';
import {
  TODAY_ACTIVITY_LENS_HINT,
  TODAY_ACTIVITY_LENS_LABEL,
  TODAY_ACTIVITY_LENS_ORDER,
  type TodayActivityGroup,
  type TodayActivityLens,
  type TodayActivityLensCounts,
} from '../todayModel';
import { TodayActivityRow } from './TodayActivityRow';

interface TodayActivityStreamProps {
  groups: TodayActivityGroup[];
  activityLens: TodayActivityLens;
  lensCounts: TodayActivityLensCounts;
  isEditorial: boolean;
  onLensChange: (lens: TodayActivityLens) => void;
  expandedEntries: Record<string, boolean>;
  onToggleExpand: (key: string) => void;
  onOpenEntry: (entry: TimelineEntryDTO) => void;
  onOpenTimeline: () => void;
}

export const TodayActivityStream: React.FC<TodayActivityStreamProps> = ({
  groups,
  activityLens,
  lensCounts,
  isEditorial,
  onLensChange,
  expandedEntries,
  onToggleExpand,
  onOpenEntry,
  onOpenTimeline,
}) => {
  return (
    <section
      data-today-activity
      data-today-activity-lens={activityLens}
      className="lg:col-span-7 min-w-0 space-y-4"
    >
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">今日动态</h2>
          <span className="text-2xs text-[var(--color-text-faint)]">近期提交与整理脉搏</span>
        </div>
        <button
          type="button"
          onClick={onOpenTimeline}
          className="inline-flex items-center gap-0.5 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-accent-strong)] dark:hover:text-[var(--color-accent)]"
        >
          <span>全部时间线</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {lensCounts.all > 0 ? (
        <div className="-mx-1 min-w-0 max-w-full overflow-x-auto px-1 pb-0.5">
          <FilterChips
            ariaLabel="今日动态类型"
            variant={isEditorial ? 'underline' : 'segmented'}
            items={TODAY_ACTIVITY_LENS_ORDER.map((lens) => ({
              id: lens,
              active: activityLens === lens,
              title: TODAY_ACTIVITY_LENS_HINT[lens],
              label: (
                <>
                  <span>{TODAY_ACTIVITY_LENS_LABEL[lens]}</span>
                  <span className="text-2xs font-normal text-[var(--color-text-faint)] tabular-nums">
                    {lensCounts[lens]}
                  </span>
                </>
              ),
            }))}
            onToggle={(id) => onLensChange(id as TodayActivityLens)}
          />
        </div>
      ) : null}

      {lensCounts.all === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-strong)] px-6 py-10 text-center">
          <p className="text-xs text-[var(--color-text-faint)]">暂无版本提交或整理动态，在上方随手记一句开始吧。</p>
        </div>
      ) : groups.length === 0 ? (
        <div
          data-today-activity-empty={activityLens}
          className="rounded-2xl border border-dashed border-[var(--color-border-strong)] px-6 py-8 text-center"
        >
          <p className="text-xs text-[var(--color-text-faint)]">
            当前视图暂无{TODAY_ACTIVITY_LENS_LABEL[activityLens]}记录。
          </p>
          <button
            type="button"
            onClick={() => onLensChange('all')}
            className="mt-2.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1 text-2xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent-strong)]"
          >
            查看全部动态
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map((group) => (
            <div key={group.key} data-today-activity-group={group.key} className="space-y-3">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="font-semibold text-[var(--color-text)]">{group.label}</span>
                <span className="text-[var(--color-text-faint)] tabular-nums">{group.items.length} 条记录</span>
                {group.added > 0 || group.removed > 0 ? (
                  <span className="flex items-center gap-1.5 font-mono text-2xs tabular-nums">
                    <span className="text-[var(--color-accent)]">+{group.added}</span>
                    <span className="text-[var(--color-danger)]">-{group.removed}</span>
                  </span>
                ) : null}
              </div>

              <div className="relative space-y-2.5 pl-5 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-[var(--color-border)] dark:before:bg-[var(--color-border)]">
                {group.items.slice(0, 10).map((entry) => {
                  const rowKey = `${entry.entryType}-${entry.id}`;
                  return (
                    <TodayActivityRow
                      key={rowKey}
                      entry={entry}
                      isExpanded={Boolean(expandedEntries[rowKey])}
                      onToggleExpand={() => onToggleExpand(rowKey)}
                      onOpenEntry={onOpenEntry}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
