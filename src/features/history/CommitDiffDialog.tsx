import React from 'react';
import { cn } from '../../lib/utils';
import { CommitDiffContent } from './commitDiff/CommitDiffContent';
import { CommitDiffFooter } from './commitDiff/CommitDiffFooter';
import { CommitDiffHeader } from './commitDiff/CommitDiffHeader';
import { CommitDiffToolbar } from './commitDiff/CommitDiffToolbar';
import {
  useCommitDiffDialog,
  type CommitDiffDialogProps,
} from './commitDiff/useCommitDiffDialog';

export type { CommitDiffDialogProps };

export const CommitDiffDialog: React.FC<CommitDiffDialogProps> = (props) => {
  const dialog = useCommitDiffDialog(props);

  if (!props.commitId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-3 sm:p-6 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) dialog.onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="变更对比详情"
        className={cn(
          'flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl',
          dialog.isEditorial ? 'rounded-lg' : 'rounded-2xl'
        )}
      >
        <CommitDiffHeader dialog={dialog} />
        <CommitDiffToolbar dialog={dialog} />
        <CommitDiffContent dialog={dialog} />
        <CommitDiffFooter dialog={dialog} />
      </div>
    </div>
  );
};
