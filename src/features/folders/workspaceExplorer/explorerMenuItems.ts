import type React from 'react';
import {
  FileText,
  FolderPlus,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { ContextMenuEntry } from '../../../components/ui/ContextMenu';
import { folderPath, type FolderDTO } from '../../../lib/gitkeep';
import type {
  ExplorerMenu,
  FolderTreeActions,
} from './workspaceExplorerTypes';

interface BuildExplorerMenuItemsOptions {
  menu: ExplorerMenu | null;
  actions: FolderTreeActions;
  folders: FolderDTO[];
  setFocusedFolderId: React.Dispatch<React.SetStateAction<string | null>>;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab?: (tabKey: string) => void;
}

export function buildExplorerMenuItems({
  menu,
  actions,
  folders,
  setFocusedFolderId,
  onCreateDraftInFolder,
  onActivateDocTab,
  onCloseDocTab,
}: BuildExplorerMenuItemsOptions): ContextMenuEntry[] {
  if (!menu) return [];
  if (menu.kind === 'folder') {
    const node = menu.node;
    return [
      {
        id: 'new-note-in-folder',
        label: '在此文件夹新建笔记',
        icon: Plus,
        onSelect: () => {
          setFocusedFolderId(node.id);
          actions.expandIds(folderPath(folders, node.id).map((f) => f.id));
          onCreateDraftInFolder(node.id);
        },
      },
      {
        id: 'new-subfolder',
        label: '新建子文件夹',
        icon: FolderPlus,
        onSelect: () => {
          actions.expandIds(folderPath(folders, node.id).map((f) => f.id));
          actions.startCreate(node.id);
        },
      },
      { type: 'separator', id: 'folder-menu-sep' },
      {
        id: 'rename-folder',
        label: '重命名',
        icon: Pencil,
        onSelect: () => actions.startRename(node),
      },
      {
        id: 'delete-folder',
        label: '删除文件夹',
        icon: Trash2,
        danger: true,
        onSelect: () => void actions.deleteFolder(node),
      },
    ];
  }
  if (menu.kind === 'draft') {
    const tab = menu.tab;
    const items: ContextMenuEntry[] = [
      {
        id: 'open-draft',
        label: '打开草稿',
        icon: FileText,
        onSelect: () => onActivateDocTab(tab.key),
      },
    ];
    if (onCloseDocTab) {
      items.push({
        id: 'close-draft',
        label: '关闭草稿',
        icon: X,
        onSelect: () => onCloseDocTab(tab.key),
      });
    }
    return items;
  }
  return [];
}
