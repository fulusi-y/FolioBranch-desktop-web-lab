import React from 'react';
import { noteColorOf } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';
import { MemoDialogBody } from './memoDialog/MemoDialogBody';
import { MemoDialogFooter } from './memoDialog/MemoDialogFooter';
import { MemoDialogHeader } from './memoDialog/MemoDialogHeader';
import {
  useMemoDialog,
  type MemoDialogProps,
} from './memoDialog/useMemoDialog';

export type { MemoDialogProps };

export const MemoDialog: React.FC<MemoDialogProps> = (props) => {
  const dialog = useMemoDialog(props);
  const { noteId } = props;

  if (!noteId) return null;

  const colorDef = noteColorOf(dialog.doc.color);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-overlay)] p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) dialog.handleClose();
      }}
    >
      <div
        className={cn(
          'flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl transition-colors',
          colorDef.card
        )}
      >
        <MemoDialogHeader dialog={dialog} />
        <MemoDialogBody dialog={dialog} />
        <MemoDialogFooter dialog={dialog} />
      </div>
    </div>
  );
};
