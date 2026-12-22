import React from 'react';
import { FilterChips } from '../../../components/ui/FilterChips';
import { labelActiveClass, NOTE_COLORS, type LabelDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { NotesBrowserState } from '../useNotesBrowser';

interface NotesFilterBarProps {
  browser: NotesBrowserState;
  labels: LabelDTO[];
}

export const NotesFilterBar: React.FC<NotesFilterBarProps> = ({ browser, labels }) => {
  const {
    isEditorialChrome,
    selectedLabelIds,
    toggleLabelFilter,
    colorFilter,
    setColorFilter,
    hasFilters,
    clearFilters,
  } = browser;

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)]/60 pt-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <FilterChips
          ariaLabel="标签筛选"
          className="max-w-full flex-wrap"
          variant={isEditorialChrome ? 'underline' : 'segmented'}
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
          <span className="text-xs text-[var(--color-text-faint)]">还没有标签</span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 px-0.5" role="group" aria-label="颜色筛选">
          {NOTE_COLORS.slice(1).map((color) => (
            <button
              key={color.id}
              type="button"
              title={`按颜色筛选：${color.label}`}
              aria-label={`按颜色筛选：${color.label}`}
              aria-pressed={colorFilter === color.id}
              onClick={() =>
                setColorFilter((current) =>
                  current === color.id ? null : color.id
                )
              }
              className={cn(
                'h-4 w-4 rounded-full transition-transform hover:scale-110',
                color.dot,
                colorFilter === color.id &&
                  'ring-2 ring-[var(--color-highlight)] ring-offset-1'
              )}
            />
          ))}
        </div>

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
