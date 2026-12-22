import React from 'react';
import {
  FilePlus2,
  PanelLeftClose,
  Search,
  Zap,
} from 'lucide-react';

interface AppSidebarTopProps {
  workspaceSwitcher: React.ReactNode;
  onOpenCommandPalette: () => void;
  onCollapse: () => void;
  onOpenQuickCapture: () => void;
  onCreateDraftNote: () => void;
}

export const AppSidebarTop: React.FC<AppSidebarTopProps> = ({
  workspaceSwitcher,
  onOpenCommandPalette,
  onCollapse,
  onOpenQuickCapture,
  onCreateDraftNote,
}) => {
  return (
    <>
      {/* Top Workspace Row */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 px-3">
        <div className="min-w-0 flex-1">{workspaceSwitcher}</div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="flex h-7 items-center gap-1 rounded-md px-2 text-2xs text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
            title="全局搜索与命令 (⌘K)"
            aria-label="全局搜索与命令 (⌘K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="font-mono text-2xs">⌘K</span>
          </button>
          <button
            type="button"
            onClick={onCollapse}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
            title="收起侧边栏 (⌘\)"
            aria-label="收起侧边栏"
          >
            <PanelLeftClose className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Dual Hero Action Buttons */}
      <div className="grid grid-cols-2 gap-1.5 px-3 pb-3 pt-1">
        <button
          type="button"
          onClick={onOpenQuickCapture}
          className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[color-mix(in_srgb,var(--color-highlight)_20%,transparent)] bg-[color-mix(in_srgb,var(--color-highlight)_10%,transparent)] text-xs font-medium text-[var(--color-highlight-strong)] dark:bg-[color-mix(in_srgb,var(--color-highlight)_12%,transparent)] text-[var(--color-highlight)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-highlight)_18%,transparent)] whitespace-nowrap"
        >
          <Zap className="h-3.5 w-3.5" />
          <span>速记</span>
        </button>
        <button
          type="button"
          onClick={onCreateDraftNote}
          className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-accent)] text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
        >
          <FilePlus2 className="h-3.5 w-3.5" />
          <span>新笔记</span>
        </button>
      </div>
    </>
  );
};
