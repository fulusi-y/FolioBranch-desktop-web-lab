import React from 'react';
import {
  FileText,
  Folder,
  GitBranch,
  StickyNote,
  X,
} from 'lucide-react';
import {
  formatDateTime,
  labelColorClass,
  timeAgo,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { CommitDiffDialogState } from './useCommitDiffDialog';

interface CommitDiffHeaderProps {
  dialog: CommitDiffDialogState;
}

export const CommitDiffHeader: React.FC<CommitDiffHeaderProps> = ({ dialog }) => {
  const { data, isEditorial, onClose } = dialog;

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 border-b border-[var(--color-border)]',
        isEditorial ? 'px-6 py-4' : 'px-5 py-3.5'
      )}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {data?.note.type === 'memo' ? (
            <StickyNote className="h-4 w-4 shrink-0 text-[var(--color-highlight)]" />
          ) : (
            <FileText className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
          )}
          <h3
            className={cn(
              'truncate text-[var(--color-text)]',
              isEditorial
                ? 'font-serif-editorial text-[19px] font-medium leading-snug'
                : 'text-[15px] font-semibold'
            )}
          >
            {data?.note.displayTitle ?? '加载中…'}
          </h3>
          {data?.isHead ? (
            <span className="shrink-0 font-mono text-2xs font-medium text-[var(--color-accent-strong)]">
              HEAD
            </span>
          ) : null}
          {data?.note.deletedAt ? (
            <span className="shrink-0 text-2xs text-[var(--color-danger)]">已在回收站</span>
          ) : null}
        </div>

        {data ? (
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-2xs text-[var(--color-text-muted)] tabular-nums">
            <span className="font-mono text-[var(--color-text)]">{data.commit.hash}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono">
              <GitBranch className="h-3 w-3 opacity-75" />
              <span>{data.branchName}</span>
            </span>
            {data.note.folderPath ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 max-w-[240px] truncate">
                  <Folder className="h-3 w-3 shrink-0 opacity-75" />
                  <span className="truncate">{data.note.folderPath}</span>
                </span>
              </>
            ) : data.note.type === 'note' ? (
              <>
                <span aria-hidden="true">·</span>
                <span>根目录</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span title={formatDateTime(data.commit.createdAt)}>
              {formatDateTime(data.commit.createdAt)}（{timeAgo(data.commit.createdAt)}）
            </span>
            {data.note.labels.length > 0 ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  {data.note.labels.slice(0, 4).map((lb) => (
                    <span key={lb} className={cn('font-medium', labelColorClass(lb))}>
                      #{lb}
                    </span>
                  ))}
                </span>
              </>
            ) : null}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="关闭变更详情"
        title="关闭变更详情"
        className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] transition-colors shrink-0"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
