import type React from 'react';
import type { MainNavView } from '../../../hooks/usePrefs';
import type { LabelDTO, NoteListItemDTO, WorkspaceDTO } from '../../../lib/gitkeep';

export type PaletteScope = 'all' | 'notes' | 'memos' | 'labels' | 'commands';
export type PaletteGroup = '最近文档' | '笔记' | '小记' | '标签' | '操作与命令';

export interface CommandPaletteProps {
  open: boolean;
  notes: NoteListItemDTO[];
  archivedNotes: NoteListItemDTO[];
  labels: LabelDTO[];
  workspaces?: WorkspaceDTO[];
  activeWorkspaceId?: string | null;
  onSwitchWorkspace?: (workspaceId: string) => Promise<void>;
  onClose: () => void;
  onOpenNote: (noteId: string) => void;
  onOpenMemo: (note: NoteListItemDTO) => void;
  onOpenLabelFilter: (label: LabelDTO) => void;
  onCreateDraftNote: () => void;
  onOpenQuickCapture: () => void;
  onSwitchSpace: (space: MainNavView) => void;
  onOpenWelcome: () => void;
  onOpenAccountSettings: () => void;
}

export interface PaletteItem {
  id: string;
  group: PaletteGroup;
  label: string;
  sublabel?: string;
  excerpt?: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export interface CommandPaletteBuiltinContext {
  isDark: boolean;
  toggleQuick: () => void;
  shellId: string;
  setShellId: (id: string) => void;
  onClose: () => void;
  onCreateDraftNote: () => void;
  onOpenQuickCapture: () => void;
  onSwitchSpace: (space: MainNavView) => void;
  onOpenWelcome: () => void;
  onOpenAccountSettings: () => void;
  isPro: boolean;
  licenseLabel: string;
  workspaces?: WorkspaceDTO[];
  activeWorkspaceId?: string | null;
  onSwitchWorkspace?: (workspaceId: string) => Promise<void>;
}

export interface CommandPaletteItemsContext extends CommandPaletteBuiltinContext {
  query: string;
  scope: PaletteScope;
  notes: NoteListItemDTO[];
  archivedNotes: NoteListItemDTO[];
  labels: LabelDTO[];
  onOpenNote: (noteId: string) => void;
  onOpenMemo: (note: NoteListItemDTO) => void;
  onOpenLabelFilter: (label: LabelDTO) => void;
}
