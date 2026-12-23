import React from 'react';
import { AppSidebar } from '../../features/layout/AppSidebar';
import { WorkspaceSwitcher } from '../../features/layout/WorkspaceSwitcher';
import type { WorkspaceShellProps } from './types';

interface EditorialMobileDrawerProps {
  shell: WorkspaceShellProps;
  open: boolean;
  onClose: () => void;
}

export const EditorialMobileDrawer: React.FC<EditorialMobileDrawerProps> = ({
  shell,
  open,
  onClose,
}) => {
  if (!open) return null;
  const {
    activeTab,
    folders,
    notes,
    labels,
    docTabs,
    dirtyMap,
    memoCount,
    trashCount,
    onSelectSpace,
    onOpenNote,
    onActivateDocTab,
    onCloseDocTab,
    onTogglePin,
    onToggleArchive,
    onDeleteNote,
    onOpenQuickCapture,
    onCreateDraftNote,
    onCreateDraftInFolder,
    onOpenCommandPalette,
    onOpenSettings,
    onDropNoteToFolder,
    activeWorkspace,
    workspaces,
    onSwitchWorkspace,
    onOpenWorkspaceSettings,
    onOpenWorkspaceCreator,
  } = shell;

  return (
        <div
          className="fixed inset-0 z-50 flex bg-[var(--color-overlay)] md:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <AppSidebar
            activeTab={activeTab}
            folders={folders}
            notes={notes}
            labels={labels}
            docTabs={docTabs}
            dirtyMap={dirtyMap}
            memoCount={memoCount}
            trashCount={trashCount}
            onSelectView={(v) => {
              onClose();
              onSelectSpace(v);
            }}
            onOpenNote={(nid) => {
              onClose();
              onOpenNote(nid);
            }}
            onActivateDocTab={(key) => {
              onClose();
              onActivateDocTab(key);
            }}
            onCloseDocTab={onCloseDocTab}
            onTogglePin={onTogglePin}
            onToggleArchive={onToggleArchive}
            onDelete={onDeleteNote}
            onOpenQuickCapture={() => {
              onClose();
              onOpenQuickCapture();
            }}
            onCreateDraftNote={() => {
              onClose();
              onCreateDraftNote();
            }}
            onCreateDraftInFolder={(fid) => {
              onClose();
              onCreateDraftInFolder(fid);
            }}
            onOpenCommandPalette={() => {
              onClose();
              onOpenCommandPalette();
            }}
            onOpenSettings={
              onOpenSettings
                ? () => {
                    onClose();
                    onOpenSettings();
                  }
                : undefined
            }
            onCollapse={() => onClose()}
            onDropNoteToFolder={onDropNoteToFolder}
            workspaceSwitcher={
              <WorkspaceSwitcher
                variant="sidebar"
                activeWorkspace={activeWorkspace}
                workspaces={workspaces}
                onSwitchWorkspace={onSwitchWorkspace}
                onOpenWorkspaceSettings={onOpenWorkspaceSettings}
                onOpenWorkspaceCreator={onOpenWorkspaceCreator}
              />
            }
          />
        </div>
  );
};
