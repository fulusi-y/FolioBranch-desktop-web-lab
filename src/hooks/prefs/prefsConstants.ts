import type { IconPackId } from '../../lib/gitkeep';
import type {
  ClosableSpaceView,
  GitKeepPrefs,
  PersistedLayout,
} from './prefsTypes';

// ---------- Event Bus Names ----------
export const EVT_PREFS = 'gitkeep:prefs-changed';
export const EVT_CAPTURE = 'gitkeep:capture-surface-changed';
export const EVT_OPEN_SETTINGS = 'gitkeep:open-settings';
export const EVT_OPEN_SPACE = 'gitkeep:open-space';
export const EVT_DATA_CHANGED = 'gitkeep:data-changed';
export const EVT_THEME_MODE = 'gitkeep:theme-mode-changed';
export const EVT_SHELL = 'gitkeep:workspace-shell-changed';
export const EVT_LAYOUT_RESET = 'gitkeep:layout-reset';

export const DEFAULT_PREFS: GitKeepPrefs = {
  mdTheme: 'paper',
  mdCustomCss: '',
  sourceSplitDefault: false,
  iconPack: 'duotone-craft',
  showRailLabels: false,
  showThemeArtwork: true,
};

export const LEGACY_THEME_MAP: Record<string, string> = {
  clean: 'paper',
  sepia: 'newsprint',
  reading: 'newsprint',
};

export const LEGACY_EDITOR_MAP: Record<string, string> = {
  live: 'wysiwyg',
  plain: 'source',
  split: 'source',
};

export const LEGACY_CAPTURE_MAP: Record<string, string> = {
  live: 'quick',
  paragraph: 'quick',
};

export const KEY_PREFS = 'gitkeep.prefs';
export const KEY_EDITOR_PREFS = 'gitkeep.editorPrefs';
export const KEY_CAPTURE_SURFACE = 'gitkeep.captureSurface';
export const KEY_THEME_MODE = 'gitkeep.themeMode';
export const KEY_SHELL = 'gitkeep.workspaceShell';
export const KEY_LAYOUT = 'gitkeep.layout';

export const VALID_ICON_PACKS = new Set<IconPackId>([
  'duotone-craft',
  'editorial-line',
  'swiss-sharp',
  'soft-solid',
]);

export const DEFAULT_LAYOUT: PersistedLayout = {
  openSpaceTabs: ['memo', 'notes', 'labels'],
  extraTabs: [],
  activeTab: 'today',
  notesSubView: 'folder',
  selectedFolderId: '__all__',
  notesDisplayMode: 'card',
  notesDisplayModeExplicit: false,
  sidebarCollapsed: false,
};

export const VALID_CLOSABLE_SPACES = new Set<ClosableSpaceView>([
  'memo',
  'notes',
  'labels',
  'timeline',
  'trash',
  'settings',
]);
