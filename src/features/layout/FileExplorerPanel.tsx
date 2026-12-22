import React from 'react';
import { FilePlus2, PanelLeftClose } from 'lucide-react';
import type { WorkspaceTabMeta } from '../../hooks/usePrefs';
import type { FolderDTO, NoteListItemDTO } from '../../lib/gitkeep';
import { WorkspaceExplorerTree } from '../folders/WorkspaceExplorerTree';

interface FileExplorerPanelProps {
  folders: FolderDTO[];
  notes: NoteListItemDTO[];
  docTabs: WorkspaceTabMeta[];
  activeTab: string;
  dirtyMap: Record<string, boolean>;
  onOpenNote: (noteId: string) => void;
  onActivateDocTab: (tabKey: string) => void;
  onCloseDocTab?: (tabKey: string) => void;
  onCreateDraftNote: () => void;
  onCreateDraftInFolder: (folderId: string | null) => void;
  onDropNoteToFolder: (noteId: string, folderId: string | null) => void;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
  onCollapse: () => void;
}

/**
 * Pure, full-height File & Folder Explorer Drawer for the Writing Studio mode.
 * Zero global space links above or below — 100% of vertical space belongs to folders and notes.
 */
export const FileExplorerPanel: React.FC<FileExplorerPanelProps> = ({
  folders,
  notes,
  docTabs,
  activeTab,
  dirtyMap,
  onOpenNote,
  onActivateDocTab,
  onCloseDocTab,
  onCreateDraftNote,
  onCreateDraftInFolder,
  onDropNoteToFolder,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onCollapse,
}) => {
  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] select-none">
      {/* Slim Header aligned with Editor TabStrip (h-11) */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--color-border)]/80 border-[var(--color-border)]/80 px-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold tracking-tight text-[var(--color-text)] truncate">
            笔记目录
          </span>
          <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{notes.length}</span>
        </div>
        <button
          type="button"
          onClick={onCollapse}
          className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-surface-subtle)] transition-colors"
          title="收起目录栏 (⌘\)"
          aria-label="收起目录栏"
        >
          <PanelLeftClose className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Primary Action Strip */}
      <div className="shrink-0 px-2.5 pt-2.5 pb-1.5">
        <button
          type="button"
          onClick={onCreateDraftNote}
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--color-accent)] text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
          <span>新建笔记</span>
        </button>
      </div>

      {/* Full-Height Scrollable Explorer Tree */}
      <div className="flex-1 overflow-y-auto px-2 pb-4 pt-1">
        <WorkspaceExplorerTree
          folders={folders}
          notes={notes}
          docTabs={docTabs}
          activeTab={activeTab}
          dirtyMap={dirtyMap}
          onOpenNote={onOpenNote}
          onActivateDocTab={onActivateDocTab}
          onCloseDocTab={onCloseDocTab}
          onCreateDraftInFolder={onCreateDraftInFolder}
          onDropNoteToFolder={onDropNoteToFolder}
          onTogglePin={onTogglePin}
          onToggleArchive={onToggleArchive}
          onDelete={onDelete}
        />
      </div>
    </aside>
  );
};
