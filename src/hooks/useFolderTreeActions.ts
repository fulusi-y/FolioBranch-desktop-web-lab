import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '../lib/api';
import type { FolderDTO } from '../lib/gitkeep';
import { dispatchDataChanged } from './usePrefs';

interface UseFolderTreeActionsOptions {
  selectedFolderId: string;
  onSelectFolder: (folderId: string) => void;
  onCreatedFolder?: (folderId: string) => void;
}

/**
 * Shared Folder Tree CRUD & Expand/Drag state hook.
 * Eliminates duplicate folder management logic across AppSidebar and inline FolderRail.
 */
export function useFolderTreeActions({
  selectedFolderId,
  onSelectFolder,
  onCreatedFolder,
}: UseFolderTreeActionsOptions) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [creatingParentId, setCreatingParentId] = useState<string | null | undefined>(undefined);
  const [newFolderName, setNewFolderName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [dragTargetId, setDragTargetId] = useState<string | null>(null);

  const toggleExpand = (id: string, currentExpanded?: boolean) => {
    setExpanded((prev) => ({
      ...prev,
      [id]: currentExpanded !== undefined ? !currentExpanded : prev[id] === false,
    }));
  };

  const expandIds = (ids: string[]) => {
    if (ids.length === 0) return;
    setExpanded((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const id of ids) {
        if (next[id] !== true) {
          next[id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const collapseAll = (ids: string[]) => {
    const next: Record<string, boolean> = {};
    for (const id of ids) next[id] = false;
    setExpanded(next);
  };

  const startCreate = (parentId: string | null) => {
    setCreatingParentId(parentId);
    setNewFolderName('');
    if (parentId) {
      setExpanded((prev) => ({ ...prev, [parentId]: true }));
    }
  };

  const cancelCreate = () => setCreatingParentId(undefined);

  const submitCreate = async () => {
    const name = newFolderName.trim();
    if (!name) {
      setCreatingParentId(undefined);
      return;
    }
    try {
      const created = await api.createFolder(name, creatingParentId ?? null);
      setNewFolderName('');
      setCreatingParentId(undefined);
      if (creatingParentId) {
        setExpanded((prev) => ({ ...prev, [creatingParentId]: true }));
      }
      dispatchDataChanged();
      if (onCreatedFolder) onCreatedFolder(created.id);
      else onSelectFolder(created.id);
      toast.success(`已新建文件夹「${created.name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '新建文件夹失败');
    }
  };

  const startRename = (folder: FolderDTO) => {
    setRenamingId(folder.id);
    setRenameValue(folder.name);
  };

  const cancelRename = () => setRenamingId(null);

  const submitRename = async (id: string) => {
    const name = renameValue.trim();
    setRenamingId(null);
    if (!name) return;
    try {
      await api.updateFolder(id, { name });
      dispatchDataChanged();
      toast.success('文件夹已重命名');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '重命名失败');
    }
  };

  const deleteFolder = async (folder: FolderDTO) => {
    try {
      await api.deleteFolder(folder.id);
      if (selectedFolderId === folder.id) {
        onSelectFolder('__all__');
      }
      dispatchDataChanged();
      toast.success(`文件夹「${folder.name}」已移入回收站`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '删除文件夹失败');
    }
  };

  return {
    expanded,
    creatingParentId,
    newFolderName,
    setNewFolderName,
    renamingId,
    renameValue,
    setRenameValue,
    dragTargetId,
    setDragTargetId,
    toggleExpand,
    expandIds,
    collapseAll,
    startCreate,
    cancelCreate,
    submitCreate,
    startRename,
    cancelRename,
    submitRename,
    deleteFolder,
  };
}
