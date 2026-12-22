import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useMarkdownDocument } from '../../../hooks/useMarkdownDocument';
import type {
  LabelDTO,
  NoteDetailDTO,
} from '../../../lib/gitkeep';

export interface MemoDialogProps {
  noteId: string | null;
  allLabels: LabelDTO[];
  readOnly?: boolean;
  onClose: () => void;
  onPromoted: (note: NoteDetailDTO) => void;
}

export function useMemoDialog({
  noteId,
  allLabels,
  readOnly = false,
  onClose,
  onPromoted,
}: MemoDialogProps) {
  const [showHistory, setShowHistory] = useState(false);

  const doc = useMarkdownDocument({
    noteId,
    defaultType: 'memo',
    onLoadError: onClose,
  });

  useEffect(() => {
    setShowHistory(false);
  }, [noteId]);

  const handleClose = useCallback(async () => {
    if (!readOnly) {
      const ok = await doc.flushWorktree();
      if (!ok) {
        toast.error('小记尚未保存成功，暂不关闭');
        return;
      }
    }
    onClose();
  }, [doc, onClose, readOnly]);

  const handleExplicitSave = useCallback(
    async (closeAfter = false) => {
      if (readOnly) return;
      const saved = await doc.commit('[修改] 更新小记', false);
      if (closeAfter && saved) onClose();
    },
    [doc, onClose, readOnly]
  );

  useEffect(() => {
    if (!noteId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (!readOnly && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleExplicitSave(false);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [noteId, handleClose, handleExplicitSave, readOnly]);

  const handlePromote = async () => {
    const updated = await doc.setDocumentType('note');
    if (updated) {
      onPromoted(updated);
      onClose();
    }
  };

  const handleDelete = async () => {
    const ok = await doc.softDelete();
    if (ok) onClose();
  };

  return {
    doc,
    readOnly,
    allLabels,
    showHistory,
    setShowHistory,
    handleClose,
    handleExplicitSave,
    handlePromote,
    handleDelete,
  };
}

export type MemoDialogState = ReturnType<typeof useMemoDialog>;
