import type React from 'react';
import type { NoteListItemDTO } from '../../../lib/gitkeep';

export interface NoteCardProps {
  note: NoteListItemDTO;
  variant?: 'card' | 'editorial';
  folderName?: string | null;
  showTypeLabel?: boolean;
  onOpen: (note: NoteListItemDTO) => void;
  onLabelClick?: (labelId: string) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onMove?: (note: NoteListItemDTO) => void;
  onPromote?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
  onInlineChecklistToggle?: (note: NoteListItemDTO, nextContent: string) => void;
}

export interface NoteCardVariantProps extends NoteCardProps {
  onContextMenu: (event: React.MouseEvent) => void;
}
