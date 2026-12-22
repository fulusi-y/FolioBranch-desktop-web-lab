import type { LabelDTO, NoteListItemDTO } from '../../../lib/gitkeep';

/**
 * Lightweight reactive snapshot of active workspace notes & labels
 * so every RichMarkdownEditor instance (NoteWorkspace, MemoDialog, etc.)
 * can power live `@` document mentions and `#` tag references without deep prop drilling.
 */
export interface WorkspaceMentionSnapshot {
  notes: NoteListItemDTO[];
  labels: LabelDTO[];
}

let snapshot: WorkspaceMentionSnapshot = { notes: [], labels: [] };
const listeners = new Set<() => void>();

export function publishWorkspaceMentions(notes: NoteListItemDTO[], labels: LabelDTO[]): void {
  snapshot = { notes, labels };
  listeners.forEach((fn) => fn());
}

export function getWorkspaceMentions(): WorkspaceMentionSnapshot {
  return snapshot;
}

export function subscribeWorkspaceMentions(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const EVT_OPEN_NOTE_REF = 'gitkeep:open-note-ref';

export function dispatchOpenNoteRef(noteId: string): void {
  if (typeof window !== 'undefined' && noteId) {
    window.dispatchEvent(new CustomEvent(EVT_OPEN_NOTE_REF, { detail: { noteId } }));
  }
}

export const NOTE_REF_PREFIX = '#gitkeep-note:';

export function buildNoteRefHref(noteId: string): string {
  return `${NOTE_REF_PREFIX}${encodeURIComponent(noteId)}`;
}

export function parseNoteRefHref(href?: string | null): string | null {
  if (!href || !href.startsWith(NOTE_REF_PREFIX)) return null;
  const raw = href.slice(NOTE_REF_PREFIX.length);
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
