import React from 'react';
import { GitMerge, Pencil, Trash2 } from 'lucide-react';
import { labelColorClass, type LabelDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import type { LabelCrudState } from '../useLabelCrud';

interface ManageLabelRowProps {
  label: LabelDTO;
  displayName: string;
  depth: number;
  labels: LabelDTO[];
  maxLabelCount: number;
  crud: LabelCrudState;
}

export const ManageLabelRow: React.FC<ManageLabelRowProps> = ({
  label: lb,
  displayName,
  depth,
  labels,
  maxLabelCount,
  crud,
}) => {
  const {
    editingLabelId,
    editingName,
    setEditingName,
    renameInputRef,
    setEditingLabelId,
    startRename,
    commitRename,
    mergingLabelId,
    setMergingLabelId,
    mergeTargetId,
    setMergeTargetId,
    startMerge,
    commitMerge,
    confirmDeleteId,
    setConfirmDeleteId,
    commitDelete,
    busyAction,
  } = crud;

  const isEditing = editingLabelId === lb.id;
  const isMerging = mergingLabelId === lb.id;
  const isConfirmingDelete = confirmDeleteId === lb.id;
  const total = lb.noteCount ?? 0;
  const docCount = lb.docCount ?? 0;
  const memoCount = lb.memoCount ?? 0;
  const archivedCount = lb.archivedCount ?? 0;
  const barPct = total > 0 ? Math.max(6, Math.round((total / maxLabelCount) * 100)) : 0;

  return (
    <React.Fragment key={lb.id}>
      <div className="grid grid-cols-12 items-center gap-3 px-4 py-2.5 text-xs transition-colors hover:bg-[var(--color-bg)] dark:hover:bg-[var(--color-surface-raised)]">
        {/* Name column */}
        <div
          style={{ paddingLeft: `${depth * 20}px` }}
          className="col-span-5 sm:col-span-4 flex min-w-0 items-center gap-1.5"
        >
          <span className={cn('text-xs font-semibold shrink-0', labelColorClass(lb.name))}>#</span>
          {isEditing ? (
            <input
              ref={renameInputRef}
              type="text"
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              onBlur={() => commitRename(lb)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  commitRename(lb);
                } else if (e.key === 'Escape') {
                  setEditingLabelId(null);
                }
              }}
              aria-label={`重命名标签 ${lb.name}`}
              className="min-w-0 flex-1 rounded-md border border-[color-mix(in_srgb,var(--color-info)_60%,transparent)] bg-[var(--color-surface)] px-2 py-0.5 text-xs text-[var(--color-text)] focus:outline-none"
            />
          ) : (
            <span className="min-w-0 truncate font-medium text-[var(--color-text)]">
              {displayName}
            </span>
          )}
        </div>

        {/* Breakdown columns */}
        <div className="col-span-2 sm:col-span-1 text-right font-medium text-[var(--color-text)] tabular-nums">
          {total}
        </div>
        <div className="hidden sm:block sm:col-span-1 text-right text-xs text-[var(--color-accent-strong)] tabular-nums">
          {docCount}
        </div>
        <div className="hidden sm:block sm:col-span-1 text-right text-xs text-[var(--color-highlight-strong)] tabular-nums">
          {memoCount}
        </div>
        <div className="hidden md:block md:col-span-1 text-right text-xs text-[var(--color-text-faint)] tabular-nums">
          {archivedCount || '—'}
        </div>

        {/* Subtle relative bar */}
        <div className="hidden lg:flex lg:col-span-2 items-center pr-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-border-subtle)]">
            {barPct > 0 ? (
              <div
                style={{ width: `${barPct}%` }}
                className="h-full rounded-full bg-[color-mix(in_srgb,var(--color-info)_60%,transparent)] dark:bg-[color-mix(in_srgb,var(--color-info)_55%,transparent)]"
              />
            ) : null}
          </div>
        </div>

        {/* Actions */}
        <div className="col-span-5 sm:col-span-4 md:col-span-4 lg:col-span-2 flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => startRename(lb)}
            className="rounded-md p-1.5 text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-border-subtle)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-border-subtle)] dark:hover:text-[var(--color-text)]"
            title="全局重命名"
            aria-label={`重命名标签 ${lb.name}`}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          {labels.length > 1 ? (
            <button
              type="button"
              onClick={() => startMerge(lb)}
              className="rounded-md p-1.5 text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-border-subtle)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-border-subtle)] dark:hover:text-[var(--color-text)]"
              title="合并至其他标签"
              aria-label={`合并标签 ${lb.name}`}
            >
              <GitMerge className="h-3.5 w-3.5" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setEditingLabelId(null);
              setMergingLabelId(null);
              setConfirmDeleteId(isConfirmingDelete ? null : lb.id);
            }}
            className="rounded-md p-1.5 text-[var(--color-text-faint)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)] dark:hover:text-[var(--color-danger)]"
            title="移除标签"
            aria-label={`移除标签 ${lb.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Inline Merge Row */}
      {isMerging ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--color-surface-muted)] px-5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[var(--color-text-muted)]">
              将 <strong className="text-[var(--color-text)]">#{lb.name}</strong> 的全部关联迁移合并至：
            </span>
            <select
              value={mergeTargetId}
              onChange={(e) => setMergeTargetId(e.target.value)}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs text-[var(--color-text)] focus:outline-none focus:ring-1 focus:ring-[var(--color-info)]"
            >
              {labels
                .filter((other) => other.id !== lb.id)
                .map((other) => (
                  <option key={other.id} value={other.id}>
                    #{other.name}（{other.noteCount ?? 0} 条）
                  </option>
                ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMergingLabelId(null)}
              className="rounded-md px-2.5 py-1 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] dark:hover:bg-[var(--color-surface)]/5"
            >
              取消
            </button>
            <button
              type="button"
              disabled={!mergeTargetId || busyAction}
              onClick={() => commitMerge(lb)}
              className="rounded-md bg-[var(--color-info)] px-3 py-1 font-medium text-[var(--color-inverse-text)] transition-colors hover:bg-[var(--color-info)] disabled:opacity-50"
            >
              确认合并
            </button>
          </div>
        </div>
      ) : null}

      {/* Inline Delete Confirm Row */}
      {isConfirmingDelete ? (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--color-danger)]/[0.06] px-5 py-2.5 text-xs">
          <span className="text-[var(--color-text-secondary)]">
            确认移除标签 <strong className="text-[var(--color-text)]">#{lb.name}</strong>？
            仅解除标签关联，不会删除任何小记或笔记正文。
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="rounded-md px-2.5 py-1 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] dark:hover:bg-[var(--color-surface)]/5"
            >
              取消
            </button>
            <button
              type="button"
              disabled={busyAction}
              onClick={() => commitDelete(lb)}
              className="rounded-md bg-[var(--color-danger)] px-3 py-1 font-medium text-[var(--color-on-danger)] transition-colors hover:bg-[var(--color-danger-strong)] disabled:opacity-50"
            >
              确认移除
            </button>
          </div>
        </div>
      ) : null}
    </React.Fragment>
  );
};
