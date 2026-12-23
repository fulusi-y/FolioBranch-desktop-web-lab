import React from 'react';
import { ChevronDown, Save } from 'lucide-react';
import { COMMIT_PREFIXES, formatCommitMessage } from '../../../../lib/gitkeep';
import { cn } from '../../../../lib/utils';
import type { NoteDocumentState, NotePopoverKind } from '../noteWorkspaceTypes';
import type { NoteSaveActionsState } from '../useNoteSaveActions';

interface SaveSplitButtonProps {
  doc: NoteDocumentState;
  save: NoteSaveActionsState;
  openPopover: NotePopoverKind;
  setOpenPopover: React.Dispatch<React.SetStateAction<NotePopoverKind>>;
}

export const SaveSplitButton: React.FC<SaveSplitButtonProps> = ({
  doc,
  save,
  openPopover,
  setOpenPopover,
}) => {
  const {
    commitPrefix,
    setCommitPrefix,
    commitMessage,
    setCommitMessage,
    triggerSavePrompt,
    executeQuickSave,
    executeManualCommit,
  } = save;

  return (
    <div className="relative ml-0.5 flex items-center">
      <button
        type="button"
        onClick={executeQuickSave}
        title="保存并提交至时间线 (⌘S)"
        className={cn(
          'inline-flex h-7 items-center gap-1 rounded-l-lg px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150',
          doc.isDirty
            ? 'ui-cta-studio rounded-r-none'
            : 'border border-r-0 border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_72%,transparent)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
        )}
      >
        <Save className="h-3.5 w-3.5" />
        <span>保存</span>
      </button>
      <button
        type="button"
        onClick={() => {
          if (openPopover === 'save') {
            setOpenPopover('none');
          } else {
            triggerSavePrompt();
          }
        }}
        title="选择变更类型并填写提交说明 (⇧⌘S)"
        aria-label="带说明保存"
        className={cn(
          'inline-flex h-7 w-6 items-center justify-center rounded-r-lg transition-all duration-150 shrink-0',
          doc.isDirty
            ? 'border-l border-[rgb(255_255_255_/_0.22)] bg-[var(--color-accent)] text-[var(--color-on-accent)]/90 shadow-[inset_0_1px_0_rgb(255_255_255_/_0.22)] hover:bg-[var(--color-accent-strong)]'
            : 'border border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_72%,transparent)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
        )}
      >
        <ChevronDown className="h-3 w-3" />
      </button>

      {openPopover === 'save' ? (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[var(--color-text)]">保存并提交版本</p>
            <span className="font-mono text-2xs text-[var(--color-text-faint)]">⇧⌘S</span>
          </div>
          <p className="mt-1 text-2xs text-[var(--color-text-muted)]">
            选择语义前缀便于在全局时间线中按动作筛选，留空将使用默认说明。
          </p>

          {/* Semantic Commit Prefix Selector */}
          <div className="mt-2.5 flex flex-wrap gap-1">
            {COMMIT_PREFIXES.map((item) => {
              const selected = commitPrefix === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setCommitPrefix(item.key)}
                  className={cn(
                    'rounded-md px-2 py-1 text-2xs font-medium transition-colors whitespace-nowrap',
                    selected
                      ? 'bg-[var(--color-text)] text-[var(--color-inverse-text)] bg-[var(--color-text)] text-[var(--color-bg)]'
                      : 'bg-[var(--color-surface-subtle)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <input
            autoFocus
            type="text"
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) executeManualCommit();
              if (e.key === 'Escape') setOpenPopover('none');
            }}
            placeholder="补充本次修改说明，例如：重写第三节、补充架构图…"
            className="mt-2.5 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:border-[var(--color-accent)] focus:outline-none"
          />

          <div className="mt-2 flex items-center justify-between text-2xs text-[var(--color-text-faint)]">
            <span className="truncate">
              预览：{formatCommitMessage(commitPrefix, commitMessage, doc.boundId ? undefined : '创建笔记')}
            </span>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpenPopover('none')}
              className="rounded-lg px-2.5 py-1 text-xs text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
            >
              取消
            </button>
            <button
              type="button"
              onClick={executeManualCommit}
              className="rounded-lg bg-[var(--color-accent)] px-3 py-1 text-xs font-medium text-[var(--color-on-accent)] hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
            >
              保存提交
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
