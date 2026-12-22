import type { LabelDTO, NoteDetailDTO } from '../../../lib/gitkeep';

export interface MemoComposerProps {
  labels: LabelDTO[];
  autoFocus?: boolean;
  /** Inline on Today/Memo pages; dialog renders its own single-row header. */
  variant?: 'inline' | 'dialog';
  onRequestClose?: () => void;
  onCaptured?: (note: NoteDetailDTO) => void;
  onPromotedNote?: (note: NoteDetailDTO) => void;
  className?: string;
}
