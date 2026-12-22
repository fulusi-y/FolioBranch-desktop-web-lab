import React from 'react';
import { GitBranch, Plus, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import type { TimelineState } from './useTimeline';

interface TimelineBranchesProps {
  timeline: TimelineState;
}

export const TimelineBranches: React.FC<TimelineBranchesProps> = ({ timeline }) => {
  const {
    detail,
    readOnly,
    isEditorial,
    activeBranch,
    creatingBranch,
    setCreatingBranch,
    newBranchName,
    setNewBranchName,
    busy,
    handleSwitchBranch,
    handleCreateBranch,
    handleDeleteBranch,
  } = timeline;

  return (
    <div className="border-b border-[var(--color-border)] px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <span
          className={cn(
            'text-2xs font-medium text-[var(--color-text-faint)]',
            isEditorial && 'font-mono text-2xs uppercase tracking-[0.12em]'
          )}
        >
          分支（切换前自动存档工作树）
        </span>
        {!readOnly ? (
          <button
            type="button"
            onClick={() => setCreatingBranch((v) => !v)}
            className="inline-flex items-center gap-0.5 text-2xs font-medium text-[var(--color-accent-strong)] hover:underline"
          >
            <Plus className="h-3 w-3" />
            <span>新建分支</span>
          </button>
        ) : null}
      </div>

      {creatingBranch ? (
        <div className="mb-2.5 flex items-center gap-1.5">
          <input
            autoFocus
            type="text"
            value={newBranchName}
            onChange={(e) => setNewBranchName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreateBranch();
              if (e.key === 'Escape') setCreatingBranch(false);
            }}
            placeholder="如 draft / v2…"
            className="flex-1 rounded-lg border border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)] bg-[var(--color-surface)] px-2.5 py-1 text-xs focus:outline-none"
          />
          <button
            type="button"
            disabled={busy || !newBranchName.trim()}
            onClick={handleCreateBranch}
            className="rounded-lg bg-[var(--color-accent)] px-2.5 py-1 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] disabled:opacity-40"
          >
            创建
          </button>
        </div>
      ) : null}

      <div className="space-y-1">
        {detail.branches.map((br) => {
          const isActive = br.id === activeBranch?.id;
          return (
            <div
              key={br.id}
              className={cn(
                'group flex items-center justify-between text-xs transition-colors',
                isEditorial
                  ? 'border-l-2 border-transparent border-b border-b-[var(--color-border-subtle)] py-2 pl-2.5 pr-1'
                  : 'rounded-lg px-2.5 py-1.5',
                isActive
                  ? isEditorial
                    ? 'border-l-[var(--color-accent)] font-medium text-[var(--color-text)]'
                    : 'bg-[var(--color-surface)] font-medium text-[var(--color-text)] shadow-xs'
                  : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]'
              )}
            >
              <button
                type="button"
                disabled={readOnly}
                onClick={() => handleSwitchBranch(br.id)}
                className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-default"
              >
                <GitBranch className={cn('h-3.5 w-3.5 shrink-0', isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-faint)]')} />
                <span className="truncate font-mono">{br.name}</span>
                {br.isDefault ? <span className="text-2xs text-[var(--color-text-faint)]">默认</span> : null}
              </button>
              <div className="flex shrink-0 items-center gap-2 text-2xs text-[var(--color-text-faint)] tabular-nums">
                <span>{br.commitCount}</span>
                {!readOnly && !br.isDefault ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteBranch(br.id, br.name)}
                    className="rounded p-0.5 text-[var(--color-text-faint)] opacity-0 hover:text-[var(--color-danger)] group-hover:opacity-100"
                    title="删除分支"
                    aria-label="删除分支"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
