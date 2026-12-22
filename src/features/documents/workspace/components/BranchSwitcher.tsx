import React from 'react';
import { ChevronDown, Crown, GitBranch } from 'lucide-react';
import type { EntitlementFeatureKey } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { NoteBranch, NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import type { NoteSaveActionsState } from '../useNoteSaveActions';

interface BranchSwitcherProps {
  doc: NoteDocumentState;
  readOnly: boolean;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
  activeBranch: NoteBranch | undefined;
  entitlements: { features: { unlimitedBranches: boolean } };
  guardProFeature: (feature: EntitlementFeatureKey) => boolean;
  save: NoteSaveActionsState;
}

export const BranchSwitcher: React.FC<BranchSwitcherProps> = ({
  doc,
  readOnly,
  openPopover,
  setOpenPopover,
  activeBranch,
  entitlements,
  guardProFeature,
  save,
}) => {
  const {
    newBranchInput,
    setNewBranchInput,
    handleQuickBranchSwitch,
    handleQuickBranchCreate,
  } = save;

  if (!(!readOnly && doc.boundId && doc.detail)) return null;

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpenPopover(openPopover === 'branch' ? 'none' : 'branch')}
        className="flex h-7 items-center gap-1 rounded-md px-2 font-mono text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] transition-colors whitespace-nowrap"
      >
        <GitBranch className="h-3 w-3 text-[var(--color-accent)]" />
        <span>{activeBranch?.name ?? 'main'}</span>
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>
      {openPopover === 'branch' ? (
        <div className="absolute left-0 top-full z-40 mt-1.5 w-60 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-xl">
          <p className="px-2 pb-1.5 text-2xs text-[var(--color-text-faint)]">切换分支（自动存档当前工作树）</p>
          <div className="space-y-0.5">
            {doc.detail.branches.map((br) => (
              <button
                key={br.id}
                type="button"
                onClick={() => handleQuickBranchSwitch(br.id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-xs hover:bg-[var(--color-surface-subtle)]',
                  br.id === doc.detail?.activeBranchId && 'bg-[var(--color-surface-subtle)] font-medium'
                )}
              >
                <span className="font-mono">{br.name}</span>
                <span className="text-2xs text-[var(--color-text-faint)] tabular-nums">{br.commitCount} 提交</span>
              </button>
            ))}
          </div>
          <div className="mt-2 space-y-1.5 border-t border-[var(--color-border)] pt-2">
            {doc.detail.branches.length >= 2 && !entitlements.features.unlimitedBranches ? (
              <div className="flex items-center justify-between gap-1.5 rounded-md bg-[color-mix(in_srgb,var(--color-highlight)_10%,transparent)] px-2 py-1 text-2xs text-[var(--color-highlight-strong)]">
                <span>免费版已达 2 分支上限</span>
                <button
                  type="button"
                  onClick={() => {
                    setOpenPopover('none');
                    guardProFeature('unlimitedBranches');
                  }}
                  className="inline-flex items-center gap-0.5 font-semibold underline"
                >
                  <Crown className="h-3 w-3" />
                  <span>解锁无限</span>
                </button>
              </div>
            ) : null}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newBranchInput}
                onChange={(e) => setNewBranchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleQuickBranchCreate();
                }}
                placeholder="新建分支名…"
                className="flex-1 rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-xs focus:border-[var(--color-accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleQuickBranchCreate}
                className="rounded-md bg-[var(--color-accent)] px-2 py-1 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
              >
                新建
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
