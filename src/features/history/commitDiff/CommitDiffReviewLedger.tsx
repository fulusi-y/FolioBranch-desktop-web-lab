import React from 'react';
import { Check, Hash, ListTree } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { CommitDiffDialogState } from './useCommitDiffDialog';
import {
  reviewBlockKindLabel,
  type ReviewBlock,
} from './reviewModel';

interface CommitDiffReviewLedgerProps {
  dialog: CommitDiffDialogState;
  blocks: ReviewBlock[];
  activeIndex: number | null;
  onSelect: (index: number) => void;
}

export const CommitDiffReviewLedger: React.FC<CommitDiffReviewLedgerProps> = ({
  dialog,
  blocks,
  activeIndex,
  onSelect,
}) => {
  const { data, stats, titleChanged } = dialog;
  const tags = data?.commit.tags ?? [];

  return (
    <aside
      data-review-ledger
      aria-label="审核账本"
      className="w-full shrink-0 space-y-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg)]/65 p-3 xl:sticky xl:top-0 xl:w-[15.5rem]"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-2xs font-medium uppercase tracking-[0.12em] text-[var(--color-text-faint)]">
            Review ledger
          </div>
          <h4 className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text)]">
            <ListTree className="h-3.5 w-3.5 text-[var(--color-accent-strong)]" />
            审核账本
          </h4>
        </div>
        <span className="shrink-0 rounded-full border border-[var(--color-border)] px-2 py-0.5 font-mono text-2xs text-[var(--color-text-muted)] tabular-nums">
          {blocks.length} 块
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-1.5">
        <div
          data-review-summary="lines"
          className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-2"
        >
          <dt className="text-2xs text-[var(--color-text-faint)]">正文行变更</dt>
          <dd className="mt-0.5 font-mono text-xs font-medium tabular-nums">
            <span className="text-[var(--color-accent-strong)]">+{stats.added}</span>{' '}
            <span className="text-[var(--color-danger)]">-{stats.removed}</span>
          </dd>
        </div>
        <div
          data-review-summary="title"
          className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-2"
        >
          <dt className="text-2xs text-[var(--color-text-faint)]">标题</dt>
          <dd
            className={cn(
              'mt-0.5 inline-flex items-center gap-1 text-xs font-medium',
              titleChanged
                ? 'text-[var(--color-accent-strong)]'
                : 'text-[var(--color-text-muted)]',
            )}
          >
            {titleChanged ? <Check className="h-3 w-3" /> : null}
            {titleChanged ? '已修改' : '未修改'}
          </dd>
        </div>
        <div
          data-review-summary="tags"
          className="col-span-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-2"
        >
          <dt className="flex items-center gap-1 text-2xs text-[var(--color-text-faint)]">
            <Hash className="h-3 w-3" />
            标记
          </dt>
          <dd className="mt-0.5 flex flex-wrap gap-x-2 gap-y-1 text-2xs text-[var(--color-text-secondary)]">
            {tags.length > 0
              ? tags.map((tag) => (
                  <span key={tag.id} className="font-medium">
                    #{tag.name}
                  </span>
                ))
              : '无'}
          </dd>
        </div>
      </dl>

      <div className="border-t border-[var(--color-border-subtle)] pt-3">
        <div className="flex items-center justify-between gap-2 text-2xs text-[var(--color-text-faint)]">
          <span>编号变更块</span>
          <span>点击定位</span>
        </div>

        {blocks.length > 0 ? (
          <ol className="mt-2 flex gap-2 overflow-x-auto pb-1 xl:grid xl:gap-1.5 xl:overflow-visible xl:pb-0">
            {blocks.map((block) => {
              const active = activeIndex === block.index;
              return (
                <li key={block.index} className="min-w-[12.5rem] xl:min-w-0">
                  <button
                    type="button"
                    data-review-block-button={block.index}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => onSelect(block.index)}
                    className={cn(
                      'w-full rounded-lg border px-2.5 py-2 text-left transition-colors',
                      active
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]',
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-2xs font-semibold tabular-nums text-[var(--color-accent-strong)]">
                        {String(block.index).padStart(2, '0')}
                      </span>
                      <span className="text-2xs text-[var(--color-text-faint)]">
                        {reviewBlockKindLabel(block.kind)}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-xs font-medium text-[var(--color-text)]">
                      {block.preview}
                    </span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-2xs tabular-nums">
                      {block.added > 0 ? (
                        <span className="text-[var(--color-accent-strong)]">+{block.added}</span>
                      ) : null}
                      {block.removed > 0 ? (
                        <span className="text-[var(--color-danger)]">-{block.removed}</span>
                      ) : null}
                      <span className="text-[var(--color-text-faint)]">
                        共 {block.added + block.removed} 行
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-2 rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2.5 text-2xs leading-relaxed text-[var(--color-text-faint)]">
            本版本没有可编号的正文行变更{titleChanged ? '，仅标题有变化。' : '。'}
          </p>
        )}
      </div>
    </aside>
  );
};
