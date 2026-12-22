import React from 'react';
import { Pin, X } from 'lucide-react';
import { noteColorOf } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { MemoDialogState } from './useMemoDialog';

interface MemoDialogHeaderProps {
  dialog: MemoDialogState;
}

export const MemoDialogHeader: React.FC<MemoDialogHeaderProps> = ({ dialog }) => {
  const { doc, readOnly, handleClose } = dialog;
  const colorDef = noteColorOf(doc.color);
  return (
<div className={cn('flex items-center justify-between border-b px-5 py-3', colorDef.popoverDivider)}>
  <div className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
    <span className={cn('font-medium', doc.kindProfile.accentText)}>{doc.kindProfile.name}</span>
    {doc.detail?.headCommit ? (
      <>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">{doc.detail.headCommit.hash}</span>
      </>
    ) : null}
    {doc.isDirty ? (
      <>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5 text-[var(--color-highlight)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)]" />
          <span>未保存</span>
        </span>
      </>
    ) : null}
  </div>
  <div className="flex items-center gap-1">
    {!readOnly ? (
      <button
        type="button"
        onClick={doc.togglePin}
        className={cn(
          'rounded-lg p-1.5 transition-colors hover:bg-[var(--color-surface-subtle)]',
          doc.pinned ? 'text-[var(--color-highlight)]' : 'text-[var(--color-text-muted)]'
        )}
        title={doc.pinned ? '取消置顶' : '置顶'}
        aria-label={doc.pinned ? '取消置顶' : '置顶'}
      >
        <Pin className="h-4 w-4" />
      </button>
    ) : null}
    <button
      type="button"
      onClick={handleClose}
      className="rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
      aria-label="关闭"
    >
      <X className="h-4 w-4" />
    </button>
  </div>
</div>
  );
};
