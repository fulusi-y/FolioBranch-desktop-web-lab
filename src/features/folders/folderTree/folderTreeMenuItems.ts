import { FolderPlus, Pencil, Trash2 } from 'lucide-react';
import type { ContextMenuEntry } from '../../../components/ui/ContextMenu';
import type { FolderTreeActions, FolderTreeMenu } from './folderTreeTypes';

export function buildFolderTreeMenuItems(
  menu: FolderTreeMenu | null,
  actions: FolderTreeActions,
): ContextMenuEntry[] {
  if (!menu) return [];
  const node = menu.node;
  return [
    {
      id: 'new-subfolder',
      label: '新建子文件夹',
      icon: FolderPlus,
      onSelect: () => actions.startCreate(node.id),
    },
    { type: 'separator', id: 'folder-sep' },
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
