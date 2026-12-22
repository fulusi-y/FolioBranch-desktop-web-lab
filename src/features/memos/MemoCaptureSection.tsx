import React from 'react';
import { MemoComposer } from '../capture/MemoComposer';
import type { LabelDTO, NoteDetailDTO } from '../../lib/gitkeep';

interface MemoCaptureSectionProps {
  readOnly: boolean;
  labels: LabelDTO[];
  onPromotedNote: (note: NoteDetailDTO) => void;
}

export const MemoCaptureSection: React.FC<MemoCaptureSectionProps> = ({
  readOnly,
  labels,
  onPromotedNote,
}) => {
  if (readOnly) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-muted)]">
        示例工作区为只读导览，以下为预置小记。写新小记请切换到个人工作区。
      </div>
    );
  }
  return <MemoComposer labels={labels} onPromotedNote={onPromotedNote} />;
};
