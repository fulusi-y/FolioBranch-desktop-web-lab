import type React from 'react';
import type { NotesSubView } from '../../../hooks/usePrefs';
import { useFolderTreeActions } from '../../../hooks/useFolderTreeActions';
import type {
  FolderDTO,
  FolderTreeNode,
  NoteListItemDTO,
} from '../../../lib/gitkeep';

export type FolderTreeActions = ReturnType<typeof useFolderTreeActions>;

export type FolderTreeMenu = {
  node: FolderTreeNode;
  x: number;
  y: number;
};

export interface FolderTreeListProps {
  folders: FolderDTO[];
  rootNoteCount: number;
  selectedFolderId: string;
  isFolderSelectionActive: boolean;
  onSelectFolder: (folderId: string) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  showAllNotesItem?: boolean;
  totalNoteCount?: number;
  onCreatedFolder?: (folderId: string) => void;
  hoverItemClassName?: string;
}

export interface FolderTreeNodeView {
  actions: FolderTreeActions;
  isEditorial: boolean;
  defaultCollapsed: boolean;
  selectedFolderId: string;
  isFolderSelectionActive: boolean;
  hoverItemClassName: string;
  handleDrop: (e: React.DragEvent, targetFolderId: string | null) => void;
  onSelectFolder: (folderId: string) => void;
  setMenu: React.Dispatch<React.SetStateAction<FolderTreeMenu | null>>;
}

export interface FolderRailProps {
  folders: FolderDTO[];
  rootNoteCount: number;
  totalNoteCount: number;
  trashCount: number;
  subView: NotesSubView;
  selectedFolderId: string;
  onSelectFolder: (folderId: string) => void;
  onSelectSubView: (view: NotesSubView) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
}

export interface MoveNoteDialogProps {
  note: NoteListItemDTO | null;
  folders: FolderDTO[];
  onClose: () => void;
  onMoved: () => void;
}
