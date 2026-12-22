import { useAuthEntitlements } from './useAuthEntitlements';
import { useDocumentTabCloseActions } from './workspaceController/useDocumentTabCloseActions';
import { useDocumentTabMeta } from './workspaceController/useDocumentTabMeta';
import { useDocumentTabs } from './workspaceController/useDocumentTabs';
import { useWorkspaceData } from './workspaceController/useWorkspaceData';
import { useWorkspaceLayout } from './workspaceController/useWorkspaceLayout';
import { useWorkspaceModals } from './workspaceController/useWorkspaceModals';
import { useWorkspaceNavigation } from './workspaceController/useWorkspaceNavigation';
import { useWorkspaceNoteActions } from './workspaceController/useWorkspaceNoteActions';
import { useWorkspaceShortcuts } from './workspaceController/useWorkspaceShortcuts';
import { useWorkspaceSwitching } from './workspaceController/useWorkspaceSwitching';

/**
 * Central Workspace Controller Hook.
 * Owns server state synchronization, space/document tab lifecycle, global shortcuts,
 * modal triggers, and shared document list actions (pin/archive/delete/promote/checklist).
 */
export function useWorkspaceController() {
  const { handlePossibleProError } = useAuthEntitlements();

  const meta = useDocumentTabMeta();
  const layoutState = useWorkspaceLayout({ resetTabMeta: meta.resetTabMeta });
  const data = useWorkspaceData({
    setLayout: layoutState.setLayout,
    shellIdRef: layoutState.shellIdRef,
  });
  const modals = useWorkspaceModals({ guardSampleWorkspace: data.guardSampleWorkspace });
  const navigation = useWorkspaceNavigation({
    setLayout: layoutState.setLayout,
    setZenMode: layoutState.setZenMode,
    setSettingsSection: layoutState.setSettingsSection,
    setNotesLabelPreset: layoutState.setNotesLabelPreset,
    setMemoLabelPreset: layoutState.setMemoLabelPreset,
    lastDocTabKeyRef: layoutState.lastDocTabKeyRef,
  });
  const tabs = useDocumentTabs({
    setLayout: layoutState.setLayout,
    guardSampleWorkspace: data.guardSampleWorkspace,
    allNotes: data.allNotes,
    archivedNotes: data.archivedNotes,
    setDirtyMap: meta.setDirtyMap,
    setSaveStateMap: meta.setSaveStateMap,
    setExternalTitles: meta.setExternalTitles,
    setActiveMemoId: modals.setActiveMemoId,
  });
  const tabClose = useDocumentTabCloseActions({
    layout: layoutState.layout,
    setLayout: layoutState.setLayout,
    setZenMode: layoutState.setZenMode,
    shellId: layoutState.shellId,
    shellIdRef: layoutState.shellIdRef,
    dirtyMap: meta.dirtyMap,
    saveStateMap: meta.saveStateMap,
  });
  const noteActions = useWorkspaceNoteActions({
    guardSampleWorkspace: data.guardSampleWorkspace,
    folders: data.folders,
    activeMemoId: modals.activeMemoId,
    setActiveMemoId: modals.setActiveMemoId,
    closeTabsForNoteId: tabClose.closeTabsForNoteId,
    openNoteTab: tabs.openNoteTab,
  });
  const switching = useWorkspaceSwitching({
    shellIdRef: layoutState.shellIdRef,
    setLayout: layoutState.setLayout,
    setZenMode: layoutState.setZenMode,
    setMemoLabelPreset: layoutState.setMemoLabelPreset,
    setNotesLabelPreset: layoutState.setNotesLabelPreset,
    resetTabMeta: meta.resetTabMeta,
    setActiveWorkspace: data.setActiveWorkspace,
    setWorkspaces: data.setWorkspaces,
    setActiveMemoId: modals.setActiveMemoId,
    setQuickCaptureOpen: modals.setQuickCaptureOpen,
    handlePossibleProError,
  });
  useWorkspaceShortcuts({
    setCommandOpen: modals.setCommandOpen,
    setLayout: layoutState.setLayout,
    setZenMode: layoutState.setZenMode,
  });

  const isEditingDoc = layoutState.layout.activeTab.startsWith('doc:');
  const effectiveZen = layoutState.zenMode && isEditingDoc;

  return {
    shellId: layoutState.shellId,
    layout: layoutState.layout,
    setLayout: layoutState.setLayout,
    settingsSection: layoutState.settingsSection,
    setSettingsSection: layoutState.setSettingsSection,
    zenMode: layoutState.zenMode,
    setZenMode: layoutState.setZenMode,
    effectiveZen,
    memoLabelPreset: layoutState.memoLabelPreset,
    setMemoLabelPreset: layoutState.setMemoLabelPreset,
    notesLabelPreset: layoutState.notesLabelPreset,
    setNotesLabelPreset: layoutState.setNotesLabelPreset,
    openLabelFilter: navigation.openLabelFilter,

    allNotes: data.allNotes,
    archivedNotes: data.archivedNotes,
    memos: data.memos,
    archivedMemos: data.archivedMemos,
    notes: data.notes,
    archivedOnlyNotes: data.archivedOnlyNotes,
    labels: data.labels,
    folders: data.folders,
    rootNoteCount: data.rootNoteCount,
    totalNoteCount: data.totalNoteCount,
    trashCount: data.trashCount,
    timeline: data.timeline,
    activeWorkspace: data.activeWorkspace,
    workspaces: data.workspaces,
    isSampleWorkspace: data.isSampleWorkspace,
    switchWorkspace: switching.switchWorkspace,
    createWorkspace: switching.createWorkspace,
    resetDemo: switching.resetDemo,

    activeMemoId: modals.activeMemoId,
    setActiveMemoId: modals.setActiveMemoId,
    quickCaptureOpen: modals.quickCaptureOpen,
    setQuickCaptureOpen: modals.setQuickCaptureOpen,
    commandOpen: modals.commandOpen,
    setCommandOpen: modals.setCommandOpen,
    dirtyMap: meta.dirtyMap,
    saveStateMap: meta.saveStateMap,
    externalTitles: meta.externalTitles,
    welcomeOpen: modals.welcomeOpen,
    isNewUser: modals.isNewUser,

    openWelcome: modals.openWelcome,
    closeWelcome: modals.closeWelcome,
    resetOnboarding: modals.resetOnboarding,
    openQuickCapture: modals.openQuickCapture,
    selectSpace: navigation.selectSpace,
    enterNotesWorkspace: navigation.enterNotesWorkspace,
    closeSpaceTab: navigation.closeSpaceTab,
    selectFolder: navigation.selectFolder,
    openNoteTab: tabs.openNoteTab,
    createDraftNoteTab: tabs.createDraftNoteTab,
    handleNoteBound: tabs.handleNoteBound,
    handleTitleSync: tabs.handleTitleSync,
    handleSaveState: tabs.handleSaveState,
    closeDocTab: tabClose.closeDocTab,
    closeOtherDocTabs: tabClose.closeOtherDocTabs,
    closeDocTabsToRight: tabClose.closeDocTabsToRight,
    closeAllDocTabs: tabClose.closeAllDocTabs,
    renameDocTab: tabs.renameDocTab,
    handleDropNoteToFolder: noteActions.handleDropNoteToFolder,
    toggleNotePin: noteActions.toggleNotePin,
    toggleNoteArchive: noteActions.toggleNoteArchive,
    deleteNoteItem: noteActions.deleteNoteItem,
    promoteMemoItem: noteActions.promoteMemoItem,
    toggleChecklistItem: noteActions.toggleChecklistItem,
  };
}

export type WorkspaceControllerState = ReturnType<typeof useWorkspaceController>;
