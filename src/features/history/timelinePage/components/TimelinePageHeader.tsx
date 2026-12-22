import React from 'react';
import { Search } from 'lucide-react';
import { SearchField } from '../../../../components/ui/SearchField';
import { Tabs } from '../../../../components/ui/Tabs';
import type {
  ActionFilter,
  ScopeFilter,
  TimeRangeFilter,
} from '../timelinePageModel';

interface TimelinePageHeaderProps {
  totalStats: { count: number; added: number; removed: number };
  query: string;
  setQuery: (value: string) => void;
  isEditorialChrome: boolean;
  actionFilter: ActionFilter;
  setActionFilter: (value: ActionFilter) => void;
  categoryCounts: Record<ActionFilter, number>;
  scopeFilter: ScopeFilter;
  setScopeFilter: (value: ScopeFilter) => void;
  timeRange: TimeRangeFilter;
  setTimeRange: (value: TimeRangeFilter) => void;
  hasActiveFilter: boolean;
  resetFilters: () => void;
}

export const TimelinePageHeader: React.FC<TimelinePageHeaderProps> = ({
  totalStats,
  query,
  setQuery,
  isEditorialChrome,
  actionFilter,
  setActionFilter,
  categoryCounts,
  scopeFilter,
  setScopeFilter,
  timeRange,
  setTimeRange,
  hasActiveFilter,
  resetFilters,
}) => {
  return (
    <>
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div className="min-w-0">
          <h2 className="folio-page-title font-serif-editorial text-2xl font-semibold tracking-tight text-[var(--color-text)]">
            全局时间线
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
            保存即提交。跨目录聚合全部笔记、小记的版本提交与工作区整理记录，按语义动作与关键词随时回溯。
          </p>
        </div>

        <div className="flex items-center gap-2.5 text-xs text-[var(--color-text-muted)] tabular-nums whitespace-nowrap">
          <span>共 {totalStats.count} 条记录</span>
          {totalStats.added > 0 || totalStats.removed > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-2xs">
                <span className="text-[var(--color-accent)]">+{totalStats.added}</span>
                {' / '}
                <span className="text-[var(--color-danger)]">-{totalStats.removed}</span> 行
              </span>
            </>
          ) : null}
        </div>
      </header>

      {/* Search + Multi-Dimensional Filter Controls */}
      <section className="space-y-3">
        {/* Search Input */}
        <SearchField
          className="w-full"
          size="lg"
          value={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
          placeholder="搜索文档标题、文件夹路径、#标签、提交说明、哈希或正文片段…"
          ariaLabel="搜索时间线"
          variant={isEditorialChrome ? 'minimal' : 'boxed'}
          inputClassName="text-sm"
          icon={<Search className="pointer-events-none h-4 w-4 shrink-0 text-[var(--color-text-faint)]" />}
        />

        {/* Filter Segments Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Action Category Filter — scrolls horizontally instead of widening narrow pages */}
          <div className="min-w-0 max-w-full overflow-x-auto py-0.5">
            <Tabs
              ariaLabel="动作类型"
              variant={isEditorialChrome ? 'underline' : 'segmented'}
              value={actionFilter}
              onChange={(id) => setActionFilter(id as ActionFilter)}
              items={[
                { id: 'all', label: '全部动作' },
                { id: 'create', label: '新增' },
                { id: 'edit', label: '修改' },
                { id: 'organize', label: '整理' },
                { id: 'delete', label: '删除与恢复' },
              ].map((tab) => ({
                id: tab.id,
                label: (
                  <>
                    <span>{tab.label}</span>
                    <span className="text-2xs font-normal text-[var(--color-text-faint)] tabular-nums">
                      {categoryCounts[tab.id as keyof typeof categoryCounts]}
                    </span>
                  </>
                ),
              }))}
            />
          </div>

          {/* Right Filters: Document Scope + Time Range */}
          <div className="flex flex-wrap items-center gap-2">
            <Tabs
              ariaLabel="文档类型"
              variant={isEditorialChrome ? 'underline' : 'segmented'}
              value={scopeFilter}
              onChange={(id) => setScopeFilter(id as ScopeFilter)}
              items={[
                { id: 'all', label: '全部类型' },
                { id: 'note', label: '笔记' },
                { id: 'memo', label: '小记' },
                { id: 'event', label: '结构' },
              ]}
            />

            <Tabs
              ariaLabel="时间范围"
              variant={isEditorialChrome ? 'underline' : 'segmented'}
              value={timeRange}
              onChange={(id) => setTimeRange(id as TimeRangeFilter)}
              items={[
                { id: 'all', label: '全部' },
                { id: 'today', label: '今天' },
                { id: '7d', label: '近 7 天' },
                { id: '30d', label: '近 30 天' },
              ]}
            />

            {hasActiveFilter ? (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-[var(--color-accent-strong)] hover:underline whitespace-nowrap px-1"
              >
                重置筛选
              </button>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
};
