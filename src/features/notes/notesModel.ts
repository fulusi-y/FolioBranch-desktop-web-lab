import type { MainNavView } from '../../hooks/usePrefs';
import {
  filterAndSortNotes,
  noteViewLimit,
} from '../../extensions/packs/view/query';
import type { ViewRuntimeRecord } from '../../extensions/packs/view/store';
import {
  folderPath,
  subtreeIds,
  type FolderDTO,
  type LabelDTO,
  type NoteListItemDTO,
} from '../../lib/gitkeep';

export interface NotesPageProps {
  showInlineFolderRail: boolean;
  notes: NoteListItemDTO[];
  archivedNotes: NoteListItemDTO[];
  labels: LabelDTO[];
  folders: FolderDTO[];
  rootNoteCount: number;
  totalNoteCount: number;
  trashCount: number;
  selectedFolderId: string;
  presetLabelId?: string | null;
  onClearPreset?: () => void;
  displayMode: 'card' | 'list';
  displayModeExplicit?: boolean;
  onSelectFolder: (folderId: string) => void;
  onChangeDisplayMode: (mode: 'card' | 'list') => void;
  onOpenNote: (noteId: string, openTimeline?: boolean) => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  onOpenSpace: (space: MainNavView) => void;
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onDelete: (note: NoteListItemDTO) => void;
  readOnly?: boolean;
}

export function buildFolderNameMap(folders: FolderDTO[]): Map<string, string> {
  return new Map(folders.map((folder) => [folder.id, folder.name]));
}

export function resolveFolderBreadcrumb(
  folders: FolderDTO[],
  selectedFolderId: string,
): FolderDTO[] {
  if (selectedFolderId === '__all__' || selectedFolderId === '__root__') return [];
  return folderPath(folders, selectedFolderId);
}

interface FilterVisibleNotesInput {
  sourceList: NoteListItemDTO[];
  selectedFolderId: string;
  folders: FolderDTO[];
  colorFilter: string | null;
  selectedLabelIds: string[];
  searchQuery: string;
  activeView: ViewRuntimeRecord | undefined;
}

export function filterVisibleNotes({
  sourceList,
  selectedFolderId,
  folders,
  colorFilter,
  selectedLabelIds,
  searchQuery,
  activeView,
}: FilterVisibleNotesInput): NoteListItemDTO[] {
  const q = searchQuery.trim().toLowerCase();
  let list = activeView
    ? filterAndSortNotes(activeView.view, sourceList)
    : sourceList;
  if (selectedFolderId === '__root__') {
    list = list.filter((n) => n.folderId === null);
  } else if (selectedFolderId !== '__all__') {
    const sub = subtreeIds(folders, selectedFolderId);
    list = list.filter((n) => n.folderId !== null && sub.has(n.folderId));
  }
  if (colorFilter) {
    list = list.filter((n) => n.color === colorFilter);
  }
  if (selectedLabelIds.length > 0) {
    list = list.filter((n) =>
      n.labels.some((label) => selectedLabelIds.includes(label.id)),
    );
  }
  if (q) {
    list = list.filter(
      (n) =>
        n.displayTitle.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.labels.some((l) => l.name.toLowerCase().includes(q)),
    );
  }
  return activeView ? list.slice(0, noteViewLimit(activeView.view)) : list;
}
