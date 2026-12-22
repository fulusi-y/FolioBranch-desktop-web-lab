import React from 'react';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  folderPath,
  type FolderTreeNode,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { WorkspaceExplorerState } from './useWorkspaceExplorerController';

interface ExplorerFolderHeaderProps {
  node: FolderTreeNode;
  explorer: WorkspaceExplorerState;
  recursiveCount: number;
  isEmptyBranch: boolean;
  hasExpandableContent: boolean;
  isExpanded: boolean;
  isFocused: boolean;
  isOnActivePath: boolean;
  isDragOver: boolean;
  isTopLevel: boolean;
}

export const ExplorerFolderHeader: React.FC<ExplorerFolderHeaderProps> = ({
  node,
  explorer,
  recursiveCount,
  isEmptyBranch,
  hasExpandableContent,
  isExpanded,
  isFocused,
  isOnActivePath,
  isDragOver,
  isTopLevel,
}) => {
  const {
    folders,
    actions,
    setFocusedFolderId,
    setMenu,
    handleDrop,
    handleFolderToggle,
    onCreateDraftInFolder,
  } = explorer;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        actions.setDragTargetId(node.id);
      }}
      onDragLeave={() => actions.setDragTargetId((cur) => (cur === node.id ? null : cur))}
      onDrop={(e) => handleDrop(e, node.id)}
      onClick={() => handleFolderToggle(node.id, hasExpandableContent)}
      onContextMenu={(event) => {
        if ((event.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return;
        event.preventDefault();
        event.stopPropagation();
        setMenu({ kind: 'folder', node, x: event.clientX, y: event.clientY });
      }}
      className={cn(
        'group flex cursor-pointer items-center justify-between gap-1 rounded-lg px-1.5 py-1.5 text-xs transition-colors',
        isFocused
          ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
          : isOnActivePath
            ? 'text-[var(--color-text)] font-medium hover:bg-[var(--color-surface-subtle)]/80 dark:hover:bg-[var(--color-surface-raised)]'
            : isEmptyBranch
              ? 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]/60 hover:text-[var(--color-text-secondary)] dark:hover:bg-[var(--color-surface-raised)] dark:hover:text-[var(--color-text-secondary)]'
              : isTopLevel
                ? 'text-[var(--color-text-muted)] font-medium hover:bg-[var(--color-surface-subtle)]/80 dark:hover:bg-[var(--color-surface-raised)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]/80 dark:hover:bg-[var(--color-surface-raised)]',
        isDragOver && 'ring-1 ring-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]'
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1">
        <span
          className={cn(
            'flex h-4 w-4 shrink-0 items-center justify-center rounded text-[var(--color-text-faint)]',
            !hasExpandableContent && 'invisible'
          )}
        >
          <ChevronRight
            className={cn(
              'h-3 w-3 transition-transform duration-150',
              isExpanded && hasExpandableContent && 'rotate-90',
              isOnActivePath && 'text-[var(--color-accent)]'
            )}
          />
        </span>
        {isExpanded && hasExpandableContent ? (
          <FolderOpen
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-colors',
              isOnActivePath
                ? 'text-[var(--color-accent)]'
                : isEmptyBranch
                  ? 'text-[var(--color-text-muted)]'
                  : 'text-[color-mix(in_srgb,var(--color-highlight-strong)_75%,transparent)] dark:text-[color-mix(in_srgb,var(--color-highlight)_75%,transparent)]'
            )}
          />
        ) : (
          <Folder
            className={cn(
              'h-3.5 w-3.5 shrink-0 transition-colors',
              isOnActivePath
                ? 'text-[var(--color-accent)]'
                : isEmptyBranch
                  ? 'text-[var(--color-text-muted)]'
                  : 'text-[color-mix(in_srgb,var(--color-highlight-strong)_70%,transparent)] dark:text-[color-mix(in_srgb,var(--color-highlight)_70%,transparent)]'
            )}
          />
        )}

        {actions.renamingId === node.id ? (
          <input
            autoFocus
            value={actions.renameValue}
            onChange={(e) => actions.setRenameValue(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onBlur={() => actions.submitRename(node.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) actions.submitRename(node.id);
              if (e.key === 'Escape') actions.cancelRename();
            }}
            className="w-full rounded bg-[var(--color-surface)] px-1.5 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          />
        ) : (
          <span className="truncate">{node.name}</span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        {recursiveCount > 0 ? (
          <span
            className={cn(
              'px-1 text-2xs tabular-nums group-hover:hidden',
              isOnActivePath
                ? 'text-[color-mix(in_srgb,var(--color-accent-strong)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)] font-medium'
                : 'text-[var(--color-text-muted)]'
            )}
          >
            {recursiveCount}
          </span>
        ) : null}
        <div
          className="hidden items-center gap-0.5 group-hover:flex"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              setFocusedFolderId(node.id);
              actions.expandIds(folderPath(folders, node.id).map((f) => f.id));
              onCreateDraftInFolder(node.id);
            }}
            className="rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-accent-strong)] dark:hover:bg-[var(--color-surface)]/10 dark:hover:text-[var(--color-accent)]"
            title="在此文件夹新建笔记"
            aria-label="在此文件夹新建笔记"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              actions.expandIds(folderPath(folders, node.id).map((f) => f.id));
              actions.startCreate(node.id);
            }}
            className="rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface)]/10"
            title="新建子文件夹"
            aria-label="新建子文件夹"
          >
            <FolderPlus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => actions.startRename(node)}
            className="rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface)]/10"
            title="重命名"
            aria-label="重命名"
          >
            <Pencil className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => actions.deleteFolder(node)}
            className="rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)]"
            title="删除文件夹"
            aria-label="删除文件夹"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
