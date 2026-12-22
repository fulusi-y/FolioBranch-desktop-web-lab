import React from 'react';
import type { FolderTreeNode } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { ExplorerDraftRow } from './ExplorerDraftRow';
import { ExplorerFolderHeader } from './ExplorerFolderHeader';
import { ExplorerNoteRow } from './ExplorerNoteRow';
import type { WorkspaceExplorerState } from './useWorkspaceExplorerController';

interface ExplorerFolderNodeProps {
  node: FolderTreeNode;
  explorer: WorkspaceExplorerState;
}

export const ExplorerFolderNode: React.FC<ExplorerFolderNodeProps> = ({ node, explorer }) => {
  const {
    matchingFolderIds,
    notesByFolder,
    draftsByFolder,
    recursiveCountMap,
    focusedFolderId,
    activeAncestorSet,
    actions,
    isFolderExpanded,
  } = explorer;

  if (matchingFolderIds && !matchingFolderIds.has(node.id)) return null;

  const folderNotes = notesByFolder.get(node.id) ?? [];
  const folderDrafts = draftsByFolder.get(node.id) ?? [];
  const recursiveCount = recursiveCountMap.get(node.id) ?? 0;
  const isEmptyBranch = recursiveCount === 0;
  const hasExpandableContent =
    node.children.length > 0 || folderNotes.length > 0 || folderDrafts.length > 0;
  const isExpanded = isFolderExpanded(node.id);
  const isFocused = focusedFolderId === node.id;
  const isOnActivePath = activeAncestorSet.has(node.id);
  const isDragOver = actions.dragTargetId === node.id;
  const isTopLevel = node.depth === 0;

  return (
    <div
      role="treeitem"
      aria-expanded={hasExpandableContent ? isExpanded : undefined}
      className={cn(isTopLevel && 'mt-0.5 first:mt-0')}
    >
      <ExplorerFolderHeader
        node={node}
        explorer={explorer}
        recursiveCount={recursiveCount}
        isEmptyBranch={isEmptyBranch}
        hasExpandableContent={hasExpandableContent}
        isExpanded={isExpanded}
        isFocused={isFocused}
        isOnActivePath={isOnActivePath}
        isDragOver={isDragOver}
        isTopLevel={isTopLevel}
      />

      {actions.creatingParentId === node.id ? (
        <div className="ml-[13px] mt-1 border-l border-[var(--color-border-subtle)] pl-2.5 pr-1 border-[var(--color-border)]">
          <input
            autoFocus
            value={actions.newFolderName}
            onChange={(e) => actions.setNewFolderName(e.target.value)}
            onBlur={actions.submitCreate}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) actions.submitCreate();
              if (e.key === 'Escape') actions.cancelCreate();
            }}
            placeholder="子文件夹名，回车创建…"
            className="w-full rounded-md border border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] bg-[var(--color-surface)] px-2 py-1 text-xs focus:outline-none"
          />
        </div>
      ) : null}

      {isExpanded && hasExpandableContent ? (
        <div
          role="group"
          className={cn(
            'ml-[13px] mt-0.5 space-y-0.5 border-l pl-1.5 transition-colors',
            isOnActivePath
              ? 'border-[color-mix(in_srgb,var(--color-accent)_35%,transparent)] dark:border-[color-mix(in_srgb,var(--color-accent)_35%,transparent)]'
              : 'border-[var(--color-border-subtle)]'
          )}
        >
          {node.children.map((child) => (
            <ExplorerFolderNode key={child.id} node={child} explorer={explorer} />
          ))}
          {folderDrafts.map((tab) => (
            <ExplorerDraftRow key={tab.key} tab={tab} explorer={explorer} />
          ))}
          {folderNotes.map((note) => (
            <ExplorerNoteRow key={note.id} note={note} explorer={explorer} />
          ))}
        </div>
      ) : null}
    </div>
  );
};
