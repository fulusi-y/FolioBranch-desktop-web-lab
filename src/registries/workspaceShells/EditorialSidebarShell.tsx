import React, { useState } from 'react';
import {
  FileText,
  Menu,
  PanelLeftOpen,
  Plus,
} from 'lucide-react';
import { ThemeBackdrop } from '../../components/ui/ThemeBackdrop';
import { WorkspaceTabStrip } from '../../components/ui/TabStrip';
import { AccountHubMenu } from '../../features/layout/AccountHubMenu';
import { ActivityRail } from '../../features/layout/ActivityRail';
import { FileExplorerPanel } from '../../features/layout/FileExplorerPanel';
import { WorkspaceSwitcher } from '../../features/layout/WorkspaceSwitcher';
import { cn } from '../../lib/utils';
import { EditorialMobileDrawer } from './EditorialMobileDrawer';
import type { WorkspaceShellProps } from './types';

export const EditorialSidebarShell: React.FC<WorkspaceShellProps> = (props) => {
  const {
  activeTab,
  docTabs,
  dirtyMap,
  sidebarCollapsed,
  zenMode,
  folders,
  notes,
  labels,
  memoCount,
  trashCount,
  onSelectSpace,
  onEnterNotesWorkspace,
  onOpenNote,
  onActivateDocTab,
  onCloseDocTab,
  onCloseOtherDocTabs,
  onCloseDocTabsToRight,
  onCloseAllDocTabs,
  onRenameDocTab,
  onTogglePin,
  onToggleArchive,
  onDeleteNote,
  onCreateDraftNote,
  onCreateDraftInFolder,
  onOpenQuickCapture,
  onOpenCommandPalette,
  onOpenSettings,
  onOpenWelcome,
  onToggleSidebar,
  onDropNoteToFolder,
  activeWorkspace,
  workspaces,
  onSwitchWorkspace,
  onOpenWorkspaceSettings,
  onOpenWorkspaceCreator,
  children,
} = props;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isNotesMode = activeTab === 'notes' || activeTab.startsWith('doc:');
  const isViewingDoc = activeTab.startsWith('doc:');
  // Mode 1 (笔记写作台): Show Explorer drawer + multi-tab doc header.
  // Mode 2 (知识聚合空间): Hide Explorer drawer & desktop top bar to maximize full-width canvas.
  const showDocTabs = isViewingDoc && docTabs.length > 0;
  const showDesktopHeader = !zenMode && isNotesMode && (showDocTabs || sidebarCollapsed);

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <ThemeBackdrop />
      <div className="relative z-10 flex h-full w-full overflow-hidden">
      {/* Desktop Left Chrome: Always-on ActivityRail + Contextual Full-Height FileExplorerPanel */}
      {!zenMode ? (
        <div className="hidden md:flex h-full shrink-0">
          <ActivityRail
            activeTab={activeTab}
            sidebarCollapsed={sidebarCollapsed}
            openDocCount={docTabs.length}
            memoCount={memoCount}
            labelCount={labels.length}
            trashCount={trashCount}
            onEnterNotesWorkspace={onEnterNotesWorkspace ?? (() => onSelectSpace('notes'))}
            onSelectSpace={onSelectSpace}
            onOpenQuickCapture={onOpenQuickCapture}
            onOpenCommandPalette={onOpenCommandPalette}
            accountHub={
              <AccountHubMenu
                variant="rail"
                activeWorkspace={activeWorkspace}
                workspaces={workspaces}
                onSwitchWorkspace={onSwitchWorkspace}
                onOpenSettings={(sec) =>
                  onOpenSettings ? onOpenSettings(sec) : onSelectSpace('settings')
                }
                onOpenWelcome={onOpenWelcome}
              />
            }
          />
          {isNotesMode && !sidebarCollapsed ? (
            <FileExplorerPanel
              folders={folders}
              notes={notes}
              docTabs={docTabs}
              activeTab={activeTab}
              dirtyMap={dirtyMap}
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
              onOpenNote={onOpenNote}
              onActivateDocTab={onActivateDocTab}
              onCloseDocTab={onCloseDocTab}
              onCreateDraftNote={onCreateDraftNote}
              onCreateDraftInFolder={onCreateDraftInFolder}
              onDropNoteToFolder={onDropNoteToFolder}
              onTogglePin={onTogglePin}
              onToggleArchive={onToggleArchive}
              onDelete={onDeleteNote}
              onCollapse={() => onToggleSidebar(true)}
            />
          ) : null}
        </div>
      ) : null}


      <EditorialMobileDrawer
        shell={props}
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col h-full overflow-hidden">
        {!zenMode ? (
          <header
            className={cn(
              'ui-frosted-bar relative z-40 flex h-11 shrink-0 items-center gap-1.5 border-b border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] px-3 select-none',
              !showDesktopHeader && 'md:hidden'
            )}
          >
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)] md:hidden"
              aria-label="打开导航"
              title="打开导航"
            >
              <Menu className="h-4 w-4" />
            </button>

            {sidebarCollapsed && isNotesMode ? (
              <button
                type="button"
                onClick={() => onToggleSidebar(false)}
                className="hidden md:flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
                aria-label="展开目录栏"
                title="展开目录栏 (⌘\)"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            ) : null}

            {showDocTabs ? (
              <WorkspaceTabStrip
                activeTab={activeTab}
                docTabs={docTabs}
                dirtyMap={dirtyMap}
                fadeBgClass="from-[var(--color-bg)] from-[var(--color-bg)]"
                onActivateDocTab={onActivateDocTab}
                onCloseDocTab={onCloseDocTab}
                onCloseOtherDocTabs={onCloseOtherDocTabs}
                onCloseDocTabsToRight={onCloseDocTabsToRight}
                onCloseAllDocTabs={onCloseAllDocTabs}
                onRenameDocTab={onRenameDocTab}
                trailingSlot={
                  <button
                    type="button"
                    onClick={onCreateDraftNote}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]/60 hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
                    aria-label="新建笔记标签"
                    title="新建笔记标签"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                }
              />
            ) : (
              <div className="flex flex-1 items-center justify-between gap-2">
                <WorkspaceSwitcher
                  variant="bar"
                  className="min-w-0 md:hidden"
                  activeWorkspace={activeWorkspace}
                  workspaces={workspaces}
                  onSwitchWorkspace={onSwitchWorkspace}
                  onOpenWorkspaceSettings={onOpenWorkspaceSettings}
                  onOpenWorkspaceCreator={onOpenWorkspaceCreator}
                />
                <span className="hidden md:inline text-xs text-[var(--color-text-muted)]">目录栏已收起 · 按 ⌘\ 快速展开</span>
                <div className="flex items-center gap-2">
                  {docTabs.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => onActivateDocTab(docTabs[docTabs.length - 1].key)}
                      className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[var(--color-accent-strong)] hover:bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>返回文档 ({docTabs.length})</span>
                    </button>
                  ) : null}
                </div>
              </div>
            )}
          </header>
        ) : null}

        <div className="relative flex-1 min-h-0 overflow-hidden">
          <div className="relative z-10 h-full min-h-0">{children}</div>
        </div>
      </div>
      </div>
    </div>
  );
};
