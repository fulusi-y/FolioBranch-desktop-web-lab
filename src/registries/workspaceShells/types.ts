import type React from 'react';
import type {
  ClosableSpaceView,
  MainNavView,
  SettingsSection,
  WorkspaceTabMeta,
} from '../../hooks/usePrefs';
import type {
  FolderDTO,
  LabelDTO,
  NoteListItemDTO,
  WorkspaceDTO,
} from '../../lib/gitkeep';

export interface WorkspaceShellCapabilities {
  hasGlobalSidebar: boolean;
  todayIsLaunchpad: boolean;
  notesHasInlineFolders: boolean;
}

export interface WorkspaceShellProps {
  activeTab: string;
  openSpaceTabs: ClosableSpaceView[];
  docTabs: WorkspaceTabMeta[];
  dirtyMap: Record<string, boolean>;
  selectedFolderId: string;
  sidebarCollapsed: boolean;
  zenMode: boolean;

  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  labels: LabelDTO[];
  memoCount: number;
  rootNoteCount: number;
  totalNoteCount: number;
  trashCount: number;

  onSelectSpace: (space: MainNavView) => void;
  onEnterNotesWorkspace?: () => void;
  onCloseSpaceTab: (space: ClosableSpaceView) => void;
  onSelectFolder: (folderId: string) => void;
  onOpenNote: (noteId: string) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab: (tabKey: string) => void;
  onCloseOtherDocTabs: (keepTabKey: string) => void;
  onCloseDocTabsToRight?: (anchorTabKey: string) => void;
  onCloseAllDocTabs: () => void;
  onRenameDocTab: (tabKey: string, nextTitle: string) => void;
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onDeleteNote: (note: NoteListItemDTO) => void;
  onCreateDraftNote: () => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onOpenQuickCapture: () => void;
  onOpenCommandPalette: () => void;
  onOpenSettings?: (section?: SettingsSection) => void;
  onOpenAccountSettings: () => void;
  onOpenWelcome?: () => void;
  onToggleSidebar: (collapsed: boolean) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  onSwitchWorkspace: (workspaceId: string) => Promise<void>;
  onOpenWorkspaceSettings: () => void;
  onOpenWorkspaceCreator: () => void;

  children: React.ReactNode;
}

export interface WorkspaceShellDef {
  id: string;
  label: string;
  shortTag: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  capabilities: WorkspaceShellCapabilities;
  Component: React.FC<WorkspaceShellProps>;
}
