import React from 'react';
import { ArrowRight, BookOpen, Lock, Settings2 } from 'lucide-react';

interface SampleWorkspaceNoticeProps {
  workspaceName: string;
  editableWorkspaceName: string | null;
  onSwitchToEditable: () => void;
  onOpenWorkspaceSettings: () => void;
}

/**
 * Persistent, low-friction notice for the built-in sample workspace.
 *
 * The sample is a read-only tour: it exists to show the shape of a mature
 * workspace (folders, branches, history) without becoming a second place where
 * users accidentally keep real notes. The CTA makes the writable personal
 * workspace one click away instead of forcing users through Settings.
 */
export const SampleWorkspaceNotice: React.FC<SampleWorkspaceNoticeProps> = ({
  workspaceName,
  editableWorkspaceName,
  onSwitchToEditable,
  onOpenWorkspaceSettings,
}) => {
  return (
    <aside
      data-testid="sample-readonly-notice"
      aria-label="示例工作区只读提示"
      className="fixed bottom-4 left-4 z-40 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-[color-mix(in_srgb,var(--color-accent)_28%,var(--color-border))] bg-[var(--color-surface)] p-4 shadow-lg"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]">
          <BookOpen className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-serif-editorial text-sm font-semibold text-[var(--color-text)]">
              只读示例工作区
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[color-mix(in_srgb,var(--color-accent)_25%,transparent)] bg-[var(--color-accent-soft)] px-1.5 py-0.5 text-2xs font-semibold uppercase tracking-wide text-[var(--color-accent-strong)]">
              <Lock className="h-2.5 w-2.5" />
              只读
            </span>
          </div>
          <p className="mt-1 text-2xs leading-relaxed text-[var(--color-text-muted)]">
            「{workspaceName}」用于快速浏览多级目录、分支与版本历史，不会保存你的修改。
            {editableWorkspaceName ? `写笔记请回到「${editableWorkspaceName}」。` : ''}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {editableWorkspaceName ? (
              <button
                type="button"
                data-testid="sample-readonly-switch"
                onClick={onSwitchToEditable}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3 text-2xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)]"
              >
                <span>切换到{editableWorkspaceName}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={onOpenWorkspaceSettings}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] px-3 text-2xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>工作区设置</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
