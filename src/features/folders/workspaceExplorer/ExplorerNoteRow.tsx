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
    setFocusedFolderId,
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
      onClick={() => {
        setFocusedFolderId(null);
        onOpenNote(note.id);
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setMenu({ kind: 'note', note, x: event.clientX, y: event.clientY });
      }}
      title={note.displayTitle}
      className={cn(
        'group relative flex cursor-pointer items-center justify-between gap-1.5 transition-all duration-150',
        isEditorial ? 'py-2 pl-2 pr-1 text-xs' : 'rounded-[8px] px-2 py-1.5 text-xs',
        isActive
          ? cn(
              'font-medium',
              isEditorial
                ? 'bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] text-[var(--color-text)]'
                : 'bg-[color-mix(in_srgb,var(--color-accent)_11%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)] dark:text-[var(--color-text)]'
            )
          : 'text-[var(--color-text-secondary)] hover:bg-[color-mix(in_srgb,var(--color-text)_4.5%,transparent)] hover:text-[var(--color-text)]'
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <FileText
          className={cn(
            'h-3.5 w-3.5 shrink-0 transition-colors',
            isActive
              ? 'text-[var(--color-accent)]'
              : isOpen
                ? 'text-[color-mix(in_srgb,var(--color-accent)_75%,var(--color-text-muted))]'
                : 'text-[var(--color-text-faint)]'
          )}
        />
        <span className="truncate">{note.displayTitle}</span>
      </div>

      {isDirty ? (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-highlight)]" title="未保存（按 ⌘S 保存提交）" />
      ) : null}
    </div>
  );
};
