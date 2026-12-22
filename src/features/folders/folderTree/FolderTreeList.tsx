import React, { useMemo, useState } from 'react';
import {
  FileText,
  FolderPlus,
  Inbox,
} from 'lucide-react';
import { ContextMenu, type ContextMenuEntry } from '../../../components/ui/ContextMenu';
import { useFolderTreeActions } from '../../../hooks/useFolderTreeActions';
import { useAppearance } from '../../../appearance';
import {
  buildFolderTree,
} from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import { buildFolderTreeMenuItems } from './folderTreeMenuItems';
import { FolderTreeNodeRow } from './FolderTreeNodeRow';
import type {
  FolderTreeListProps,
  FolderTreeMenu,
  FolderTreeNodeView,
} from './folderTreeTypes';

export const FolderTreeList: React.FC<FolderTreeListProps> = ({
  folders,
  rootNoteCount,
  selectedFolderId,
  isFolderSelectionActive,
  onSelectFolder,
  onDropNoteToFolder,
  showAllNotesItem = false,
  totalNoteCount = 0,
  onCreatedFolder,
  hoverItemClassName = 'hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]',
}) => {
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';
  const tree = useMemo(() => buildFolderTree(folders), [folders]);
  const [menu, setMenu] = useState<FolderTreeMenu | null>(null);

  const actions = useFolderTreeActions({
    selectedFolderId,
    onSelectFolder,
    onCreatedFolder,
  });

  const menuItems = useMemo<ContextMenuEntry[]>(
    () => buildFolderTreeMenuItems(menu, actions),
    [menu, actions],
  );

  const handleDrop = (e: React.DragEvent, targetFolderId: string | null) => {
    e.preventDefault();
    actions.setDragTargetId(null);
    const noteId = e.dataTransfer.getData('application/x-gitkeep-note-id');
    if (noteId) {
      onDropNoteToFolder(noteId, targetFolderId);
    }
  };

  const defaultCollapsed = folders.length > 18;

  const treeView: FolderTreeNodeView = {
    actions,
    isEditorial,
    defaultCollapsed,
    selectedFolderId,
    isFolderSelectionActive,
    hoverItemClassName,
    handleDrop,
    onSelectFolder,
    setMenu,
  };

  return (
    <div>
      <div className="mb-1 flex items-center justify-between px-2">
        <span
          className={cn(
            'font-medium text-[var(--color-text-faint)]',
            isEditorial ? 'font-serif-editorial text-xs' : 'text-2xs'
          )}
        >
          文件夹
        </span>
        <button
          type="button"
          onClick={() => actions.startCreate(null)}
          className="rounded p-0.5 text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
          title="新建文件夹"
          aria-label="新建文件夹"
        >
          <FolderPlus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-0.5">
        {showAllNotesItem ? (
          <button
            type="button"
            onClick={() => onSelectFolder('__all__')}
            className={cn(
              'flex w-full items-center justify-between text-xs transition-colors',
              isEditorial
                ? 'border-l-2 border-transparent py-2 pl-2.5 pr-1'
                : 'rounded-lg px-2.5 py-1.5',
              isFolderSelectionActive && selectedFolderId === '__all__'
                ? isEditorial
                  ? 'border-[var(--color-accent)] text-[var(--color-text)] font-medium'
                  : 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
                : cn('text-[var(--color-text-secondary)]', hoverItemClassName)
            )}
          >
            <span className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-[var(--color-accent)]" />
              <span>全部笔记</span>
            </span>
            <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{totalNoteCount}</span>
          </button>
        ) : null}

        <div
          onDragOver={(e) => {
            e.preventDefault();
            actions.setDragTargetId('__root__');
          }}
          onDragLeave={() => actions.setDragTargetId((cur) => (cur === '__root__' ? null : cur))}
          onDrop={(e) => handleDrop(e, null)}
          onClick={() => onSelectFolder('__root__')}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between text-xs transition-colors',
            isEditorial
              ? 'border-l-2 border-transparent py-2 pl-2.5 pr-1'
              : 'rounded-lg px-2.5 py-1.5',
            isFolderSelectionActive && selectedFolderId === '__root__'
              ? isEditorial
                ? 'border-[var(--color-accent)] text-[var(--color-text)] font-medium'
                : 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] font-medium'
              : cn('text-[var(--color-text-secondary)]', hoverItemClassName),
            actions.dragTargetId === '__root__' && 'ring-1 ring-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]'
          )}
        >
          <span className="flex items-center gap-2">
            <Inbox className="h-3.5 w-3.5 text-[var(--color-text-faint)]" />
            <span>根目录</span>
          </span>
          <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{rootNoteCount || ''}</span>
        </div>

        {actions.creatingParentId === null ? (
          <div className="my-1 px-1">
            <input
              autoFocus
              value={actions.newFolderName}
              onChange={(e) => actions.setNewFolderName(e.target.value)}
              onBlur={actions.submitCreate}
              onKeyDown={(e) => {
                if (e.key === 'Enter') actions.submitCreate();
                if (e.key === 'Escape') actions.cancelCreate();
              }}
              placeholder="输入文件夹名，回车创建…"
              className="w-full rounded-md border border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] bg-[var(--color-surface)] px-2.5 py-1 text-xs focus:outline-none"
            />
          </div>
        ) : null}

        <div className="pt-0.5">
          {tree.map((node) => (
            <FolderTreeNodeRow key={node.id} node={node} view={treeView} />
          ))}
        </div>
      </div>
      {menu && menuItems.length > 0 ? (
        <ContextMenu
          x={menu.x}
          y={menu.y}
          items={menuItems}
          onClose={() => setMenu(null)}
          ariaLabel={`文件夹：${menu.node.name}`}
        />
      ) : null}
    </div>
  );
};
