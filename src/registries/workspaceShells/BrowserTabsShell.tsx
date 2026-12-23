import React, { useEffect, useRef, useState } from 'react';
import { Crown } from 'lucide-react';
import { ThemeBackdrop } from '../../components/ui/ThemeBackdrop';
import { WorkspaceTabStrip } from '../../components/ui/TabStrip';
import { WorkspaceSwitcher } from '../../features/layout/WorkspaceSwitcher';
import { useAuthEntitlements } from '../../hooks/useAuthEntitlements';
import {
  useThemeMode,
  type ClosableSpaceView,
} from '../../hooks/usePrefs';
import { cn } from '../../lib/utils';
import { AppIcon } from '../iconPacks';
import { ShellQuickLauncher } from './ShellQuickLauncher';
import type { WorkspaceShellProps } from './types';

export const BrowserTabsShell: React.FC<WorkspaceShellProps> = ({
  activeTab,
  openSpaceTabs,
  docTabs,
  dirtyMap,
  labels,
  memoCount,
  totalNoteCount,
  trashCount,
  zenMode,
  onSelectSpace,
  onCloseSpaceTab,
  onActivateDocTab,
  onCloseDocTab,
  onCloseOtherDocTabs,
  onCloseDocTabsToRight,
  onCloseAllDocTabs,
  onRenameDocTab,
  onCreateDraftNote,
  onOpenQuickCapture,
  onOpenCommandPalette,
  onOpenSettings,
  onOpenAccountSettings,
  activeWorkspace,
  workspaces,
  onSwitchWorkspace,
  onOpenWorkspaceSettings,
  onOpenWorkspaceCreator,
  children,
}) => {
  const { isDark, toggleQuick } = useThemeMode();
  const { entitlements } = useAuthEntitlements();
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [launcherAlignRight, setLauncherAlignRight] = useState(false);
  const launcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!launcherOpen) return;
    const onDocDown = (e: MouseEvent) => {
      if (launcherRef.current && !launcherRef.current.contains(e.target as Node)) {
        setLauncherOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLauncherOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [launcherOpen]);

  const countForSpace = (space: ClosableSpaceView): number | null => {
    if (space === 'memo') return memoCount;
    if (space === 'notes') return totalNoteCount;
    if (space === 'labels') return labels.length;
    if (space === 'trash' && trashCount > 0) return trashCount;
    return null;
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      {!zenMode ? (
        <header className="relative z-40 flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[color-mix(in_srgb,var(--color-border)_68%,transparent)] bg-[var(--color-surface-subtle)] px-3.5 select-none">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <WorkspaceSwitcher
              variant="bar"
              className="mr-1 shrink-0"
              activeWorkspace={activeWorkspace}
              workspaces={workspaces}
              onSwitchWorkspace={onSwitchWorkspace}
              onOpenWorkspaceSettings={onOpenWorkspaceSettings}
              onOpenWorkspaceCreator={onOpenWorkspaceCreator}
            />
            <WorkspaceTabStrip
              activeTab={activeTab}
              showPinnedToday
              openSpaceTabs={openSpaceTabs}
              docTabs={docTabs}
              dirtyMap={dirtyMap}
              counts={{
                memo: memoCount,
                notes: totalNoteCount,
                labels: labels.length,
                trash: trashCount > 0 ? trashCount : null,
              }}
              fadeBgClass="from-[var(--color-surface-subtle)]"
              onSelectSpace={onSelectSpace}
              onCloseSpaceTab={onCloseSpaceTab}
              onActivateDocTab={onActivateDocTab}
              onCloseDocTab={onCloseDocTab}
              onCloseOtherDocTabs={onCloseOtherDocTabs}
              onCloseDocTabsToRight={onCloseDocTabsToRight}
              onCloseAllDocTabs={onCloseAllDocTabs}
              onRenameDocTab={onRenameDocTab}
              trailingSlot={
                <div ref={launcherRef} className="relative shrink-0">
                  <ShellQuickLauncher
                    open={launcherOpen}
                    alignRight={launcherAlignRight}
                    openSpaceTabs={openSpaceTabs}
                    countForSpace={countForSpace}
                    onToggle={() => {
                      if (!launcherOpen && launcherRef.current) {
                        const rect = launcherRef.current.getBoundingClientRect();
                        setLauncherAlignRight(window.innerWidth - rect.left < 264);
                      }
                      setLauncherOpen((v) => !v);
                    }}
                    onClose={() => setLauncherOpen(false)}
                    onSelectSpace={onSelectSpace}
                    onCreateDraftNote={onCreateDraftNote}
                    onOpenQuickCapture={onOpenQuickCapture}
                  />
                </div>
              }
            />
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border-subtle)]/80 dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
              aria-label="全局搜索与命令面板"
              title="全局搜索与命令面板"
            >
              <AppIcon name="search" className="h-3.5 w-3.5" />
              <kbd className="hidden font-mono text-2xs text-[var(--color-text-faint)] sm:inline">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={onOpenAccountSettings}
              className={cn(
                'flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap',
                entitlements.isPro
                  ? 'text-[var(--color-highlight-strong)] hover:bg-[color-mix(in_srgb,var(--color-highlight)_12%,transparent)]'
                  : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/80 dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
              )}
              title={entitlements.isPro ? 'Pro 已激活' : '授权与 Pro'}
              aria-label="账户与 Pro 授权"
            >
              <Crown className={cn('h-3.5 w-3.5', entitlements.isPro ? 'text-[var(--color-highlight)]' : '')} />
              <span className="hidden md:inline">{entitlements.isPro ? 'Pro' : 'Free'}</span>
            </button>
            <button
              type="button"
              onClick={() => (onOpenSettings ? onOpenSettings() : onSelectSpace('settings'))}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                activeTab === 'settings'
                  ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs'
                  : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/80 dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
              )}
              aria-label="偏好设置"
              title="偏好设置 (⌘ ,)"
            >
              <AppIcon name="settings" className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleQuick}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border-subtle)]/80 dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
              aria-label={isDark ? '切换浅色纸感' : '切换深炭书房'}
              title={isDark ? '切换浅色纸感' : '切换深炭书房'}
            >
              <AppIcon name={isDark ? 'themeLight' : 'themeDark'} className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>
      ) : null}

      <div className="relative flex-1 min-h-0 overflow-hidden">
        <ThemeBackdrop />
        <div className="relative z-10 h-full min-h-0">{children}</div>
      </div>
    </div>
  );
};
