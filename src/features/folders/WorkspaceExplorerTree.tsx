import React, { useMemo } from 'react';
import { ContextMenu, type ContextMenuEntry } from '../../components/ui/ContextMenu';
import { cn } from '../../lib/utils';
import { NoteContextMenu } from '../documents/NoteContextMenu';
import { buildExplorerMenuItems } from './workspaceExplorer/explorerMenuItems';
import { ExplorerDraftRow } from './workspaceExplorer/ExplorerDraftRow';
import { ExplorerFolderNode } from './workspaceExplorer/ExplorerFolderNode';
import { ExplorerNoteRow } from './workspaceExplorer/ExplorerNoteRow';
import { ExplorerToolbar } from './workspaceExplorer/ExplorerToolbar';
import { useWorkspaceExplorerController } from './workspaceExplorer/useWorkspaceExplorerController';
import type { WorkspaceExplorerTreeProps } from './workspaceExplorer/workspaceExplorerTypes';

/**
 * High-contrast, low-fatigue unified File & Folder Explorer (VS Code / Obsidian / Linear style):
 * - 3-tier visual hierarchy:
 *   1) Root folders & populated folders carry crisp weight & subtle warm folder hue; empty folders recede quietly.
 *   2) Active open file uses a crisp white paper card + 2.5px emerald left accent bar (matching the active top tab)
 *      and illuminates its ancestor folder guide line all the way to the root.
 *   3) Zero ghost chevrons on empty leaf folders; compact inline filter, locate-active-file, and collapse-all actions.
 * - Guaranteed bi-directional sync: switching any document tab ALWAYS expands its full ancestor chain
 *   (even previously collapsed folders), clears stale folder focus, and scrolls the active file into view.
 */
export const WorkspaceExplorerTree: React.FC<WorkspaceExplorerTreeProps> = (props) => {
  const explorer = useWorkspaceExplorerController(props);
  const {
    tree,
    notesByFolder,
    draftsByFolder,
    actions,
    folders,
    setFocusedFolderId,
    menu,
    setMenu,
    handleDrop,
    onOpenNote,
    onActivateDocTab,
    onCreateDraftInFolder,
    onCloseDocTab,
    onTogglePin,
    onToggleArchive,
    onDelete,
  } = explorer;

  const menuItems = useMemo<ContextMenuEntry[]>(
    () =>
      buildExplorerMenuItems({
        menu,
        actions,
        folders,
        setFocusedFolderId,
        onCreateDraftInFolder,
        onActivateDocTab,
        onCloseDocTab,
      }),
    [menu, actions, folders, onCreateDraftInFolder, onActivateDocTab, onCloseDocTab],
  );

  const rootNotes = notesByFolder.get('__root__') ?? [];
  const rootDrafts = draftsByFolder.get('__root__') ?? [];

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        actions.setDragTargetId('__root__');
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) {
          actions.setDragTargetId((cur) => (cur === '__root__' ? null : cur));
        }
      }}
      onDrop={(e) => handleDrop(e, null)}
      className={cn(
        'rounded-lg transition-colors',
        actions.dragTargetId === '__root__' && 'ring-1 ring-[color-mix(in_srgb,var(--color-accent)_50%,transparent)] bg-[var(--color-accent)]/[0.04]'
      )}
    >
      <ExplorerToolbar explorer={explorer} />

      {/* Unified Root Hierarchy: Folders + Root Drafts + Root Files */}
      <div role="tree" className="space-y-0.5">
        {tree.map((node) => (
          <ExplorerFolderNode key={node.id} node={node} explorer={explorer} />
        ))}
        {(rootDrafts.length > 0 || rootNotes.length > 0) && tree.length > 0 ? (
          <div className="my-1.5 border-t border-[var(--color-border)]/60" />
        ) : null}
        {rootDrafts.map((tab) => (
          <ExplorerDraftRow key={tab.key} tab={tab} explorer={explorer} />
        ))}
        {rootNotes.map((note) => (
          <ExplorerNoteRow key={note.id} note={note} explorer={explorer} />
        ))}

        {tree.length === 0 && rootNotes.length === 0 && rootDrafts.length === 0 ? (
          <div className="px-2.5 py-4 text-center text-xs text-[var(--color-text-faint)]">
            暂无笔记，点击上方「新笔记」开始书写
          </div>
        ) : null}
      </div>
      {menu?.kind === 'note' ? (
        <NoteContextMenu
          note={menu.note}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          onOpen={(note) => onOpenNote(note.id)}
          onTogglePin={onTogglePin}
          onToggleArchive={onToggleArchive}
          onDelete={onDelete}
        />
      ) : menu && menuItems.length > 0 ? (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          items={menuItems}
          onClose={() => setMenu(null)}
          ariaLabel={menu.kind === 'folder' ? `文件夹：${menu.node.name}` : '草稿标签操作'}
        />
      ) : null}
    </div>
  );
};
