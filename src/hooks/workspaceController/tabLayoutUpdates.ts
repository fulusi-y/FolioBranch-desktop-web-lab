import type { PersistedLayout, WorkspaceTabMeta } from '../usePrefs';
import type { DocumentTabSaveEntry } from './workspaceControllerTypes';

export function pruneStaleDocTabs(
  layout: PersistedLayout,
  validIds: Set<string>,
  shellId: string,
): PersistedLayout {
  const hasStale = layout.extraTabs.some((t) => t.noteId !== null && !validIds.has(t.noteId));
  if (!hasStale) return layout;
  const nextExtra = layout.extraTabs.filter((t) => t.noteId === null || validIds.has(t.noteId));
  const activeStillValid =
    !layout.activeTab.startsWith('doc:') || nextExtra.some((t) => t.key === layout.activeTab);
  const fallbackTab = shellId === 'sidebar' ? 'notes' : 'today';
  const nextActive = activeStillValid ? layout.activeTab : (nextExtra[0]?.key ?? fallbackTab);
  return { ...layout, extraTabs: nextExtra, activeTab: nextActive };
}

export function tabHasUnsavedChanges(
  tab: WorkspaceTabMeta,
  dirtyMap: Record<string, boolean>,
  saveStateMap: Record<string, DocumentTabSaveEntry>,
): boolean {
  return (
    (tab.noteId === null && Boolean(dirtyMap[tab.key])) ||
    saveStateMap[tab.key]?.state === 'error'
  );
}

export function removeDocTab(
  layout: PersistedLayout,
  tabKey: string,
  shellId: string,
): PersistedLayout {
  const idx = layout.extraTabs.findIndex((t) => t.key === tabKey);
  if (idx === -1) return layout;
  const nextExtra = layout.extraTabs.filter((t) => t.key !== tabKey);
  let nextActive = layout.activeTab;
  if (layout.activeTab === tabKey) {
    if (nextExtra[idx]) nextActive = nextExtra[idx].key;
    else if (nextExtra[idx - 1]) nextActive = nextExtra[idx - 1].key;
    else if (shellId === 'sidebar') nextActive = 'notes';
    else if (layout.openSpaceTabs.includes('notes')) nextActive = 'notes';
    else nextActive = 'today';
  }
  return { ...layout, extraTabs: nextExtra, activeTab: nextActive };
}

export function removeOtherDocTabs(
  layout: PersistedLayout,
  keepTabKey: string,
): PersistedLayout {
  const kept = layout.extraTabs.filter((t) => t.key === keepTabKey);
  return {
    ...layout,
    extraTabs: kept,
    activeTab: kept.length > 0 ? keepTabKey : layout.activeTab,
  };
}

export function removeDocTabsToRight(
  layout: PersistedLayout,
  anchorTabKey: string,
  closingKeys: Set<string>,
): PersistedLayout {
  const idx = layout.extraTabs.findIndex((tab) => tab.key === anchorTabKey);
  if (idx === -1) return layout;
  const nextExtra = layout.extraTabs.slice(0, idx + 1);
  const nextActive = closingKeys.has(layout.activeTab) ? anchorTabKey : layout.activeTab;
  return { ...layout, extraTabs: nextExtra, activeTab: nextActive };
}

export function clearDocTabs(layout: PersistedLayout, shellId: string): PersistedLayout {
  const nextActive = layout.activeTab.startsWith('doc:')
    ? shellId === 'sidebar'
      ? 'notes'
      : layout.openSpaceTabs.includes('notes')
        ? 'notes'
        : 'today'
    : layout.activeTab;
  return { ...layout, extraTabs: [], activeTab: nextActive };
}

export function removeTabsForNote(
  layout: PersistedLayout,
  noteId: string,
  shellId: string,
): PersistedLayout {
  const hasMatch = layout.extraTabs.some((t) => t.noteId === noteId);
  if (!hasMatch) return layout;
  const nextExtra = layout.extraTabs.filter((t) => t.noteId !== noteId);
  const removedActive = layout.extraTabs.some(
    (t) => t.noteId === noteId && t.key === layout.activeTab,
  );
  const fallback = shellId === 'sidebar' ? 'notes' : 'today';
  const nextActive = removedActive ? (nextExtra[0]?.key ?? fallback) : layout.activeTab;
  return { ...layout, extraTabs: nextExtra, activeTab: nextActive };
}

export function resetTabsForWorkspaceSwitch(
  layout: PersistedLayout,
  shellId: string,
): PersistedLayout {
  return {
    ...layout,
    extraTabs: [],
    selectedFolderId: '__all__',
    activeTab: layout.activeTab.startsWith('doc:')
      ? shellId === 'sidebar'
        ? 'notes'
        : 'today'
      : layout.activeTab,
  };
}
