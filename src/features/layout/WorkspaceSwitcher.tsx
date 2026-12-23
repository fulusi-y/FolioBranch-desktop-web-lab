import React from 'react';
import {
  ChevronDown,
  Layers,
  Lock,
} from 'lucide-react';
import { useRailLabelsPref } from '../../hooks/usePrefs';
import { cn } from '../../lib/utils';
import {
  useWorkspaceSwitcher,
} from './workspaceSwitcher/useWorkspaceSwitcher';
import type { WorkspaceSwitcherProps } from './workspaceSwitcher/workspaceSwitcherModel';
import { WorkspaceSwitcherMenu } from './workspaceSwitcher/WorkspaceSwitcherMenu';

export type { WorkspaceSwitcherProps };

export const WorkspaceSwitcher: React.FC<WorkspaceSwitcherProps> = (props) => {
  const {
    variant,
    activeWorkspace,
    workspaces,
    className,
  } = props;
  const [showRailLabels] = useRailLabelsPref();
  const switcher = useWorkspaceSwitcher(props);
  const {
    open,
    setOpen,
    switchingId,
    menuPos,
    triggerRef,
    menuRef,
    activeName,
    activeIsSample,
    entitlements,
    isSandbox,
    handleSelectWorkspace,
    handleCreateWorkspace,
    handleManageWorkspaces,
  } = switcher;

  const triggerLabel = `切换工作区：${activeName}`;
  const triggerAria = {
    'aria-haspopup': 'menu' as const,
    'aria-expanded': open,
    'aria-label': triggerLabel,
  };

  const glyph = activeIsSample ? (
    <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
  ) : (
    <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
  );

  const railGlyphSize = showRailLabels ? 'h-[17px] w-[17px]' : 'h-[18px] w-[18px]';
  const railGlyph = activeIsSample ? (
    <Lock className={cn(railGlyphSize, 'shrink-0')} />
  ) : (
    <Layers className={cn(railGlyphSize, 'shrink-0')} />
  );

  const menu = (
    <WorkspaceSwitcherMenu
      open={open}
      menuPos={menuPos}
      menuRef={menuRef}
      activeWorkspace={activeWorkspace}
      workspaces={workspaces}
      switchingId={switchingId}
      isSandbox={isSandbox}
      canCreateWorkspace={entitlements.features.customWorkspaces}
      onSelectWorkspace={(workspace) => void handleSelectWorkspace(workspace)}
      onCreateWorkspace={handleCreateWorkspace}
      onManageWorkspaces={handleManageWorkspaces}
    />
  );

  if (variant === 'rail') {
    return (
      <div className={cn('relative w-full', className)}>
        <button
          ref={triggerRef}
          type="button"
          {...triggerAria}
          title={`当前：${activeName} · 切换工作区`}
          onClick={() => setOpen((value) => !value)}
          className={cn(
            'group relative flex w-full flex-col items-center justify-center rounded-xl transition-colors',
            showRailLabels ? 'gap-1 py-1.5' : 'h-9',
            open
              ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[var(--color-border-strong)]'
              : 'text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
          )}
        >
          {railGlyph}
          {showRailLabels ? (
            <span className="text-2xs font-medium leading-none whitespace-nowrap">
              工作区
            </span>
          ) : null}
          <span
            role="tooltip"
            className={cn(
              'pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-2xs font-medium text-[var(--color-text)] opacity-0 shadow-md transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100',
              open && 'hidden'
            )}
          >
            当前：{activeName} · 切换工作区
          </span>
        </button>
        {menu}
      </div>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className={cn('relative min-w-0', className)}>
        <button
          ref={triggerRef}
          type="button"
          {...triggerAria}
          title={`${activeName} · 切换工作区`}
          onClick={() => setOpen((value) => !value)}
          className={cn(
            'flex h-8 w-full min-w-0 items-center gap-1.5 rounded-lg border border-transparent px-1.5 text-left text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-subtle)]',
            open && 'border-[var(--color-border)] bg-[var(--color-surface)] shadow-xs'
          )}
        >
          {glyph}
          <span className="min-w-0 flex-1 truncate">{activeName}</span>
          {activeIsSample ? (
            <span className="shrink-0 text-2xs font-medium text-[var(--color-text-faint)]">只读</span>
          ) : null}
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)] transition-transform',
              open && 'rotate-180'
            )}
          />
        </button>
        {menu}
      </div>
    );
  }

  return (
    <div className={cn('relative min-w-0', className)}>
      <button
        ref={triggerRef}
        type="button"
        {...triggerAria}
        title={`${activeName} · 切换工作区`}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex h-8 min-w-0 items-center gap-1.5 rounded-lg border border-transparent px-2 text-left text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-surface)] dark:hover:bg-[var(--color-surface-subtle)]',
          open && 'border-[var(--color-border)] bg-[var(--color-surface)] shadow-xs'
        )}
      >
        {glyph}
        <span className="max-w-[96px] truncate sm:max-w-[164px]">{activeName}</span>
        {activeIsSample ? (
          <span className="hidden shrink-0 rounded-full border border-[var(--color-border)] px-1.5 py-0.5 text-2xs font-medium text-[var(--color-text-faint)] sm:inline">
            只读
          </span>
        ) : null}
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)] transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>
      {menu}
    </div>
  );
};
