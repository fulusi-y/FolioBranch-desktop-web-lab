import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { dispatchDataChanged } from '../../../hooks/usePrefs';
import { api } from '../../../lib/api';
import { buildFolderTree, folderPath } from '../../../lib/gitkeep';
import {
  collectParentIds,
  filterTree,
  toTreeItemData,
  type FolderPickerPopoverProps,
} from './folderPickerModel';

export function useFolderPicker({
  folders,
  selectedFolderId,
  onSelectFolder,
}: Pick<FolderPickerPopoverProps, 'folders' | 'selectedFolderId' | 'onSelectFolder'>) {
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [savingFolder, setSavingFolder] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const treeNodes = useMemo(() => buildFolderTree(folders), [folders]);
  const allItems = useMemo(() => toTreeItemData(treeNodes), [treeNodes]);
  const allParentMap = useMemo(() => collectParentIds(allItems), [allItems]);

  // Default: expand top-level branches + ancestor chain of currently selected folder
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    // Keep top-level collapsed cleanly if many folders (> 18), or expand first level + selected ancestors
    if (folders.length <= 18) {
      for (const id of Object.keys(allParentMap)) init[id] = true;
    } else {
      for (const root of treeNodes.slice(0, 2)) {
        if (root.children.length > 0) init[root.id] = true;
      }
    }
    if (selectedFolderId) {
      for (const anc of folderPath(folders, selectedFolderId)) {
        init[anc.id] = true;
      }
    }
    return init;
  });

  // Ensure selected folder's ancestors are expanded and scrolled smoothly into view on mount
  useEffect(() => {
    if (!selectedFolderId) return;
    const trail = folderPath(folders, selectedFolderId);
    if (trail.length > 0) {
      setExpandedMap((prev) => {
        const next = { ...prev };
        for (const f of trail) next[f.id] = true;
        return next;
      });
    }
    const t = window.setTimeout(() => {
      const container = scrollContainerRef.current;
      if (!container) return;
      const target = container.querySelector<HTMLElement>(
        `[data-tree-item-id="${CSS.escape(selectedFolderId)}"]`,
      );
      target?.scrollIntoView({ block: 'nearest' });
    }, 30);
    return () => window.clearTimeout(t);
  }, [selectedFolderId, folders]);

  const { filtered, autoExpanded, matchCount } = useMemo(
    () => filterTree(allItems, query),
    [allItems, query],
  );

  const effectiveExpanded = query.trim() ? autoExpanded : expandedMap;

  const allParentKeys = Object.keys(allParentMap);
  const isAllExpanded =
    allParentKeys.length > 0 && allParentKeys.every((id) => Boolean(expandedMap[id]));

  const toggleExpandAll = () => {
    if (isAllExpanded) {
      setExpandedMap({});
    } else {
      setExpandedMap({ ...allParentMap });
    }
  };

  const handleToggleExpand = (id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateQuickFolder = async () => {
    const clean = newName.trim();
    if (!clean || savingFolder) return;
    setSavingFolder(true);
    try {
      const created = await api.createFolder(clean, selectedFolderId);
      dispatchDataChanged();
      setNewName('');
      setCreating(false);
      onSelectFolder(created.id);
      toast.success(`已新建并移入「${created.name}」`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '新建文件夹失败');
    } finally {
      setSavingFolder(false);
    }
  };

  return {
    query,
    setQuery,
    creating,
    setCreating,
    newName,
    setNewName,
    savingFolder,
    scrollContainerRef,
    filtered,
    matchCount,
    effectiveExpanded,
    allParentKeys,
    isAllExpanded,
    toggleExpandAll,
    handleToggleExpand,
    handleCreateQuickFolder,
  };
}

export type FolderPickerState = ReturnType<typeof useFolderPicker>;
