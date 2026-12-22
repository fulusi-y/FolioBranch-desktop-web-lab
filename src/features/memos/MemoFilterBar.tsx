import React from 'react';
import { Archive, Puzzle, Search } from 'lucide-react';
import { FilterChips } from '../../components/ui/FilterChips';
import { SearchField } from '../../components/ui/SearchField';
import { ToggleButton } from '../../components/ui/ToggleButton';
import { dispatchOpenSettings } from '../../hooks/usePrefs';
import {
  labelActiveClass,
  NOTE_COLORS,
  type LabelDTO,
} from '../../lib/gitkeep';
import { cn } from '../../lib/utils';
import type { MemoPageState } from './useMemoPage';

interface MemoFilterBarProps {
  picker: MemoPageState;
  labels: LabelDTO[];
}

export const MemoFilterBar: React.FC<MemoFilterBarProps> = ({ picker, labels }) => {
  const {
    selectedLabelIds,
    toggleLabelFilter,
    isEditorial,
    isEditorialChrome,
    searchQuery,
    setSearchQuery,
    colorFilter,
    setColorFilter,
    showArchived,
    setShowArchived,
    hasFilters,
    clearFilters,
  } = picker;

  return (
    <div
      className={cn(
        'flex flex-wrap justify-between gap-3 border-b border-[color-mix(in_srgb,var(--color-border)_65%,transparent)]',
        isEditorial ? 'items-end pb-2.5' : 'items-center pb-3'
      )}
    >
      <FilterChips
        ariaLabel="标签筛选"
        className="min-w-0"
        variant={isEditorialChrome ? 'underline' : 'pills'}
        onToggle={toggleLabelFilter}
        items={labels.map((label) => {
          const active = selectedLabelIds.includes(label.id);
          return {
            id: label.id,
            label: `#${label.name}`,
            active,
            activeClassName: !isEditorialChrome
              ? labelActiveClass(label.name)
              : undefined,
          };
        })}
      />
      {labels.length === 0 ? (
        <span className="pb-2 text-xs text-[var(--color-text-faint)]">还没有标签</span>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <SearchField
          className="w-36 sm:w-44"
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
          placeholder="筛选小记…"
          ariaLabel="筛选小记"
          variant={isEditorialChrome ? 'minimal' : 'boxed'}
          icon={<Search className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />}
        />

        <div className="flex items-center gap-1.5 px-1">
          {NOTE_COLORS.slice(1).map((c) => (
            <button
              key={c.id}
              type="button"
              title={`按颜色筛选：${c.label}`}
              aria-label={`按颜色筛选：${c.label}`}
              aria-pressed={colorFilter === c.id}
              onClick={() => setColorFilter((cur) => (cur === c.id ? null : c.id))}
              className={cn(
                'h-3 w-3 rounded-full transition-all hover:scale-110',
                c.dot,
                colorFilter === c.id
                  ? 'opacity-100 ring-2 ring-[var(--color-accent)] ring-offset-1 ring-offset-[var(--color-bg)]'
                  : 'opacity-80 hover:opacity-100'
              )}
            />
          ))}
        </div>

        <ToggleButton
          pressed={showArchived}
          onClick={() => setShowArchived((v) => !v)}
          variant={isEditorialChrome ? 'underline' : 'pill'}
          icon={<Archive className="h-3.5 w-3.5" />}
        >
          <span>已归档</span>
        </ToggleButton>

        <button
          type="button"
          onClick={() => dispatchOpenSettings('extensions')}
          title="配置或下载网页速记浏览器扩展与 MCP 接入"
          className={cn(
            'inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)] whitespace-nowrap',
            isEditorial
              ? 'h-[2.1rem] border-b border-transparent'
              : 'rounded-[var(--radius-md)] px-2 py-1 hover:bg-[color-mix(in_srgb,var(--color-text)_4.5%,transparent)]'
          )}
        >
          <Puzzle className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
          <span>网页扩展</span>
        </button>

        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-[var(--color-accent-strong)] hover:underline whitespace-nowrap"
          >
            清除筛选
          </button>
        ) : null}
      </div>
    </div>
  );
};
