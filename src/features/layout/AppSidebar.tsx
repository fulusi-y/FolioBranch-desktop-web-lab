import React from 'react';
import { AppSidebarFooter } from './appSidebar/AppSidebarFooter';
import { AppSidebarNav } from './appSidebar/AppSidebarNav';
import { AppSidebarTop } from './appSidebar/AppSidebarTop';
import type { AppSidebarProps } from './appSidebar/appSidebarModel';
import { useAppSidebar } from './appSidebar/useAppSidebar';

export type { AppSidebarProps };

export const AppSidebar: React.FC<AppSidebarProps> = ({
  activeTab,
  folders,
  notes,
  labels,
  docTabs,
  dirtyMap,
  memoCount,
  trashCount,
  onSelectView,
  onOpenNote,
  onActivateDocTab,
  onCloseDocTab,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onOpenQuickCapture,
  onCreateDraftNote,
  onCreateDraftInFolder,
  onOpenCommandPalette,
  onOpenSettings,
  onCollapse,
  onDropNoteToFolder,
  workspaceSwitcher,
}) => {
  const sidebar = useAppSidebar(activeTab);

  return (
    <aside className="flex h-full w-[252px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-bg-subtle)] select-none">
      <AppSidebarTop
        workspaceSwitcher={workspaceSwitcher}
        onOpenCommandPalette={onOpenCommandPalette}
        onCollapse={onCollapse}
        onOpenQuickCapture={onOpenQuickCapture}
        onCreateDraftNote={onCreateDraftNote}
      />

      <AppSidebarNav
        activeTab={activeTab}
        folders={folders}
        notes={notes}
        labels={labels}
        docTabs={docTabs}
        dirtyMap={dirtyMap}
        memoCount={memoCount}
        trashCount={trashCount}
        isViewingDoc={sidebar.isViewingDoc}
        onSelectView={onSelectView}
        onOpenNote={onOpenNote}
        onActivateDocTab={onActivateDocTab}
        onCloseDocTab={onCloseDocTab}
        onCreateDraftInFolder={onCreateDraftInFolder}
        onDropNoteToFolder={onDropNoteToFolder}
        onTogglePin={onTogglePin}
        onToggleArchive={onToggleArchive}
        onDelete={onDelete}
      />

      <AppSidebarFooter
        sidebar={sidebar}
        activeTab={activeTab}
        onSelectView={onSelectView}
        onOpenSettings={onOpenSettings}
        onCollapse={onCollapse}
      />
    </aside>
  );
};
