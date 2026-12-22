import React from 'react';
import { GitCommitHorizontal, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { TimelineState } from './useTimeline';

interface TimelineHeaderProps {
  timeline: TimelineState;
}

export const TimelineHeader: React.FC<TimelineHeaderProps> = ({ timeline }) => {
  const { detail, isEditorial, onClose } = timeline;

  return (
    <div className={cn('flex items-center justify-between border-b border-[var(--color-border)]', isEditorial ? 'px-4 py-3.5' : 'px-4 py-3')}>
      <div className="flex items-center gap-2">
        <GitCommitHorizontal className="h-4 w-4 text-[var(--color-accent)]" />
        <span
          className={cn(
            'text-[var(--color-text)]',
            isEditorial ? 'font-serif-editorial text-[16px] font-medium' : 'text-xs font-semibold'
          )}
        >
          笔记时间线
        </span>
        <span className="font-mono text-2xs text-[var(--color-text-faint)] tabular-nums">
          {detail.commits.length} 次提交
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
        aria-label="关闭笔记时间线"
        title="关闭笔记时间线"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
