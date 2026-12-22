import React, { useMemo } from 'react';
import { cn } from '../../../lib/utils';
import type { CommitDiffDialogState } from './useCommitDiffDialog';
import { buildReviewBlockLookup, type ReviewBlock } from './reviewModel';

interface CommitDiffLineViewerProps {
  dialog: CommitDiffDialogState;
  blocks: ReviewBlock[];
  activeBlock: number | null;
}

export const CommitDiffLineViewer: React.FC<CommitDiffLineViewerProps> = ({
  dialog,
  blocks,
  activeBlock,
}) => {
  const {
    numberedRows,
    hasChanges,
    titleChanged,
    renderItems,
    setOnlyChanges,
    isEditorial,
  } = dialog;

  const blockStarts = useMemo(
    () => new Map(blocks.map((block) => [block.startIndex, block])),
    [blocks],
  );
  const blockLookup = useMemo(() => buildReviewBlockLookup(blocks), [blocks]);

  return (
    <div
      className={cn(
        'overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]',
        isEditorial ? 'rounded-none' : 'rounded-xl',
      )}
    >
      {numberedRows.length === 0 ? (
        <p className="px-4 py-8 text-center text-xs text-[var(--color-text-faint)]">本次提交正文为空</p>
      ) : !hasChanges && !titleChanged ? (
        <p className="px-4 py-8 text-center text-xs text-[var(--color-text-faint)]">
          与父版本内容完全一致，无行级差异。
        </p>
      ) : (
        <div className="overflow-x-auto font-mono text-xs leading-[1.65]">
          {renderItems.map((entry) => {
            if (entry.type === 'collapsed') {
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setOnlyChanges(false)}
                  className="flex w-full items-center justify-center gap-2 border-y border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/70 bg-[var(--color-surface)] py-1.5 font-sans text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] transition-colors"
                >
                  <span>··· 省略 {entry.count} 行未变更内容（点击展开完整对比）···</span>
                </button>
              );
            }

            const { row, index } = entry;
            const startBlock = blockStarts.get(index);
            const blockIndex = blockLookup.get(index) ?? null;
            const active = blockIndex !== null && activeBlock === blockIndex;
            return (
              <div
                key={index}
                id={startBlock ? `commit-review-block-${startBlock.index}` : undefined}
                data-review-block={blockIndex ?? undefined}
                data-review-block-start={startBlock ? 'true' : undefined}
                data-review-active={active ? 'true' : undefined}
                className={cn(
                  'grid grid-cols-[26px_42px_42px_20px_minmax(0,1fr)] items-start px-1.5 py-0.5',
                  startBlock && 'commit-diff-block-start',
                  active && 'commit-diff-block-active',
                  row.kind === 'add' &&
                    'bg-[color-mix(in_srgb,var(--color-accent)_11%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_14%,transparent)] text-[var(--color-accent)]',
                  row.kind === 'del' &&
                    'bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] text-[var(--color-danger-strong)] dark:bg-[color-mix(in_srgb,var(--color-danger)_14%,transparent)] text-[var(--color-danger)]',
                  row.kind === 'same' && 'text-[var(--color-text-secondary)]',
                )}
              >
                <span
                  aria-hidden="true"
                  className="select-none pr-1.5 text-right font-mono text-2xs font-medium leading-[1.9] text-[var(--color-accent-strong)] tabular-nums"
                >
                  {startBlock ? String(startBlock.index).padStart(2, '0') : ''}
                </span>
                <span className="select-none pr-2 text-right text-2xs text-[var(--color-text-faint)]/75 tabular-nums">
                  {row.oldNo ?? ''}
                </span>
                <span className="select-none pr-2 text-right text-2xs text-[var(--color-text-faint)]/75 tabular-nums">
                  {row.newNo ?? ''}
                </span>
                <span
                  className={cn(
                    'select-none text-center font-semibold',
                    row.kind === 'add' && 'text-[var(--color-accent)]',
                    row.kind === 'del' && 'text-[var(--color-danger)]',
                    row.kind === 'same' && 'opacity-0',
                  )}
                >
                  {row.kind === 'add' ? '+' : row.kind === 'del' ? '-' : ' '}
                </span>
                <span
                  className={cn(
                    'whitespace-pre-wrap break-words pr-3',
                    row.kind === 'del' &&
                      'line-through decoration-[color-mix(in_srgb,var(--color-danger)_35%,transparent)]',
                  )}
                >
                  {row.text || ' '}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
