import React from 'react';
import { Plus } from 'lucide-react';
import { NoteCard } from '../../documents/NoteCard';
import { NoteList } from '../../documents/NoteList';
import { NoteViewBoard } from '../../views/NoteViewBoard';
import { NoteViewCalendar } from '../../views/NoteViewCalendar';
import { NoteViewDashboard } from '../../views/NoteViewDashboard';
import { NoteViewGraph } from '../../views/NoteViewGraph';
import { NoteViewTable } from '../../views/NoteViewTable';
import type { FolderDTO, NoteListItemDTO } from '../../../lib/gitkeep';
import type { NotesBrowserState } from '../useNotesBrowser';

interface NotesContentProps {
  browser: NotesBrowserState;
  folders: FolderDTO[];
  readOnly: boolean;
  onOpenNote: (noteId: string, openTimeline?: boolean) => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onDelete: (note: NoteListItemDTO) => void;
}

export const NotesContent: React.FC<NotesContentProps> = ({
  browser,
  folders,
  readOnly,
  onOpenNote,
  onCreateDraftInFolder,
  onTogglePin,
  onToggleArchive,
  onDelete,
}) => {
  const {
    activeView,
    activeLayout,
    viewActions,
    visibleNotes,
    folderNameMap,
    showArchived,
    hasFilters,
    currentFolderIdForNew,
    effectiveDisplayMode,
    setMovingNote,
  } = browser;

  if (visibleNotes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] px-6 py-16 text-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          {activeView
            ? '当前视图暂无匹配笔记'
            : showArchived
              ? '当前位置暂无已归档笔记'
              : hasFilters
                ? '没有匹配的笔记'
                : '当前文件夹暂无笔记'}
        </p>
        {!readOnly && !showArchived && !hasFilters && !activeView ? (
          <button
            type="button"
            onClick={() => onCreateDraftInFolder(currentFolderIdForNew)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 py-2 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>在此处新建第一篇笔记</span>
          </button>
        ) : null}
      </div>
    );
  }

  if (activeLayout === 'table') {
    return (
      <NoteViewTable
        notes={visibleNotes}
        folderNameMap={folderNameMap}
        onOpenNote={onOpenNote}
        actions={viewActions}
        onTogglePin={onTogglePin}
        onToggleArchive={onToggleArchive}
        onDelete={onDelete}
      />
    );
  }
  if (activeLayout === 'board') {
    return (
      <NoteViewBoard
        notes={visibleNotes}
        folderNameMap={folderNameMap}
        groupBy={activeView?.view.query?.groupBy ?? 'folderId'}
        onOpenNote={onOpenNote}
        actions={viewActions}
        onTogglePin={onTogglePin}
        onToggleArchive={onToggleArchive}
        onDelete={onDelete}
      />
    );
  }
  if (activeLayout === 'calendar') {
    return <NoteViewCalendar notes={visibleNotes} onOpenNote={onOpenNote} />;
  }
  if (activeLayout === 'dashboard') {
    return (
      <NoteViewDashboard
        notes={visibleNotes}
        folders={folders}
        onOpenNote={onOpenNote}
      />
    );
  }
  if (activeLayout === 'graph') {
    return <NoteViewGraph notes={visibleNotes} folders={folders} />;
  }
  if (activeLayout === 'list') {
    return (
      <NoteList
        notes={visibleNotes}
        folderNameMap={folderNameMap}
        onOpen={(item) => onOpenNote(item.id)}
        onTogglePin={onTogglePin}
        onToggleArchive={onToggleArchive}
        onMove={setMovingNote}
        onDelete={onDelete}
      />
    );
  }
  if (effectiveDisplayMode === 'card') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleNotes.map((n) => (
          <NoteCard
            key={n.id}
            note={n}
            folderName={n.folderId ? folderNameMap.get(n.folderId) : null}
            onOpen={(item) => onOpenNote(item.id)}
            onTogglePin={onTogglePin}
            onToggleArchive={onToggleArchive}
            onMove={setMovingNote}
            onDelete={onDelete}
          />
        ))}
      </div>
    );
  }
  return (
    <NoteList
      notes={visibleNotes}
      folderNameMap={folderNameMap}
      onOpen={(item) => onOpenNote(item.id)}
      onTogglePin={onTogglePin}
      onToggleArchive={onToggleArchive}
      onMove={setMovingNote}
      onDelete={onDelete}
    />
  );
};
