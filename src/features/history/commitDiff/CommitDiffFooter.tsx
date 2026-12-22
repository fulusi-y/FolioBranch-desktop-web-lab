import React from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { CommitDiffDialogState } from './useCommitDiffDialog';

interface CommitDiffFooterProps {
  dialog: CommitDiffDialogState;
}

export const CommitDiffFooter: React.FC<CommitDiffFooterProps> = ({ dialog }) => {
  const {
    data,
    isEditorial,
    confirmRestore,
    setConfirmRestore,
    restoring,
    handleRestore,
    handleOpenInWorkspace,
    onClose,
  } = dialog;

  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] px-5 py-3',
        isEditorial ? 'bg-transparent px-6' : 'bg-[var(--color-bg)]'
      )}
    >
      <div className="flex items-center gap-2 text-xs">
        {data && !data.isHead && !data.note.deletedAt ? (
          confirmRestore ? (
            <div
              data-restore-confirm
              className="ui-restore-confirm ui-paper-fold flex flex-wrap items-center gap-2 text-xs"
            >
              <span className="text-[var(--color-text-muted)]">
                确认将文档恢复至{' '}
                <span className="font-mono text-[var(--color-text)]">{data.commit.hash}</span>？
              </span>
              <span className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={restoring}
                  onClick={handleRestore}
                  className="rounded-lg bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:opacity-50"
                >
                  {restoring ? '恢复中…' : '确认恢复'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRestore(false)}
                  className="rounded-lg px-2 py-1 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
                >
                  取消
                </button>
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestore(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] hover:text-[var(--color-accent-strong)] dark:hover:text-[var(--color-accent)] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>恢复到此版本</span>
            </button>
          )
        ) : data?.isHead ? (
          <span className="text-2xs text-[var(--color-text-faint)]">当前已是该分支最新版本</span>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        {data && !data.note.deletedAt ? (
          <button
            type="button"
            onClick={handleOpenInWorkspace}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-subtle)] transition-colors whitespace-nowrap"
          >
            <span>{data.note.type === 'memo' ? '编辑小记' : '在编辑器中打开'}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={onClose}
          className="h-8 rounded-lg bg-[var(--color-inverse-bg)] px-3.5 text-xs font-medium text-[var(--color-inverse-text)] hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          关闭
        </button>
      </div>
    </div>
  );
};
