import React from 'react';
import { timeAgo, type NoteDetailDTO } from '../../../lib/gitkeep';

interface MemoDialogHistoryProps {
  detail: NoteDetailDTO;
  readOnly: boolean;
  onRestore: (commitId: string, hash: string) => void;
}

export const MemoDialogHistory: React.FC<MemoDialogHistoryProps> = ({
  detail,
  readOnly,
  onRestore,
}) => {
  return (
<div className="mt-4 border-t border-[var(--color-border)] pt-3">
  <p className="mb-2 text-xs font-medium text-[var(--color-text-muted)]">
    提交历史（共 {detail.commits.length} 次存档）
  </p>
  <div className="max-h-40 space-y-1.5 overflow-y-auto">
    {detail.commits.map((c) => (
      <div
        key={c.id}
        className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs hover:bg-[var(--color-surface-subtle)]/70 dark:hover:bg-[var(--color-surface-subtle)]"
      >
        <div className="min-w-0 truncate">
          <span className="font-mono text-[var(--color-text-muted)] mr-2">{c.hash}</span>
          <span className="text-[var(--color-text)]">{c.message}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-2xs text-[var(--color-text-faint)] tabular-nums">
          <span>{timeAgo(c.createdAt)}</span>
          {!readOnly ? (
            <button
              type="button"
              onClick={() => onRestore(c.id, c.hash)}
              className="text-[var(--color-accent-strong)] hover:underline"
            >
              恢复
            </button>
          ) : null}
        </div>
      </div>
    ))}
  </div>
</div>
  );
};
