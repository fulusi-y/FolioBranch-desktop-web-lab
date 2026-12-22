import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { useAppearance } from '../../../appearance';
import { useFolderTreeActions } from '../../../hooks/useFolderTreeActions';
import { folderPath } from '../../../lib/gitkeep';
import { useExplorerReveal } from './useExplorerReveal';
import { useWorkspaceExplorerModel } from './useWorkspaceExplorerModel';
import type {
  ExplorerMenu,
  WorkspaceExplorerTreeProps,
} from './workspaceExplorerTypes';

export function useWorkspaceExplorerController({
  folders,
  notes,
  docTabs,
  activeTab,
  dirtyMap,
  onOpenNote,
  onActivateDocTab,
  onCreateDraftInFolder,
  onDropNoteToFolder,
  onCloseDocTab,
  onTogglePin,
  onToggleArchive,
  onDelete,
}: WorkspaceExplorerTreeProps) {
  const [focusedFolderId, setFocusedFolderId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [menu, setMenu] = useState<ExplorerMenu | null>(null);
  const filterInputRef = useRef<HTMLInputElement | null>(null);
  const { chrome } = useAppearance();
  const isEditorial = chrome === 'editorial';

  const model = useWorkspaceExplorerModel({
    folders,
    notes,
    docTabs,
    activeTab,
    filterQuery,
  });

  const actions = useFolderTreeActions({
    selectedFolderId: focusedFolderId ?? '__root__',
    onSelectFolder: (fid) => {
      if (fid === '__all__' || fid === '__root__') setFocusedFolderId(null);
      else setFocusedFolderId(fid);
    },
    onCreatedFolder: (fid) => setFocusedFolderId(fid),
  });

  const { activeItemRef, revealActiveFile } = useExplorerReveal({
    activeTab,
    activeNoteId: model.activeNoteId,
    activeDraftKey: model.activeDraftKey,
    activeTargetFolderId: model.activeTargetFolderId,
    activeAncestorIds: model.activeAncestorIds,
    setFocusedFolderId,
    actions,
  });

  useEffect(() => {
    if (filterOpen) {
      window.setTimeout(() => filterInputRef.current?.focus(), 20);
    }
  }, [filterOpen]);

  const handleDrop = (e: React.DragEvent, targetFolderId: string | null) => {
    e.preventDefault();
    e.stopPropagation();
    actions.setDragTargetId(null);
    const noteId = e.dataTransfer.getData('application/x-gitkeep-note-id');
    if (noteId) {
      onDropNoteToFolder(noteId, targetFolderId);
      if (targetFolderId) {
        const chain = folderPath(folders, targetFolderId).map((f) => f.id);
        actions.expandIds(chain);
      }
    }
  };

  const defaultCollapsed = folders.length > 18;

  const isFolderExpanded = (folderId: string): boolean => {
    if (model.normalizedQuery) return true;
    if (actions.expanded[folderId] !== undefined) return actions.expanded[folderId];
    return !defaultCollapsed;
  };

  const handleFolderToggle = (folderId: string, canExpand: boolean) => {
    setFocusedFolderId(folderId);
    if (canExpand) {
      actions.toggleExpand(folderId, isFolderExpanded(folderId));
    }
  };

  return {
    ...model,
    folders,
    notes,
    dirtyMap,
    focusedFolderId,
    setFocusedFolderId,
    filterOpen,
    setFilterOpen,
    filterQuery,
    setFilterQuery,
    menu,
    setMenu,
    filterInputRef,
    isEditorial,
    actions,
    activeItemRef,
    revealActiveFile,
    handleDrop,
    isFolderExpanded,
    handleFolderToggle,
    onOpenNote,
    onActivateDocTab,
    onCreateDraftInFolder,
    onDropNoteToFolder,
    onCloseDocTab,
    onTogglePin,
    onToggleArchive,
    onDelete,
  };
}

export type WorkspaceExplorerState = ReturnType<typeof useWorkspaceExplorerController>;
