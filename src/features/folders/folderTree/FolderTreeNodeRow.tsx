import React from 'react';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FolderPlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import type { FolderTreeNode } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { FolderTreeNodeView } from './folderTreeTypes';

interface FolderTreeNodeRowProps {
  node: FolderTreeNode;
  view: FolderTreeNodeView;
}

export const FolderTreeNodeRow: React.FC<FolderTreeNodeRowProps> = ({ node, view }) => {
  const {
    actions,
    isEditorial,
    defaultCollapsed,
    selectedFolderId,
    isFolderSelectionActive,
    hoverItemClassName,
    handleDrop,
    onSelectFolder,
    setMenu,
  } = view;

  const isExpanded =
    actions.expanded[node.id] !== undefined ? actions.expanded[node.id] : !defaultCollapsed;
  const isSelected = isFolderSelectionActive && selectedFolderId === node.id;
  const isDragOver = actions.dragTargetId === node.id;
  const hasChildren = node.children.length > 0;

  return (
    <div role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined} aria-selected={isSelected}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          actions.setDragTargetId(node.id);
        }}
        onDragLeave={() => actions.setDragTargetId((cur) => (cur === node.id ? null : cur))}
        onDrop={(e) => handleDrop(e, node.id)}
        onClick={() => onSelectFolder(node.id)}
        onContextMenu={(event) => {
          if ((event.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return;
          event.preventDefault();
          event.stopPropagation();
          setMenu({ node, x: event.clientX, y: event.clientY });
        }}
        className={cn(
          'group flex cursor-pointer items-center justify-between gap-1 text-xs transition-colors',
          isEditorial
            ? 'border-l-2 border-transparent py-2 pl-2.5 pr-1'
            : 'rounded-lg px-2 py-1.5',
          isSelected
            ? isEditorial
              ? 'border-[var(--color-accent)] text-[var(--color-text)] font-medium'
              : 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
            : cn('text-[var(--color-text-secondary)]', hoverItemClassName),
          isDragOver && 'ring-1 ring-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]'
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (hasChildren) actions.toggleExpand(node.id, isExpanded);
            }}
            className={cn('flex h-4 w-4 shrink-0 items-center justify-center rounded text-[var(--color-text-faint)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] dark:hover:bg-[var(--color-surface)]/10', !hasChildren && 'invisible')}
            aria-label="展开或折叠"
            title="展开或折叠"
          >
            <ChevronRight className={cn('h-3 w-3 transition-transform duration-150', isExpanded && 'rotate-90')} />
          </button>
          {isSelected || (hasChildren && isExpanded) ? (
            <FolderOpen className={cn('h-3.5 w-3.5 shrink-0', isSelected ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]')} />
          ) : (
            <Folder className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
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
          <span className="text-2xs text-[var(--color-text-faint)] tabular-nums group-hover:hidden">
            {node.noteCount || ''}
          </span>
          <div className="hidden items-center gap-0.5 group-hover:flex" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => actions.startCreate(node.id)}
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

      {actions.creatingParentId === node.id ? (
        <div className="ml-[15px] mt-1 border-l border-[var(--color-border)] pl-2.5 pr-1 border-[var(--color-border)]">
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

      {isExpanded && hasChildren ? (
        <div
          role="group"
          className="ml-[15px] mt-0.5 space-y-0.5 border-l border-[var(--color-border)] pl-2 border-[var(--color-border)]"
        >
          {node.children.map((child) => (
            <FolderTreeNodeRow key={child.id} node={child} view={view} />
          ))}
        </div>
      ) : null}
    </div>
  );
};
