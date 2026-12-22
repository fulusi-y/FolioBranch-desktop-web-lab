import React from 'react';
import {
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react';
import {
  diffStat,
  formatDateTime,
  lineDiff,
  timeAgo,
  type CommitDTO,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { TimelineLineDiff } from './TimelineLineDiff';
import type { TimelineState } from './useTimeline';

interface TimelineCommitItemProps {
  commit: CommitDTO;
  idx: number;
  timeline: TimelineState;
}

export const TimelineCommitItem: React.FC<TimelineCommitItemProps> = ({
  commit,
  idx,
  timeline,
}) => {
  const {
    detail,
    readOnly,
    isEditorial,
    commitById,
    expandedCommitId,
    setExpandedCommitId,
    taggingCommitId,
    setTaggingCommitId,
    newTagName,
    setNewTagName,
    busy,
    handleAddTag,
    handleRemoveTag,
    handleRestoreCommit,
  } = timeline;

  const isHead = idx === 0;
  const isExpanded = expandedCommitId === commit.id;
  const parentCommit = commit.parentId
    ? commitById.get(commit.parentId) ?? detail.commits[idx + 1]
    : detail.commits[idx + 1];

  const diffLines = isExpanded ? lineDiff(parentCommit?.content ?? '', commit.content) : [];
  const stats = isExpanded ? diffStat(diffLines) : null;

  return (
    <div
      className={cn(
        'overflow-hidden',
        isEditorial
          ? 'border-b border-[var(--color-border-subtle)] bg-transparent'
          : 'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]'
      )}
    >
      <div
        onClick={() => setExpandedCommitId(isExpanded ? null : commit.id)}
        className={cn(
          'cursor-pointer transition-colors',
          isEditorial
            ? 'px-1 py-3.5 hover:bg-[var(--color-surface-subtle)]/40'
            : 'px-3 py-2.5 hover:bg-[var(--color-bg)] dark:hover:bg-[var(--color-surface-raised)]'
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2">
            <span className="mt-0.5 text-[var(--color-text-faint)]">
              {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
            </span>
            <div className="min-w-0">
              <p
                className={cn(
                  'leading-snug text-[var(--color-text)]',
                  isEditorial ? 'font-serif-editorial text-[15px] font-medium' : 'text-xs font-medium'
                )}
              >
                {commit.message}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-2xs text-[var(--color-text-faint)] tabular-nums">
                <span className="font-mono text-[var(--color-text-muted)]">{commit.hash}</span>
                <span aria-hidden="true">·</span>
                <span className={commit.isAuto ? 'text-[var(--color-text-faint)]' : 'text-[var(--color-accent-strong)]'}>
                  {commit.isAuto ? '自动存档' : '里程碑'}
                </span>
                {isHead ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[var(--color-accent-strong)]">HEAD</span>
                  </>
                ) : null}
                <span aria-hidden="true">·</span>
                <span title={formatDateTime(commit.createdAt)}>{timeAgo(commit.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        {commit.tags.length > 0 ? (
          <div className="mt-2 flex flex-wrap items-center gap-2 pl-5 text-2xs">
            {commit.tags.map((tg) => (
              <span
                key={tg.id}
                className="inline-flex items-center gap-1 font-medium text-[var(--color-highlight-strong)]"
                onClick={(e) => e.stopPropagation()}
              >
                <Tag className="h-3 w-3" />
                <span>{tg.name}</span>
                {!readOnly ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tg.id)}
                    className="text-[var(--color-text-faint)] hover:text-[var(--color-danger)]"
                    title="移除版本标记"
                    aria-label="移除版本标记"
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {isExpanded ? (
        <div
          className={cn(
            'border-t border-[var(--color-border-subtle)] space-y-2.5',
            isEditorial ? 'bg-transparent px-1 py-3' : 'bg-[var(--color-bg)] px-3 py-2.5'
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-2xs">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="text-[var(--color-accent-strong)]">+{stats?.added ?? 0}</span>
              <span className="text-[var(--color-danger)]">-{stats?.removed ?? 0}</span>
              <span className="font-sans text-[var(--color-text-faint)]">行级差异</span>
            </div>

            <div className="flex items-center gap-2">
              {!readOnly ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setTaggingCommitId(taggingCommitId === commit.id ? null : commit.id);
                      setNewTagName('');
                    }}
                    className="inline-flex items-center gap-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                  >
                    <Tag className="h-3 w-3" />
                    <span>版本标记</span>
                  </button>
                  {!isHead ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleRestoreCommit(commit)}
                      className="inline-flex items-center gap-1 font-medium text-[var(--color-accent-strong)] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>恢复此版</span>
                    </button>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>

          {taggingCommitId === commit.id ? (
            <div className="flex items-center gap-1.5">
              <input
                autoFocus
                type="text"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddTag(commit.id);
                  if (e.key === 'Escape') setTaggingCommitId(null);
                }}
                placeholder="标记名，如「定稿」「v1.0」…"
                className="flex-1 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 py-1 text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleAddTag(commit.id)}
                className="rounded-md bg-[var(--color-highlight)] px-2.5 py-1 text-xs font-medium text-[var(--color-on-highlight)] hover:bg-[var(--color-highlight-strong)]"
              >
                钉住
              </button>
            </div>
          ) : null}

          <TimelineLineDiff lines={diffLines} isEditorial={isEditorial} />
        </div>
      ) : null}
    </div>
  );
};
