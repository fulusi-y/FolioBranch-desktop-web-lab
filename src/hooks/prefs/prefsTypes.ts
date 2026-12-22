import type { IconPackId } from '../../lib/gitkeep';

export type SettingsSection =
  | 'appearance'
  | 'packs'
  | 'general'
  | 'account'
  | 'shell'
  | 'theme'
  | 'writing'
  | 'extensions'
  | 'about';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface GitKeepPrefs {
  mdTheme: string;
  mdCustomCss: string;
  sourceSplitDefault: boolean;
  iconPack: IconPackId;
  showRailLabels: boolean;
  showThemeArtwork: boolean;
}

export type MainNavView = 'today' | 'memo' | 'notes' | 'labels' | 'timeline' | 'trash' | 'settings';
export type ClosableSpaceView = 'memo' | 'notes' | 'labels' | 'timeline' | 'trash' | 'settings';
export type NotesSubView = 'folder' | 'timeline' | 'trash';

export interface WorkspaceTabMeta {
  key: string; // 'doc:<noteId>' | 'doc:draft-<id>'
  noteId: string | null; // null for fresh draft
  title: string;
  folderId?: string | null;
  openTimeline?: boolean;
}

export interface PersistedLayout {
  openSpaceTabs: ClosableSpaceView[];
  extraTabs: WorkspaceTabMeta[];
  activeTab: string; // MainNavView | 'doc:...'
  notesSubView: NotesSubView;
  selectedFolderId: string; // '__all__' | '__root__' | folderId
  notesDisplayMode: 'card' | 'list';
  notesDisplayModeExplicit?: boolean;
  sidebarCollapsed: boolean;
}
