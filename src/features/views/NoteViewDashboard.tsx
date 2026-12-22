import React, { useMemo } from 'react';
import { Clock, FileText, Folder, Hash, Pin, StickyNote } from 'lucide-react';
import {
  timeAgo,
  type FolderDTO,
  type NoteListItemDTO,
} from '../../lib/gitkeep';

interface NoteViewDashboardProps {
  notes: NoteListItemDTO[];
  folders: FolderDTO[];
  onOpenNote: (noteId: string) => void;
}

export const NoteViewDashboard: React.FC<NoteViewDashboardProps> = ({
  notes,
  folders,
  onOpenNote,
}) => {
  const stats = useMemo(() => {
    const labelCounts = new Map<string, number>();
    const folderCounts = new Map<string, number>();
    let commits = 0;
    for (const note of notes) {
      commits += note.commitCount;
      folderCounts.set(
        note.folderId ?? '__root__',
        (folderCounts.get(note.folderId ?? '__root__') ?? 0) + 1,
      );
      for (const label of note.labels) {
        labelCounts.set(label.name, (labelCounts.get(label.name) ?? 0) + 1);
      }
    }
    const topLabels = [...labelCounts.entries()]
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6);
    const folderName = new Map(folders.map((folder) => [folder.id, folder.name]));
    const topFolders = [...folderCounts.entries()]
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([id, count]) => ({
        id,
        name: id === '__root__' ? '未归夹' : (folderName.get(id) ?? '未知文件夹'),
        count,
      }));
    const recent = [...notes]
      .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
      .slice(0, 5);
    return {
      memos: notes.filter((note) => note.type === 'memo').length,
      pinned: notes.filter((note) => note.pinned).length,
      commits,
      labelCount: labelCounts.size,
      topLabels,
      topFolders,
      recent,
    };
  }, [notes, folders]);

  const cards = [
    { label: '文档', value: notes.length, icon: FileText },
    { label: '小记', value: stats.memos, icon: StickyNote },
    { label: '置顶', value: stats.pinned, icon: Pin },
    { label: '提交', value: stats.commits, icon: Clock },
    { label: '标签', value: stats.labelCount, icon: Hash },
    { label: '文件夹', value: folders.length, icon: Folder },
  ];

  return (
    <div data-view-dashboard="" className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2.5"
            >
              <div className="flex items-center gap-1.5 text-2xs text-[var(--color-text-faint)]">
                <Icon className="h-3 w-3" />
                {card.label}
              </div>
              <div className="mt-1 text-xl font-semibold tabular-nums text-[var(--color-text)]">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
          <h4 className="text-2xs font-semibold text-[var(--color-text)]">
            高频标签
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {stats.topLabels.length > 0 ? (
              stats.topLabels.map(([name, count]) => (
                <span
                  key={name}
                  className="rounded-full bg-[var(--color-surface-subtle)] px-2 py-0.5 text-2xs text-[var(--color-text-muted)]"
                >
                  #{name} · {count}
                </span>
              ))
            ) : (
              <span className="text-2xs text-[var(--color-text-faint)]">
                暂无标签
              </span>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
          <h4 className="text-2xs font-semibold text-[var(--color-text)]">
            文件夹分布
          </h4>
          <div className="mt-2 space-y-1">
            {stats.topFolders.length > 0 ? (
              stats.topFolders.map((folder) => (
                <div
                  key={folder.id}
                  className="flex items-center justify-between gap-2 text-2xs text-[var(--color-text-muted)]"
                >
                  <span className="truncate">{folder.name}</span>
                  <span className="tabular-nums">{folder.count}</span>
                </div>
              ))
            ) : (
              <span className="text-2xs text-[var(--color-text-faint)]">
                暂无文件夹
              </span>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
        <h4 className="text-2xs font-semibold text-[var(--color-text)]">
          最近更新
        </h4>
        <div className="mt-2 space-y-1">
          {stats.recent.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => onOpenNote(note.id)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left hover:bg-[var(--color-surface-subtle)]"
            >
              <span className="truncate text-2xs text-[var(--color-text)]">
                {note.displayTitle}
              </span>
              <span className="shrink-0 text-2xs text-[var(--color-text-faint)]">
                {timeAgo(note.updatedAt)}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
