import { useMemo } from 'react';
import type { WorkspaceTabMeta } from '../../../hooks/usePrefs';
import {
  buildFolderTree,
  type FolderDTO,
  type NoteListItemDTO,
} from '../../../lib/gitkeep';
import {
  buildOpenTabByNoteId,
  countRecursiveItems,
  findMatchingFolderIds,
  groupDraftsByFolder,
  groupNotesByFolder,
  resolveActiveDocTab,
  resolveActiveTargetFolderId,
  resolveAncestorFolderIds,
} from './explorerModel';

interface UseWorkspaceExplorerModelOptions {
  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  docTabs: WorkspaceTabMeta[];
  activeTab: string;
  filterQuery: string;
}

export function useWorkspaceExplorerModel({
  folders,
  notes,
  docTabs,
  activeTab,
  filterQuery,
}: UseWorkspaceExplorerModelOptions) {
  const tree = useMemo(() => buildFolderTree(folders), [folders]);

  // Resolve active document tab (saved note OR unsaved draft)
  const activeDocTab = useMemo(
    () => resolveActiveDocTab(activeTab, docTabs),
    [activeTab, docTabs],
  );
  const activeNoteId = activeDocTab?.noteId ?? null;
  const activeDraftKey = activeDocTab && activeDocTab.noteId === null ? activeDocTab.key : null;

  const openTabByNoteId = useMemo(() => buildOpenTabByNoteId(docTabs), [docTabs]);
  const notesByFolder = useMemo(() => groupNotesByFolder(notes), [notes]);
  const draftsByFolder = useMemo(() => groupDraftsByFolder(docTabs), [docTabs]);

  const recursiveCountMap = useMemo(
    () => countRecursiveItems(tree, notesByFolder, draftsByFolder),
    [tree, notesByFolder, draftsByFolder],
  );

  const activeTargetFolderId = useMemo(
    () => resolveActiveTargetFolderId(activeNoteId, activeDocTab, notes),
    [activeNoteId, activeDocTab, notes],
  );
  const activeAncestorIds = useMemo(
    () => resolveAncestorFolderIds(folders, activeTargetFolderId),
    [folders, activeTargetFolderId],
  );
  const activeAncestorSet = useMemo(() => new Set(activeAncestorIds), [activeAncestorIds]);

  const normalizedQuery = filterQuery.trim().toLowerCase();
  const matchingFolderIds = useMemo(
    () => findMatchingFolderIds(tree, notesByFolder, draftsByFolder, normalizedQuery),
    [normalizedQuery, tree, notesByFolder, draftsByFolder],
  );

  return {
    tree,
    activeDocTab,
    activeNoteId,
    activeDraftKey,
    openTabByNoteId,
    notesByFolder,
    draftsByFolder,
    recursiveCountMap,
    activeTargetFolderId,
    activeAncestorIds,
    activeAncestorSet,
    normalizedQuery,
    matchingFolderIds,
  };
}

export type WorkspaceExplorerModel = ReturnType<typeof useWorkspaceExplorerModel>;
