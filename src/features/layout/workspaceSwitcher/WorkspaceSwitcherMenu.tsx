import React from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  FolderGit2,
  Loader2,
  Lock,
  Plus,
  Settings2,
} from 'lucide-react';
import type { WorkspaceDTO } from '../../../lib/gitkeep';
import { cn } from '../../../lib/utils';
import {
  WORKSPACE_MENU_WIDTH,
  type WorkspaceMenuPosition,
} from './workspaceSwitcherModel';

interface WorkspaceSwitcherMenuProps {
  open: boolean;
  menuPos: WorkspaceMenuPosition | null;
  menuRef: React.RefObject<HTMLDivElement | null>;
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  switchingId: string | null;
  isSandbox: boolean;
  canCreateWorkspace: boolean;
  onSelectWorkspace: (workspace: WorkspaceDTO) => void;
  onCreateWorkspace: () => void;
  onManageWorkspaces: () => void;
}

export const WorkspaceSwitcherMenu: React.FC<WorkspaceSwitcherMenuProps> = ({
  open,
  menuPos,
  menuRef,
  activeWorkspace,
  workspaces,
  switchingId,
  isSandbox,
  canCreateWorkspace,
  onSelectWorkspace,
  onCreateWorkspace,
  onManageWorkspaces,
}) => {
  if (!open) return null;

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label="切换工作区"
      style={{
        position: 'fixed',
        top: menuPos?.top ?? 0,
        left: menuPos?.left ?? 0,
        width: menuPos?.width ?? WORKSPACE_MENU_WIDTH,
        visibility: menuPos ? 'visible' : 'hidden',
      }}
      className="z-[100] overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-xl"
    >
      <div className="px-2.5 pb-1 pt-1.5 text-2xs font-medium text-[var(--color-text-faint)]">
        工作区
      </div>
      <div className="space-y-0.5">
        {workspaces.map((workspace) => {
          const isCurrent = workspace.id === activeWorkspace?.id;
          const isSwitching = switchingId === workspace.id;
          return (
            <button
              key={workspace.id}
              type="button"
              role="menuitemradio"
              aria-checked={isCurrent}
              disabled={Boolean(switchingId)}
              onClick={() => onSelectWorkspace(workspace)}
              className={cn(
                'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors disabled:opacity-60',
                isCurrent
                  ? 'bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)] text-[var(--color-text)]'
                  : 'text-[var(--color-text)] hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]'
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                {workspace.kind === 'sample' ? (
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
                ) : (
                  <FolderGit2
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      isCurrent ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-faint)]'
                    )}
                  />
                )}
                <span className="truncate">{workspace.name}</span>
                {workspace.kind === 'sample' ? (
                  <span className="shrink-0 rounded-full border border-[var(--color-border)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-text-faint)]">
                    只读示例
                  </span>
                ) : null}
              </span>
              {isSwitching ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--color-accent)]" />
              ) : isCurrent ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="my-1.5 border-t border-[var(--color-border-subtle)]" />
      <button
        type="button"
        role="menuitem"
        disabled={isSandbox}
        title={isSandbox ? 'Web 演示使用固定示例库；创建自定义工作区请使用桌面版' : undefined}
        onClick={onCreateWorkspace}
        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] disabled:cursor-not-allowed disabled:opacity-45 dark:hover:bg-[var(--color-surface-subtle)]"
      >
        <span className="flex items-center gap-2">
          <Plus className="h-3.5 w-3.5 text-[var(--color-accent)]" />
          <span>新建工作区…</span>
        </span>
        {!canCreateWorkspace ? (
          <span className="text-2xs font-semibold text-[var(--color-highlight)]">Pro</span>
        ) : null}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onManageWorkspaces}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-[var(--color-text)] transition-colors hover:bg-[var(--color-bg-subtle)] dark:hover:bg-[var(--color-surface-subtle)]"
      >
        <Settings2 className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
        <span>管理工作区…</span>
      </button>
    </div>,
    document.body
  );
};
