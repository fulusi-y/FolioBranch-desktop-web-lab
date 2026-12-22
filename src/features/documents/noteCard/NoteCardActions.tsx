import React from 'react';
import {
  Archive,
  ArrowUpRight,
  Download,
  FolderInput,
  Pin,
  Trash2,
} from 'lucide-react';
import {
  downloadMarkdownFile,
  type NoteListItemDTO,
} from '../../../lib/gitkeep';

interface NoteCardActionsProps {
  note: NoteListItemDTO;
  onTogglePin?: (note: NoteListItemDTO) => void;
  onPromote?: (note: NoteListItemDTO) => void;
  onMove?: (note: NoteListItemDTO) => void;
  onToggleArchive?: (note: NoteListItemDTO) => void;
  onDelete?: (note: NoteListItemDTO) => void;
}

export const NoteCardActions: React.FC<NoteCardActionsProps> = ({
  note,
  onTogglePin,
  onPromote,
  onMove,
  onToggleArchive,
  onDelete,
}) => {
  const isMemo = note.type === 'memo';
  return (
    <div
      className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
      onClick={(e) => e.stopPropagation()}
    >
      {onTogglePin ? (
        <button
          type="button"
          onClick={() => onTogglePin(note)}
          className="rounded p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
          title={note.pinned ? '取消置顶' : '置顶'}
          aria-label={note.pinned ? '取消置顶' : '置顶'}
        >
          <Pin className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {isMemo && onPromote ? (
        <button
          type="button"
          onClick={() => onPromote(note)}
          className="rounded p-1 text-[var(--color-accent-strong)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
          title="升级为笔记"
          aria-label="升级为笔记"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {!isMemo && onMove ? (
        <button
          type="button"
          onClick={() => onMove(note)}
          className="rounded p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
          title="移动到文件夹"
          aria-label="移动到文件夹"
        >
          <FolderInput className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {!isMemo ? (
        <button
          type="button"
          onClick={() => downloadMarkdownFile(note.displayTitle, note.content)}
          className="rounded p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
          title="导出 Markdown"
          aria-label="导出 Markdown"
        >
          <Download className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {onToggleArchive ? (
        <button
          type="button"
          onClick={() => onToggleArchive(note)}
          className="rounded p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] dark:hover:bg-[var(--color-surface-subtle)]"
          title={note.archived ? '取消归档' : '归档'}
          aria-label={note.archived ? '取消归档' : '归档'}
        >
          <Archive className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {onDelete ? (
        <button
          type="button"
          onClick={() => onDelete(note)}
          className="rounded p-1 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)]"
          title="移入回收站"
          aria-label="移入回收站"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
};
