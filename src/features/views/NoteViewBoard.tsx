import React, { useMemo } from 'react';
import { Archive, Pin, Trash2 } from 'lucide-react';
import type { ViewActionId } from '../../extensions/contracts/view';
import {
  executeViewAction,
  VIEW_ACTION_LABELS,
  type ViewActionHandlers,
} from '../../extensions/packs/view/actions';
import { noteColorOf, timeAgo, type NoteListItemDTO } from '../../lib/gitkeep';
import { noteGroupValue } from '../../extensions/packs/view/query';
import { cn } from '../../lib/utils';

interface NoteViewBoardProps extends ViewActionHandlers {
  notes: NoteListItemDTO[];
  folderNameMap: Map<string, string>;
  groupBy: string;
  onOpenNote: (noteId: string) => void;
  actions?: ViewActionId[];
}

function groupLabel(
  key: string,
  groupBy: string,
  folderNameMap: Map<string, string>,
): string {
  if (groupBy === 'folderId') {
    return key === '__root__' ? '未归夹' : (folderNameMap.get(key) ?? '未知文件夹');
  }
  if (groupBy === 'type') return key === 'memo' ? '小记' : '笔记';
  if (groupBy === 'color') return noteColorOf(key).label;
  if (groupBy === 'pinned') return key === 'pinned' ? '置顶' : '其他';
  return key;
}

export const NoteViewBoard: React.FC<NoteViewBoardProps> = ({
  notes,
  folderNameMap,
  groupBy,
  onOpenNote,
  actions = [],
  onTogglePin,
  onToggleArchive,
  onDelete,
}) => {
  const groups = useMemo(() => {
    const buckets = new Map<string, NoteListItemDTO[]>();
    for (const note of notes) {
      const key = noteGroupValue(note, groupBy);
      const bucket = buckets.get(key) ?? [];
      bucket.push(note);
      buckets.set(key, bucket);
    }
    return [...buckets.entries()].sort(([left], [right]) =>
      left.localeCompare(right, 'zh-CN'),
    );
  }, [notes, groupBy]);

  return (
    <div
      data-view-board=""
      className="flex gap-3 overflow-x-auto pb-2"
    >
      {groups.map(([key, groupNotes]) => (
        <section
          key={key}
          data-view-group={key}
          className="w-64 shrink-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
        >
          <header className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] px-3 py-2">
            <span className="truncate text-2xs font-semibold text-[var(--color-text)]">
              {groupLabel(key, groupBy, folderNameMap)}
            </span>
            <span className="text-2xs tabular-nums text-[var(--color-text-faint)]">
              {groupNotes.length}
            </span>
          </header>
          <div className="space-y-1.5 p-2">
            {groupNotes.map((note) => (
              <div
                key={note.id}
                data-note-id={note.id}
                className={cn(
                  'rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-2.5 py-2 transition-colors',
                  'hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)]',
                )}
              >
                <button
                  type="button"
                  onClick={() => onOpenNote(note.id)}
                  className="block w-full text-left"
                >
                  <span className="flex min-w-0 items-start gap-1">
                    {note.pinned ? (
                      <Pin className="mt-0.5 h-3 w-3 shrink-0 text-[var(--color-accent)]" />
                    ) : null}
                    <span className="line-clamp-2 min-w-0 text-2xs font-medium text-[var(--color-text)]">
                      {note.displayTitle}
                    </span>
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2 text-2xs text-[var(--color-text-faint)]">
                    <span className="truncate">
                      {note.labels.length > 0
                        ? note.labels
                            .slice(0, 2)
                            .map((label) => `#${label.name}`)
                            .join(' ')
                        : note.type === 'memo'
                          ? '小记'
                          : '笔记'}
                    </span>
                    <span className="shrink-0 tabular-nums">
                      {timeAgo(note.updatedAt)}
                    </span>
                  </span>
                </button>
                {actions.length > 0 ? (
                  <div className="mt-1 flex items-center justify-end gap-1 border-t border-[var(--color-border-subtle)] pt-1">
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
                          onClick={() =>
                            executeViewAction(action, note, {
                              onTogglePin,
                              onToggleArchive,
                              onDelete,
                            })
                          }
                          className={cn(
                            'rounded-md p-1 text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]',
                            action === 'delete'
                              ? 'hover:text-[var(--color-danger)]'
                              : 'hover:text-[var(--color-text)]',
                          )}
                        >
                          <Icon className="h-3 w-3" />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
