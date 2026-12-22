import React from 'react';
import {
  ChevronDown,
  FileText,
  GitCommitHorizontal,
  StickyNote,
} from 'lucide-react';
import {
  stripCommitPrefix,
  timeAgo,
  type TimelineEntryDTO,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';

interface TodayActivityRowProps {
  entry: TimelineEntryDTO;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onOpenEntry: (entry: TimelineEntryDTO) => void;
}

export const TodayActivityRow: React.FC<TodayActivityRowProps> = ({
  entry,
  isExpanded,
  onToggleExpand,
  onOpenEntry,
}) => {
  const canOpen = entry.entryType === 'commit' && Boolean(entry.noteId) && !entry.noteDeleted;
  const dotColor =
    entry.entryType === 'event'
      ? 'bg-[var(--color-text-faint)]'
      : entry.noteType === 'memo'
        ? 'bg-[var(--color-highlight)]'
        : 'bg-[var(--color-accent)]';

  return (
    <div
      className="relative"
      data-today-entry-row
      data-today-entry-kind={
        entry.entryType === 'event' ? 'event' : entry.noteType === 'memo' ? 'memo' : 'note'
      }
    >
      <span
        className={cn(
          'absolute -left-5 top-3.5 h-2.5 w-2.5 rounded-full ring-4 ring-[var(--color-bg)]',
          dotColor
        )}
      />

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 transition-colors hover:border-[var(--color-border-strong)]">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {entry.entryType === 'commit' ? (
              <>
                <button
                  type="button"
                  disabled={!canOpen}
                  onClick={() => onOpenEntry(entry)}
                  className={cn(
                    'inline-flex max-w-[230px] items-center gap-1.5 rounded-md bg-[var(--color-bg-subtle)] px-2 py-0.5 text-left text-xs font-medium text-[var(--color-text)]',
                    canOpen && 'hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-border)]'
                  )}
                >
                  {entry.noteType === 'memo' ? (
                    <StickyNote className="h-3 w-3 shrink-0 text-[var(--color-highlight)]" />
                  ) : (
                    <FileText className="h-3 w-3 shrink-0 text-[var(--color-accent)]" />
                  )}
                  <span className="truncate">{entry.noteTitle}</span>
                </button>
                {entry.actionLabel ? (
                  <span className="text-2xs font-medium text-[var(--color-text-muted)]">
                    {entry.actionLabel}
                  </span>
                ) : null}
                {entry.folderName ? (
                  <span className="max-w-[110px] truncate text-2xs text-[var(--color-text-faint)]">
                    · {entry.folderName}
                  </span>
                ) : null}
                <span className="font-mono text-2xs text-[var(--color-accent-strong)] tabular-nums">
                  {entry.hash}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                <GitCommitHorizontal className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
                <span>{entry.message}</span>
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 text-2xs text-[var(--color-text-faint)] tabular-nums">
            <span>{timeAgo(entry.createdAt)}</span>
            {entry.entryType === 'commit' && entry.contentPreview ? (
              <button
                type="button"
                onClick={onToggleExpand}
                className="rounded p-0.5 hover:bg-[var(--color-surface-subtle)]"
                aria-label={isExpanded ? '收起摘要' : '展开摘要'}
                title={isExpanded ? '收起摘要' : '展开摘要'}
              >
                <ChevronDown
                  className={cn('h-3.5 w-3.5 transition-transform', isExpanded && 'rotate-180')}
                />
              </button>
            ) : null}
          </div>
        </div>

        {entry.entryType === 'commit' ? (
          <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="truncate text-[var(--color-text-muted)]">
              {stripCommitPrefix(entry.message) || '更新内容'}
            </span>
            <span className="shrink-0 font-mono text-2xs tabular-nums">
              <span className="text-[var(--color-accent)]">
                +{entry.addedLines ?? 0}
              </span>{' '}
              <span className="text-[var(--color-danger)]">
                -{entry.removedLines ?? 0}
              </span>
            </span>
          </div>
        ) : null}

        {isExpanded && entry.contentPreview ? (
          <div className="mt-2.5 border-t border-[var(--color-border-subtle)] pt-2">
            <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {entry.contentPreview}
            </pre>
            {canOpen ? (
              <button
                type="button"
                onClick={() => onOpenEntry(entry)}
                className="mt-2 text-xs font-medium text-[var(--color-accent-strong)] hover:underline"
              >
                查看变更对比 (Diff) →
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
};
