import React from 'react';
import { ArrowUpRight, FileDiff } from 'lucide-react';
import { formatDateTime, type TimelineEntryDTO } from '../../../../lib/gitkeep';

interface TimelineEntryPreviewDrawerProps {
  item: TimelineEntryDTO;
  canJumpToDoc: boolean;
  onInspect: () => void;
  onOpenTarget: () => void;
}

export const TimelineEntryPreviewDrawer: React.FC<TimelineEntryPreviewDrawerProps> = ({
  item,
  canJumpToDoc,
  onInspect,
  onOpenTarget,
}) => {
  return (
    <div
      data-timeline-preview
      className="border-t border-[var(--color-border-subtle)] bg-[var(--color-bg)]/70 bg-[var(--color-bg)]/60 px-4 py-3 pl-16"
    >
      <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[var(--color-text-secondary)]">
        {item.contentPreview}
      </pre>
      <div className="mt-2.5 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={onInspect}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-accent-strong)] hover:underline"
        >
          <FileDiff className="h-3.5 w-3.5" />
          <span>查看变更对比 (Diff)</span>
        </button>
        {canJumpToDoc ? (
          <button
            type="button"
            onClick={onOpenTarget}
            className="inline-flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:underline"
          >
            <span>{item.noteType === 'memo' ? '编辑小记' : '在编辑器中打开'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-2.5 font-mono text-2xs text-[var(--color-text-faint)]">
        <span className="inline-flex min-w-0 items-center gap-2">
          <span className="ui-registration-mark" aria-hidden="true" />
          <span className="truncate">
            {item.entryType === 'commit' ? '版本摘录' : '结构事件'} · {item.hash}
          </span>
        </span>
        <time dateTime={item.createdAt} className="tabular-nums">
          {formatDateTime(item.createdAt)}
        </time>
      </div>
    </div>
  );
};
