import React, { useEffect } from 'react';
import type { LabelDTO, NoteDetailDTO } from '../../lib/gitkeep';
import { MemoComposer } from './MemoComposer';

interface QuickCaptureDialogProps {
  open: boolean;
  labels: LabelDTO[];
  onClose: () => void;
  onPromotedNote: (note: NoteDetailDTO) => void;
}

export const QuickCaptureDialog: React.FC<QuickCaptureDialogProps> = ({
  open,
  labels,
  onClose,
  onPromotedNote,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--color-overlay)] px-4 pt-[8vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="快速捕捉"
        data-quick-capture-dialog
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl"
      >
        <MemoComposer
          labels={labels}
          autoFocus
          variant="dialog"
          onRequestClose={onClose}
          onCaptured={() => {
            onClose();
          }}
          onPromotedNote={(note) => {
            onPromotedNote(note);
            onClose();
          }}
        />
      </div>
    </div>
  );
};
