import type {
  LabelDTO,
  NoteDetailDTO,
  NoteListItemDTO,
} from '../../lib/gitkeep';

export interface MemoPageProps {
  memos: NoteListItemDTO[];
  archivedMemos: NoteListItemDTO[];
  labels: LabelDTO[];
  presetLabelId?: string | null;
  onClearPreset?: () => void;
  onOpenMemo: (note: NoteListItemDTO) => void;
  onPromotedNote: (note: NoteDetailDTO) => void;
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onPromote: (note: NoteListItemDTO) => void;
  onDelete: (note: NoteListItemDTO) => void;
  onToggleChecklist: (note: NoteListItemDTO, nextContent: string) => void;
  readOnly?: boolean;
}

interface MemoFilterInput {
  colorFilter: string | null;
  selectedLabelIds: string[];
  searchQuery: string;
}

export function filterMemos(
  sourceList: NoteListItemDTO[],
  { colorFilter, selectedLabelIds, searchQuery }: MemoFilterInput,
): NoteListItemDTO[] {
  const q = searchQuery.trim().toLowerCase();
  return sourceList.filter((m) => {
    if (colorFilter && m.color !== colorFilter) return false;
    if (selectedLabelIds.length > 0) {
      const hasAny = m.labels.some((lb) => selectedLabelIds.includes(lb.id));
      if (!hasAny) return false;
    }
    if (q) {
      const hit =
        m.content.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.labels.some((l) => l.name.toLowerCase().includes(q));
      if (!hit) return false;
    }
    return true;
  });
}

export function splitMemoColumns(
  memos: NoteListItemDTO[],
): [NoteListItemDTO[], NoteListItemDTO[]] {
  const folioSplit = Math.ceil(memos.length / 2);
  return [memos.slice(0, folioSplit), memos.slice(folioSplit)];
}
