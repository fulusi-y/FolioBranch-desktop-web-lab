import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Tag } from 'lucide-react';
import { MarkdownView } from '../../../components/ui/MarkdownView';
import { stripCommitPrefix } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { CommitDiffLineViewer } from './CommitDiffLineViewer';
import { CommitDiffReviewLedger } from './CommitDiffReviewLedger';
import { buildReviewBlocks } from './reviewModel';
import type { CommitDiffDialogState } from './useCommitDiffDialog';

interface CommitDiffContentProps {
  dialog: CommitDiffDialogState;
}

export const CommitDiffContent: React.FC<CommitDiffContentProps> = ({ dialog }) => {
  const {
    activeCommitId,
    data,
    loading,
    error,
    viewMode,
    isEditorial,
    titleChanged,
    numberedRows,
  } = dialog;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeBlock, setActiveBlock] = useState<number | null>(null);

  const reviewBlocks = useMemo(
    () => (viewMode === 'diff' ? buildReviewBlocks(numberedRows) : []),
    [numberedRows, viewMode],
  );

  useEffect(() => {
    setActiveBlock(null);
  }, [activeCommitId, viewMode]);

  const handleSelectBlock = (index: number) => {
    setActiveBlock(index);
    const container = scrollRef.current;
    const anchor = container?.querySelector<HTMLElement>(`#commit-review-block-${index}`);
    if (!container || !anchor) return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top =
      container.scrollTop +
      anchor.getBoundingClientRect().top -
      container.getBoundingClientRect().top -
      12;
    container.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      ref={scrollRef}
      data-commit-diff-scroll
      className="flex-1 space-y-4 overflow-y-auto px-5 py-4"
    >
      {loading && !data ? (
        <div className="space-y-2.5 py-6">
          <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--color-border-subtle)]" />
          <div className="h-4 w-full animate-pulse rounded bg-[var(--color-border-subtle)]" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-[var(--color-border-subtle)]" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--color-border-subtle)]" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[color-mix(in_srgb,var(--color-danger)_25%,transparent)] bg-[color-mix(in_srgb,var(--color-danger)_5%,transparent)] px-4 py-6 text-center text-xs text-[var(--color-danger)]">
          {error}
        </div>
      ) : data ? (
        <>
          {/* Commit Message Strip */}
          <div
            className={cn(
              'flex flex-wrap items-center justify-between gap-2 text-xs',
              isEditorial
                ? 'border-b border-[var(--color-border-subtle)] bg-transparent py-2.5'
                : 'rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3.5 py-2.5',
            )}
          >
            <div className="min-w-0 flex-1">
              <span className="mr-2 text-[var(--color-text-faint)]">提交说明</span>
              <span className="font-medium text-[var(--color-text)]">
                {stripCommitPrefix(data.commit.message) || data.commit.message}
              </span>
            </div>
            {data.commit.tags.length > 0 ? (
              <div className="flex items-center gap-2">
                {data.commit.tags.map((tg) => (
                  <span
                    key={tg.id}
                    className="inline-flex items-center gap-1 font-medium text-[var(--color-highlight-strong)]"
                  >
                    <Tag className="h-3 w-3" />
                    <span>{tg.name}</span>
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          {viewMode === 'diff' ? (
            <div className="flex flex-col gap-4 xl:flex-row-reverse xl:items-start">
              <CommitDiffReviewLedger
                dialog={dialog}
                blocks={reviewBlocks}
                activeIndex={activeBlock}
                onSelect={handleSelectBlock}
              />
              <div className="min-w-0 flex-1 space-y-3">
                {/* Title Diff Row if Title Changed */}
                {titleChanged && data.parentCommit ? (
                  <div
                    className={cn(
                      'overflow-hidden border border-[var(--color-border)] font-mono text-xs',
                      isEditorial ? 'rounded-none' : 'rounded-xl',
                    )}
                  >
                    <div className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-3 py-1.5 font-sans text-2xs font-medium text-[var(--color-text-muted)]">
                      标题变更
                    </div>
                    <div className="bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] px-3 py-1.5 text-[var(--color-danger-strong)] dark:bg-[color-mix(in_srgb,var(--color-danger)_15%,transparent)] text-[var(--color-danger)]">
                      <span className="mr-2 select-none opacity-70">-</span>
                      <span className="line-through decoration-[color-mix(in_srgb,var(--color-danger)_40%,transparent)]">
                        {data.parentCommit.title || '（无标题）'}
                      </span>
                    </div>
                    <div className="bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] px-3 py-1.5 text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_15%,transparent)] text-[var(--color-accent)]">
                      <span className="mr-2 select-none opacity-70">+</span>
                      <span>{data.commit.title || '（无标题）'}</span>
                    </div>
                  </div>
                ) : null}

                {/* Line-Level Diff Viewer */}
                <CommitDiffLineViewer
                  dialog={dialog}
                  blocks={reviewBlocks}
                  activeBlock={activeBlock}
                />
              </div>
            </div>
          ) : (
            /* Rendered WYSIWYG Snapshot Preview */
            <div
              className={cn(
                'border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5',
                isEditorial ? 'rounded-none' : 'rounded-xl',
              )}
            >
              {data.commit.content.trim() ? (
                <MarkdownView content={data.commit.content} />
              ) : (
                <p className="py-6 text-center text-xs text-[var(--color-text-faint)]">该版本正文为空</p>
              )}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};
