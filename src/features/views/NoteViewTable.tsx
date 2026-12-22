import React from 'react';
import { Archive, Pin, Trash2 } from 'lucide-react';
import type { ViewActionId } from '../../extensions/contracts/view';
import {
  executeViewAction,
  VIEW_ACTION_LABELS,
  type ViewActionHandlers,
} from '../../extensions/packs/view/actions';
import { timeAgo, type NoteListItemDTO } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';

interface NoteViewTableProps extends ViewActionHandlers {
  notes: NoteListItemDTO[];
  folderNameMap: Map<string, string>;
  onOpenNote: (noteId: string) => void;
  actions?: ViewActionId[];
}

export const NoteViewTable: React.FC<NoteViewTableProps> = ({
  notes,
  folderNameMap,
  onOpenNote,
  actions = [],
  onTogglePin,
  onToggleArchive,
  onDelete,
}) => (
  <div
    data-view-table=""
    className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
  >
    <table className="w-full min-w-[560px] border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-accent)_5%,var(--color-surface))] text-2xs uppercase tracking-wide text-[var(--color-text-faint)]">
          <th className="px-3 py-2 font-medium">标题</th>
          <th className="px-3 py-2 font-medium">文件夹</th>
          <th className="px-3 py-2 font-medium">标签</th>
          <th className="px-3 py-2 font-medium">更新</th>
          <th className="px-3 py-2 text-right font-medium">提交</th>
          {actions.length > 0 ? (
            <th className="px-3 py-2 text-right font-medium">动作</th>
          ) : null}
        </tr>
      </thead>
      <tbody className="divide-y divide-[var(--color-border-subtle)]">
        {notes.map((note) => (
          <tr
            key={note.id}
            data-note-id={note.id}
            tabIndex={0}
            onClick={() => onOpenNote(note.id)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onOpenNote(note.id);
              }
            }}
            className="cursor-pointer text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-subtle)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
          >
            <td className="max-w-[260px] px-3 py-2.5">
              <span className="flex min-w-0 items-center gap-1.5">
                {note.pinned ? (
                  <Pin className="h-3 w-3 shrink-0 text-[var(--color-accent)]" />
                ) : null}
                <span className="truncate font-medium">
                  {note.displayTitle}
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full border border-[var(--color-border)] px-1.5 py-0.5 text-2xs text-[var(--color-text-faint)]',
                  )}
                >
                  {note.type === 'memo' ? '小记' : '笔记'}
                </span>
              </span>
            </td>
            <td className="px-3 py-2.5 text-[var(--color-text-muted)]">
              {note.folderId
                ? (folderNameMap.get(note.folderId) ?? '未知文件夹')
                : '未归夹'}
            </td>
            <td className="max-w-[180px] px-3 py-2.5">
              <span className="flex flex-wrap gap-1">
                {note.labels.length > 0 ? (
                  note.labels.slice(0, 3).map((label) => (
                    <span
                      key={label.id}
                      className="rounded-full bg-[var(--color-surface-subtle)] px-1.5 py-0.5 text-2xs text-[var(--color-text-muted)]"
                    >
                      #{label.name}
                    </span>
                  ))
                ) : (
                  <span className="text-[var(--color-text-faint)]">—</span>
                )}
              </span>
            </td>
            <td className="whitespace-nowrap px-3 py-2.5 text-[var(--color-text-muted)]">
              {timeAgo(note.updatedAt)}
            </td>
            <td className="px-3 py-2.5 text-right tabular-nums text-[var(--color-text-muted)]">
              {note.commitCount}
            </td>
            {actions.length > 0 ? (
              <td className="px-3 py-2.5">
                <span className="flex items-center justify-end gap-1">
                  {actions.map((action) => {
                    const label = VIEW_ACTION_LABELS[action](note);
                    const Icon =
                      action === 'pin'
                        ? Pin
                        : action === 'archive'
                          ? Archive
                          : Trash2;
                    return (
                      <button
                        key={action}
                        type="button"
                        aria-label={`${label}：${note.displayTitle}`}
                        title={label}
                        onClick={(event) => {
                          event.stopPropagation();
                          executeViewAction(action, note, {
                            onTogglePin,
                            onToggleArchive,
                            onDelete,
                          });
                        }}
                        className={cn(
                          'rounded-md p-1 text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-surface-subtle)]',
                          action === 'delete'
                            ? 'hover:text-[var(--color-danger)]'
                            : 'hover:text-[var(--color-text)]',
                        )}
                      >
                        <Icon className="h-3 w-3" />
                      </button>
                    );
                  })}
                </span>
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
