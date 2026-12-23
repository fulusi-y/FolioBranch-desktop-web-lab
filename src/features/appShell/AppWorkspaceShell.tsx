import React from 'react';
import { AppWorkspaceModals } from './AppWorkspaceModals';
import { AppWorkspaceViews } from './AppWorkspaceViews';
import type { AppShellState } from './useAppShell';

interface AppWorkspaceShellProps {
  shell: AppShellState;
}

export const AppWorkspaceShell: React.FC<AppWorkspaceShellProps> = ({ shell }) => {
  const {
    ws,
    ShellComponent,
    openSettingsDialog,
    openAccountSettings,
    openWorkspaceSettings,
    openWorkspaceCreator,
  } = shell;

  return (
    <>
      <ShellComponent
        activeTab={ws.layout.activeTab}
        openSpaceTabs={ws.layout.openSpaceTabs}
        docTabs={ws.layout.extraTabs}
        dirtyMap={ws.dirtyMap}
        selectedFolderId={ws.layout.selectedFolderId}
        sidebarCollapsed={ws.layout.sidebarCollapsed}
        zenMode={ws.effectiveZen}
        folders={ws.folders}
        notes={ws.notes}
        labels={ws.labels}
        memoCount={ws.memos.length}
        rootNoteCount={ws.rootNoteCount}
        totalNoteCount={ws.totalNoteCount}
        trashCount={ws.trashCount}
        onSelectSpace={ws.selectSpace}
        onEnterNotesWorkspace={ws.enterNotesWorkspace}
        onCloseSpaceTab={ws.closeSpaceTab}
        onSelectFolder={ws.selectFolder}
        onOpenNote={ws.openNoteTab}
        onActivateDocTab={(key) => ws.setLayout((prev) => ({ ...prev, activeTab: key }))}
        onCloseDocTab={ws.closeDocTab}
        onCloseOtherDocTabs={ws.closeOtherDocTabs}
        onCloseDocTabsToRight={ws.closeDocTabsToRight}
        onCloseAllDocTabs={ws.closeAllDocTabs}
        onRenameDocTab={ws.renameDocTab}
        onTogglePin={ws.toggleNotePin}
        onToggleArchive={ws.toggleNoteArchive}
        onDeleteNote={ws.deleteNoteItem}
        onCreateDraftNote={() => ws.createDraftNoteTab(null)}
        onCreateDraftInFolder={ws.createDraftNoteTab}
        onOpenQuickCapture={ws.openQuickCapture}
        onOpenCommandPalette={() => ws.setCommandOpen(true)}
        onOpenSettings={openSettingsDialog}
        onOpenAccountSettings={openAccountSettings}
        onOpenWelcome={ws.openWelcome}
        onToggleSidebar={(collapsed) => ws.setLayout((prev) => ({ ...prev, sidebarCollapsed: collapsed }))}
        onDropNoteToFolder={ws.handleDropNoteToFolder}
        activeWorkspace={ws.activeWorkspace}
        workspaces={ws.workspaces}
        onSwitchWorkspace={ws.switchWorkspace}
        onOpenWorkspaceSettings={openWorkspaceSettings}
        onOpenWorkspaceCreator={openWorkspaceCreator}
      >
        <AppWorkspaceViews shell={shell} />
      </ShellComponent>

      <AppWorkspaceModals shell={shell} />
    </>
  );
};
