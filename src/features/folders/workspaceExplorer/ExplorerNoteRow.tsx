import React from 'react';
import { FileText } from 'lucide-react';
import type { NoteListItemDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { WorkspaceExplorerState } from './useWorkspaceExplorerController';

interface ExplorerNoteRowProps {
  note: NoteListItemDTO;
  explorer: WorkspaceExplorerState;
}

export const ExplorerNoteRow: React.FC<ExplorerNoteRowProps> = ({ note, explorer }) => {
  const {
    normalizedQuery,
    activeNoteId,
    openTabByNoteId,
    dirtyMap,
    isEditorial,
    activeItemRef,
    onOpenNote,
    setMenu,
  } = explorer;

  if (normalizedQuery && !note.displayTitle.toLowerCase().includes(normalizedQuery)) return null;
  const isActive = activeNoteId === note.id;
  const openTab = openTabByNoteId.get(note.id);
  const isOpen = Boolean(openTab);
  const isDirty = openTab ? Boolean(dirtyMap[openTab.key]) : note.isDirty;

  return (
    <div
      ref={isActive ? activeItemRef : undefined}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/x-gitkeep-note-id', note.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={() => onOpenNote(note.id)}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setMenu({ kind: 'note', note, x: event.clientX, y: event.clientY });
      }}
      title={note.displayTitle}
      className={cn(
        'group relative flex cursor-pointer items-center justify-between gap-1.5 transition-all',
        isEditorial ? 'py-2 pl-2.5 pr-1 text-xs' : 'rounded-lg px-2 py-1.5 text-xs',
        isActive
          ? cn(
              'text-[var(--color-text)] font-medium before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2.5px] before:rounded-full before:bg-[var(--color-accent)]',
              !isEditorial && 'bg-[var(--color-surface)] shadow-2xs ring-1 ring-[var(--color-border)]'
            )
          : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)]/80'
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5 pl-4">
        <FileText
          className={cn(
            'h-3.5 w-3.5 shrink-0 transition-colors',
            isActive
              ? 'text-[var(--color-accent)]'
              : isOpen
                ? 'text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)] dark:text-[color-mix(in_srgb,var(--color-accent)_80%,transparent)]'
                : 'text-[var(--color-text-muted)]'
          )}
        />
        <span className="truncate">{note.displayTitle}</span>
      </div>

      {isDirty ? (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-highlight)]" title="未保存（按 ⌘S 保存提交）" />
      ) : isOpen && !isActive ? (
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[color-mix(in_srgb,var(--color-accent)_60%,transparent)] dark:bg-[color-mix(in_srgb,var(--color-accent)_60%,transparent)]"
          title="已在顶部标签栏打开"
        />
      ) : null}
    </div>
  );
};
