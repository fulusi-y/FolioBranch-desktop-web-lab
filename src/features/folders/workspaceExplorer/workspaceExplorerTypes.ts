import type { WorkspaceTabMeta } from '../../../hooks/usePrefs';
import { useFolderTreeActions } from '../../../hooks/useFolderTreeActions';
import type {
  FolderDTO,
  FolderTreeNode,
  NoteListItemDTO,
} from '../../../lib/gitkeep';

export interface WorkspaceExplorerTreeProps {
  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  docTabs: WorkspaceTabMeta[];
  activeTab: string;
  dirtyMap: Record<string, boolean>;
  onOpenNote: (noteId: string) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  onCloseDocTab?: (tabKey: string) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
}

export type ExplorerMenu =
  | { kind: 'folder'; node: FolderTreeNode; x: number; y: number }
  | { kind: 'note'; note: NoteListItemDTO; x: number; y: number }
  | { kind: 'draft'; tab: WorkspaceTabMeta; x: number; y: number };

export type FolderTreeActions = ReturnType<typeof useFolderTreeActions>;
