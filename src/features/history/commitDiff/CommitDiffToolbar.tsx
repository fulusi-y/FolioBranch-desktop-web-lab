import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Eye,
  FileDiff,
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { CommitDiffDialogState } from './useCommitDiffDialog';

interface CommitDiffToolbarProps {
  dialog: CommitDiffDialogState;
}

export const CommitDiffToolbar: React.FC<CommitDiffToolbarProps> = ({ dialog }) => {
  const {
    data,
    isEditorial,
    loading,
    viewMode,
    setViewMode,
    stats,
    canCollapse,
    onlyChanges,
    setOnlyChanges,
    olderSibling,
    newerSibling,
    versionNumber,
    setActiveCommitId,
  } = dialog;

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--color-border-subtle)] px-5 py-2.5 text-xs',
        isEditorial ? 'bg-transparent px-6' : 'bg-[var(--color-bg)]'
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* View Mode Toggle */}
        <div className="app-tabs">
          <button
            type="button"
            aria-pressed={viewMode === 'diff'}
            onClick={() => setViewMode('diff')}
            className="app-tab"
          >
            <FileDiff className="h-3.5 w-3.5" />
            <span>变更对比</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'snapshot'}
            onClick={() => setViewMode('snapshot')}
            className="app-tab"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>快照正文</span>
          </button>
        </div>

        {data && viewMode === 'diff' ? (
          <div className="flex items-center gap-2 text-2xs text-[var(--color-text-muted)] tabular-nums">
            <span className="font-mono">
              <span className="text-[var(--color-accent)]">+{stats.added}</span>
              {' '}
              <span className="text-[var(--color-danger)]">-{stats.removed}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {data.parentCommit ? (
                <>
                  对比父版本 <span className="font-mono">{data.parentCommit.hash}</span>
                </>
              ) : (
                '首次创建版本'
              )}
            </span>
            {canCollapse ? (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setOnlyChanges((v) => !v)}
                  className="inline-flex items-center gap-1 font-medium text-[var(--color-accent-strong)] hover:underline whitespace-nowrap"
                >
                  <Columns2 className="h-3 w-3" />
                  <span>{onlyChanges ? '展开全文对比' : '仅看变更行'}</span>
                </button>
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Version Stepper (Older / Newer on the same branch) */}
      {data && data.siblings.length > 1 ? (
        <div className="flex items-center gap-1.5 text-2xs text-[var(--color-text-muted)] tabular-nums">
          <button
            type="button"
            disabled={!olderSibling || loading}
            onClick={() => olderSibling && setActiveCommitId(olderSibling.id)}
            title="查看更早一版 (←)"
            className="inline-flex h-7 items-center gap-0.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-xs hover:bg-[var(--color-surface-subtle)] disabled:opacity-35 whitespace-nowrap transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>上一版</span>
          </button>
          <span className="px-1 font-mono text-2xs text-[var(--color-text-faint)]">
            {versionNumber} / {data.siblings.length}
          </span>
          <button
            type="button"
            disabled={!newerSibling || loading}
            onClick={() => newerSibling && setActiveCommitId(newerSibling.id)}
            title="查看更新一版 (→)"
            className="inline-flex h-7 items-center gap-0.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-xs hover:bg-[var(--color-surface-subtle)] disabled:opacity-35 whitespace-nowrap transition-colors"
          >
            <span>下一版</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
};
