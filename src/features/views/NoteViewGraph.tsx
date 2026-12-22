import React, { useMemo } from 'react';
import type { FolderDTO, NoteListItemDTO } from '../../lib/gitkeep';

interface NoteViewGraphProps {
  notes: NoteListItemDTO[];
  folders: FolderDTO[];
}

/**
 * Read-only relationship matrix: folders × labels. It keeps the graph layout
 * honest without shipping a force-simulation or executing pack code.
 */
export const NoteViewGraph: React.FC<NoteViewGraphProps> = ({
  notes,
  folders,
}) => {
  const model = useMemo(() => {
    const labelCounts = new Map<string, number>();
    for (const note of notes) {
      for (const label of note.labels) {
        labelCounts.set(label.name, (labelCounts.get(label.name) ?? 0) + 1);
      }
    }
    const labels = [...labelCounts.entries()]
      .sort(([, a], [, b]) => b - a)
      .slice(0, 8)
      .map(([name]) => name);

    const folderName = new Map(folders.map((folder) => [folder.id, folder.name]));
    const folderIds = [...new Set(notes.map((note) => note.folderId ?? '__root__'))];
    const rows = folderIds.map((id) => ({
      id,
      name: id === '__root__' ? '未归夹' : (folderName.get(id) ?? '未知文件夹'),
      cells: labels.map((label) => {
        const matched = notes.filter(
          (note) =>
            (note.folderId ?? '__root__') === id &&
            note.labels.some((entry) => entry.name === label),
        );
        return {
          count: matched.length,
          titles: matched.slice(0, 5).map((note) => note.displayTitle),
        };
      }),
    }));
    const max = Math.max(
      1,
      ...rows.flatMap((row) => row.cells.map((cell) => cell.count)),
    );
    const unlabeled = notes.filter((note) => note.labels.length === 0).length;
    return { labels, rows, max, unlabeled };
  }, [notes, folders]);

  if (model.labels.length === 0) {
    return (
      <div
        data-view-graph=""
        className="rounded-xl border border-dashed border-[var(--color-border-strong)] px-6 py-12 text-center"
      >
        <p className="text-sm text-[var(--color-text-muted)]">
          当前没有标签，关系矩阵暂无数据。
        </p>
        <p className="mt-1 text-2xs text-[var(--color-text-faint)]">
          {notes.length} 篇文档 · {model.unlabeled} 篇未加标签
        </p>
      </div>
    );
  }

  return (
    <div
      data-view-graph=""
      className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
    >
      <p className="mb-2 text-2xs text-[var(--color-text-muted)]">
        文件夹 × 标签关系矩阵
      </p>
      <table className="w-full min-w-[520px] border-collapse text-left text-2xs">
        <thead>
          <tr>
            <th className="px-2 py-1.5 font-medium text-[var(--color-text-faint)]">
              文件夹
            </th>
            {model.labels.map((label) => (
              <th
                key={label}
                className="px-2 py-1.5 text-center font-medium text-[var(--color-text-faint)]"
              >
                #{label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {model.rows.map((row) => (
            <tr key={row.id}>
              <th className="max-w-[160px] truncate px-2 py-1.5 text-left font-medium text-[var(--color-text)]">
                {row.name}
              </th>
              {row.cells.map((cell, index) => (
                <td
                  key={`${row.id}-${index}`}
                  title={cell.titles.join('\n')}
                  className="border border-[var(--color-border-subtle)] px-2 py-1.5 text-center tabular-nums text-[var(--color-text)]"
                  style={{
                    backgroundColor:
                      cell.count > 0
                        ? `color-mix(in srgb, var(--color-accent) ${
                            Math.round((cell.count / model.max) * 28) + 4
                          }%, transparent)`
                        : undefined,
                  }}
                >
                  {cell.count || '·'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {model.unlabeled > 0 ? (
        <p className="mt-2 text-2xs text-[var(--color-text-faint)]">
          另有 {model.unlabeled} 篇未加标签的文档未进入矩阵。
        </p>
      ) : null}
    </div>
  );
};
