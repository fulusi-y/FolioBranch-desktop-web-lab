import { DEFAULT_PREFERENCE_VALUES } from '../../appearance/contracts/packs';
import { loadAppearancePreferences } from '../../appearance/preferences';
import {
  DEFAULT_LAYOUT,
  KEY_LAYOUT,
  VALID_CLOSABLE_SPACES,
} from './prefsConstants';
import type {
  ClosableSpaceView,
  NotesSubView,
  PersistedLayout,
  WorkspaceTabMeta,
} from './prefsTypes';

// ---------- Tab & Workspace Layout Persistence ----------
export function loadLayout(): PersistedLayout {
  const resolvedLayout =
    loadAppearancePreferences().layout ?? DEFAULT_PREFERENCE_VALUES.layout;
  const defaultNotesDisplayMode: 'card' | 'list' =
    resolvedLayout === 'editorial' ? 'list' : 'card';
  try {
    const raw = localStorage.getItem(KEY_LAYOUT);
    if (!raw) return { ...DEFAULT_LAYOUT, notesDisplayMode: defaultNotesDisplayMode };
    const parsed = JSON.parse(raw);
    let activeTab = typeof parsed?.activeTab === 'string' ? parsed.activeTab : 'today';
    const notesSubView: NotesSubView =
      parsed?.notesSubView === 'timeline' || parsed?.notesSubView === 'trash' ? parsed.notesSubView : 'folder';

    const openSpaceTabs: ClosableSpaceView[] = Array.isArray(parsed?.openSpaceTabs)
      ? Array.from(
          new Set(
            parsed.openSpaceTabs.filter(
              (v: unknown): v is ClosableSpaceView =>
                typeof v === 'string' && VALID_CLOSABLE_SPACES.has(v as ClosableSpaceView)
            )
          )
        )
      : [...DEFAULT_LAYOUT.openSpaceTabs];

    const extraTabs: WorkspaceTabMeta[] = Array.isArray(parsed?.extraTabs)
      ? parsed.extraTabs.filter(
          (t: unknown): t is WorkspaceTabMeta =>
            typeof t === 'object' &&
            t !== null &&
            typeof (t as WorkspaceTabMeta).key === 'string' &&
            (t as WorkspaceTabMeta).key !== 'settings'
        )
      : [];

    const validStatic = new Set(['today', 'memo', 'notes', 'labels', 'timeline', 'trash', 'settings']);
    if (!validStatic.has(activeTab) && !extraTabs.some((t) => t.key === activeTab)) {
      activeTab = 'today';
    }

    const notesDisplayModeExplicit = parsed?.notesDisplayModeExplicit === true;
    const storedDisplayMode: 'card' | 'list' | null =
      parsed?.notesDisplayMode === 'list' || parsed?.notesDisplayMode === 'card'
        ? parsed.notesDisplayMode
        : null;

    return {
      openSpaceTabs,
      extraTabs,
      activeTab,
      notesSubView,
      selectedFolderId: typeof parsed?.selectedFolderId === 'string' ? parsed.selectedFolderId : '__all__',
      notesDisplayMode:
        notesDisplayModeExplicit && storedDisplayMode ? storedDisplayMode : defaultNotesDisplayMode,
      notesDisplayModeExplicit,
      sidebarCollapsed: Boolean(parsed?.sidebarCollapsed),
    };
  } catch {
    return { ...DEFAULT_LAYOUT, notesDisplayMode: defaultNotesDisplayMode };
  }
}

export function saveLayout(layout: PersistedLayout): void {
  try {
    localStorage.setItem(KEY_LAYOUT, JSON.stringify(layout));
  } catch {
    // ignore
  }
}
