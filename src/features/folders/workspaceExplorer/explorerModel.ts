import type { WorkspaceTabMeta } from '../../../hooks/usePrefs';
import {
  folderPath,
  type FolderDTO,
  type FolderTreeNode,
  type NoteListItemDTO,
} from '../../../lib/gitkeep';

export type NotesByFolderMap = Map<string, NoteListItemDTO[]>;
export type DraftsByFolderMap = Map<string, WorkspaceTabMeta[]>;

export function resolveActiveDocTab(
  activeTab: string,
  docTabs: WorkspaceTabMeta[],
): WorkspaceTabMeta | null {
  return activeTab.startsWith('doc:')
    ? docTabs.find((t) => t.key === activeTab) ?? null
    : null;
}

export function buildOpenTabByNoteId(
  docTabs: WorkspaceTabMeta[],
): Map<string, WorkspaceTabMeta> {
  const map = new Map<string, WorkspaceTabMeta>();
  for (const t of docTabs) {
    if (t.noteId) map.set(t.noteId, t);
  }
  return map;
}

// Group notes by folderId
export function groupNotesByFolder(notes: NoteListItemDTO[]): NotesByFolderMap {
  const map: NotesByFolderMap = new Map();
  const sortNotes = (list: NoteListItemDTO[]) =>
    list.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

  for (const n of notes) {
    const bucketKey = n.folderId ?? '__root__';
    const arr = map.get(bucketKey);
    if (arr) arr.push(n);
    else map.set(bucketKey, [n]);
  }
  for (const arr of map.values()) sortNotes(arr);
  return map;
}

// Group unsaved draft tabs by target folderId
export function groupDraftsByFolder(docTabs: WorkspaceTabMeta[]): DraftsByFolderMap {
  const map: DraftsByFolderMap = new Map();
  for (const t of docTabs) {
    if (t.noteId !== null) continue;
    const bucketKey = t.folderId ?? '__root__';
    const arr = map.get(bucketKey);
    if (arr) arr.push(t);
    else map.set(bucketKey, [t]);
  }
  return map;
}

// Recursive note+draft counts per folder so populated branches stand out from empty ones
export function countRecursiveItems(
  tree: FolderTreeNode[],
  notesByFolder: NotesByFolderMap,
  draftsByFolder: DraftsByFolderMap,
): Map<string, number> {
  const map = new Map<string, number>();
  const walk = (node: FolderTreeNode): number => {
    let count =
      (notesByFolder.get(node.id)?.length ?? 0) +
      (draftsByFolder.get(node.id)?.length ?? 0);
    for (const ch of node.children) {
      count += walk(ch);
    }
    map.set(node.id, count);
    return count;
  };
  for (const rootNode of tree) walk(rootNode);
  return map;
}

// Resolve the folder of the currently active open document (saved note or draft)
export function resolveActiveTargetFolderId(
  activeNoteId: string | null,
  activeDocTab: WorkspaceTabMeta | null,
  notes: NoteListItemDTO[],
): string | null {
  if (activeNoteId) {
    const found = notes.find((n) => n.id === activeNoteId);
    return found?.folderId ?? null;
  }
  if (activeDocTab && activeDocTab.noteId === null) {
    return activeDocTab.folderId ?? null;
  }
  return null;
}

// Ancestor chain of the currently active open document
export function resolveAncestorFolderIds(
  folders: FolderDTO[],
  targetFolderId: string | null,
): string[] {
  if (!targetFolderId) return [];
  return folderPath(folders, targetFolderId).map((f) => f.id);
}

// Search filtering for 70+ folders & notes
export function findMatchingFolderIds(
  tree: FolderTreeNode[],
  notesByFolder: NotesByFolderMap,
  draftsByFolder: DraftsByFolderMap,
  normalizedQuery: string,
): Set<string> | null {
  if (!normalizedQuery) return null;
  const visible = new Set<string>();
  const walk = (node: FolderTreeNode): boolean => {
    const selfMatches = node.name.toLowerCase().includes(normalizedQuery);
    const hasMatchingNote = (notesByFolder.get(node.id) ?? []).some((n) =>
      n.displayTitle.toLowerCase().includes(normalizedQuery),
    );
    const hasMatchingDraft = (draftsByFolder.get(node.id) ?? []).some((d) =>
      d.title.toLowerCase().includes(normalizedQuery),
    );
    let childMatches = false;
    for (const ch of node.children) {
      if (walk(ch)) childMatches = true;
    }
    if (selfMatches || hasMatchingNote || hasMatchingDraft || childMatches) {
      visible.add(node.id);
      return true;
    }
    return false;
  };
  for (const r of tree) walk(r);
  return visible;
}
