import type { ReactNode } from 'react';
import type { MainNavView, WorkspaceTabMeta } from '../../../hooks/usePrefs';
import type { FolderDTO, LabelDTO, NoteListItemDTO } from '../../../lib/gitkeep';

export interface AppSidebarProps {
  activeTab: string;
  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  labels: LabelDTO[];
  docTabs: WorkspaceTabMeta[];
  dirtyMap: Record<string, boolean>;
  memoCount: number;
  trashCount: number;
  onSelectView: (view: MainNavView) => void;
  onOpenNote: (noteId: string) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab?: (tabKey: string) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
  onOpenQuickCapture: () => void;
  onCreateDraftNote: () => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onOpenCommandPalette: () => void;
  onOpenSettings?: () => void;
  onCollapse: () => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  workspaceSwitcher: ReactNode;
}
