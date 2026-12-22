import React, { useState } from 'react';
import { Archive, Download, FolderInput, GitBranch, Pin, Trash2 } from 'lucide-react';
import { useAppearance } from '../../appearance';
import {
  downloadMarkdownFile,
  labelColorClass,
  mdPreview,
  noteColorOf,
  timeAgo,
  type NoteListItemDTO,
} from '../../lib/gitkeep';
import { cn } from '../../lib/utils';
import { NoteContextMenu } from './NoteContextMenu';

interface NoteListProps {
  notes: NoteListItemDTO[];
  folderNameMap: Map<string, string>;
  onOpen: (note: NoteListItemDTO) => void;
  onTogglePin: (note: NoteListItemDTO) => void;
  onToggleArchive: (note: NoteListItemDTO) => void;
  onMove: (note: NoteListItemDTO) => void;
  onDelete: (note: NoteListItemDTO) => void;
}

export const NoteList: React.FC<NoteListProps> = ({
  notes,
  folderNameMap,
  onOpen,
  onTogglePin,
  onToggleArchive,
  onMove,
  onDelete,
}) => {
  const { layout } = useAppearance();
  const isEditorial = layout === 'editorial';
  const [menu, setMenu] = useState<{
    note: NoteListItemDTO;
    x: number;
    y: number;
  } | null>(null);

  return (
    <>
    <div
      className={cn(
        'divide-y divide-[var(--color-border)] overflow-hidden',
        isEditorial
          ? 'border-t border-[var(--color-border)]'
          : 'rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]'
      )}
    >
      {notes.map((note, index) => {
        const colorDef = noteColorOf(note.color);
        const fname = note.folderId ? folderNameMap.get(note.folderId) : null;
        return (
          <div
            key={note.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('application/x-gitkeep-note-id', note.id);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onClick={() => onOpen(note)}
            onContextMenu={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setMenu({ note, x: event.clientX, y: event.clientY });
            }}
            className={cn(
              'group flex cursor-pointer transition-colors',
              isEditorial
                ? 'flex items-start gap-4 px-0 py-4 hover:bg-[var(--color-surface-subtle)]/45 sm:grid sm:grid-cols-[2.25rem_minmax(0,1fr)_auto] sm:gap-5'
                : 'items-center justify-between gap-4 px-4 py-3 hover:bg-[var(--color-bg)]'
            )}
          >
            {isEditorial ? (
              <span className="pt-1 font-mono text-2xs tabular-nums text-[var(--color-text-faint)]">
                {String(index + 1).padStart(2, '0')}
              </span>
            ) : null}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {!isEditorial ? (
                  <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', colorDef.dot)} />
                ) : (
                  <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', colorDef.dot)} />
                )}
                <span
                  className={cn(
                    'truncate text-[var(--color-text)]',
                    isEditorial
                      ? 'font-serif-editorial text-[19px] font-medium leading-snug'
                      : 'text-sm font-medium'
                  )}
                >
                  {note.displayTitle}
                </span>
                {note.pinned ? <Pin className="h-3 w-3 shrink-0 text-[var(--color-accent)]" /> : null}
                {note.isDirty ? (
                  <span className="whitespace-nowrap text-2xs text-[var(--color-highlight)]">
                    未存档
                  </span>
                ) : null}
              </div>
              <div
                className={cn(
                  'mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[var(--color-text-muted)]',
                  isEditorial ? 'text-2xs' : 'text-xs'
                )}
              >
                <span className={cn('truncate', isEditorial ? 'max-w-xl' : 'max-w-md')}>
                  {mdPreview(note.content, isEditorial ? 120 : 90) || '空白笔记'}
                </span>
                {note.labels.length > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-2">
                      {note.labels.map((lb) => (
                        <span key={lb.id} className={labelColorClass(lb.name)}>
                          #{lb.name}
                        </span>
                      ))}
                    </span>
                  </>
                ) : null}
              </div>
              {isEditorial ? (
                <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-2xs text-[var(--color-text-faint)] sm:hidden">
                  {fname ? <span>{fname}</span> : null}
                  {fname ? <span aria-hidden="true">·</span> : null}
                  <span>{timeAgo(note.updatedAt)}</span>
                </div>
              ) : null}
            </div>

            <div
              className={cn(
                'flex shrink-0',
                isEditorial ? 'items-start gap-3 pt-0.5' : 'items-center gap-4'
              )}
            >
              <div
                className={cn(
                  'items-center gap-2 text-[var(--color-text-faint)] tabular-nums',
                  isEditorial
                    ? 'hidden flex-col items-end gap-1 text-right font-mono text-2xs sm:flex'
                    : 'hidden text-xs sm:flex'
                )}
              >
                <span className="flex items-center gap-1.5">
                  {fname ? <span>{fname}</span> : null}
                  {fname ? <span aria-hidden="true">·</span> : null}
                  <span>{timeAgo(note.updatedAt)}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-0.5">
                    <GitBranch className="h-3 w-3" />
                    {note.activeBranchName || 'main'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{note.headHash || '-------'}</span>
                </span>
              </div>

              <div
                className={cn(
                  'items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100',
                  isEditorial ? 'hidden sm:flex' : 'flex'
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => onTogglePin(note)}
                  className="rounded p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
                  title={note.pinned ? '取消置顶' : '置顶'}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMove(note)}
                  className="rounded p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
                  title="移动到文件夹"
                >
                  <FolderInput className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => downloadMarkdownFile(note.displayTitle, note.content)}
                  className="rounded p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
                  title="导出 Markdown"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleArchive(note)}
                  className="rounded p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
                  title={note.archived ? '取消归档' : '归档'}
                >
                  <Archive className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(note)}
                  className="rounded p-1.5 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)]"
                  title="移入回收站"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
    <NoteContextMenu
      note={menu?.note ?? null}
      x={menu?.x ?? 0}
      y={menu?.y ?? 0}
      onClose={() => setMenu(null)}
      onOpen={onOpen}
      onTogglePin={onTogglePin}
      onToggleArchive={onToggleArchive}
      onMove={onMove}
      onDelete={onDelete}
    />
    </>
  );
};
