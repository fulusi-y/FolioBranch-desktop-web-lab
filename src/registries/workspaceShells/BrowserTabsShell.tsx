import React from 'react';
import { Plus, Settings, Trash2 } from 'lucide-react';
import { ThemeBackdrop } from '../../components/ui/ThemeBackdrop';
import { WorkspaceTabStrip } from '../../components/ui/TabStrip';
import { AccountHubMenu } from '../../features/layout/AccountHubMenu';
import type { MainNavView } from '../../hooks/usePrefs';
import { cn } from '../../lib/utils';
import { AppIcon, type AppIconName } from '../iconPacks';
import type { WorkspaceShellProps } from './types';

interface SpaceNavItem {
  id: Exclude<MainNavView, 'trash' | 'settings'>;
  label: string;
  icon: AppIconName;
  activeColor: string;
}

const SPACE_NAV_ITEMS: SpaceNavItem[] = [
  { id: 'today', label: '今日', icon: 'today', activeColor: 'text-[var(--color-info)]' },
  { id: 'memo', label: '小记', icon: 'memo', activeColor: 'text-[var(--color-highlight)]' },
  { id: 'notes', label: '笔记', icon: 'notes', activeColor: 'text-[var(--color-accent)]' },
  { id: 'labels', label: '标签', icon: 'labels', activeColor: 'text-[var(--color-info)]' },
  { id: 'timeline', label: '时间线', icon: 'timeline', activeColor: 'text-[var(--color-info)]' },
];

export const BrowserTabsShell: React.FC<WorkspaceShellProps> = ({
  activeTab,
  docTabs,
  dirtyMap,
  labels,
  memoCount,
  totalNoteCount,
  trashCount,
  zenMode,
  onSelectSpace,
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
  onOpenWelcome,
  activeWorkspace,
  workspaces,
  onSwitchWorkspace,
  children,
}) => {
  const countForSpace = (id: SpaceNavItem['id']): number | null => {
    if (id === 'memo' && memoCount > 0) return memoCount;
    if (id === 'notes' && totalNoteCount > 0) return totalNoteCount;
    if (id === 'labels' && labels.length > 0) return labels.length;
    return null;
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      <ThemeBackdrop />
      <div className="relative z-10 flex h-full w-full flex-col overflow-hidden">
        {!zenMode ? (
          <header className="ui-frosted-bar relative z-40 flex h-12 shrink-0 items-center justify-between gap-2.5 border-b border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] px-3 select-none">
            {/* Left Zone: Compact Segmented Space Anchor (never steals width from doc tabs) */}
            <div className="flex shrink-0 items-center gap-2">
              <nav
                aria-label="核心视图切换"
                className="flex items-center gap-0.5 rounded-[10px] border border-[color-mix(in_srgb,var(--color-border)_55%,transparent)] bg-[color-mix(in_srgb,var(--color-text)_3.5%,transparent)] p-0.5"
              >
                {SPACE_NAV_ITEMS.map((item) => {
                  const active = activeTab === item.id;
                  const count = countForSpace(item.id);
                  const tooltip = count !== null ? `${item.label} (${count})` : item.label;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectSpace(item.id)}
                      title={tooltip}
                      aria-label={tooltip}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex h-7 items-center justify-center rounded-[8px] text-xs transition-all duration-150 whitespace-nowrap',
                        active
                          ? 'gap-1.5 bg-[var(--color-surface)] px-2.5 font-medium text-[var(--color-text)] shadow-xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_68%,transparent)]'
                          : 'w-7 text-[var(--color-text-muted)] hover:bg-[color-mix(in_srgb,var(--color-surface)_65%,transparent)] hover:text-[var(--color-text)]'
                      )}
                    >
                      <AppIcon
                        name={item.icon}
                        className={cn('h-3.5 w-3.5 shrink-0', active ? item.activeColor : '')}
                      />
                      {active ? <span className="hidden sm:inline">{item.label}</span> : null}
                    </button>
                  );
                })}
              </nav>

              {/* Contextual Transient Pill when viewing Trash / Settings standalone pages */}
              {activeTab === 'trash' ? (
                <span className="flex h-7 items-center gap-1.5 rounded-[8px] border border-[color-mix(in_srgb,var(--color-danger)_28%,transparent)] bg-[color-mix(in_srgb,var(--color-danger)_9%,var(--color-surface))] px-2.5 text-xs font-medium text-[var(--color-danger)]">
                  <Trash2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">回收站</span>
                </span>
              ) : activeTab === 'settings' ? (
                <span className="flex h-7 items-center gap-1.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-text)]">
                  <Settings className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]" />
                  <span className="hidden sm:inline">设置</span>
                </span>
              ) : null}

              <span
                aria-hidden="true"
                className="h-4 w-px shrink-0 bg-[color-mix(in_srgb,var(--color-border)_68%,transparent)]"
              />
            </div>

            {/* Center Zone: Pure Document Tabs Track + Browser-style New Tab Button */}
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <WorkspaceTabStrip
                activeTab={activeTab}
                showPinnedToday={false}
                openSpaceTabs={[]}
                docTabs={docTabs}
                dirtyMap={dirtyMap}
                fadeBgClass="from-[var(--color-surface-subtle)]"
                onActivateDocTab={onActivateDocTab}
                onCloseDocTab={onCloseDocTab}
                onCloseOtherDocTabs={onCloseOtherDocTabs}
                onCloseDocTabsToRight={onCloseDocTabsToRight}
                onCloseAllDocTabs={onCloseAllDocTabs}
                onRenameDocTab={onRenameDocTab}
                trailingSlot={
                  <button
                    type="button"
                    onClick={onCreateDraftNote}
                    aria-label="新建笔记"
                    title="新建笔记"
                    className={cn(
                      'flex shrink-0 items-center justify-center rounded-[8px] text-[var(--color-text-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]',
                      docTabs.length === 0 ? 'h-8 gap-1.5 px-2.5 text-xs font-medium' : 'h-8 w-8'
                    )}
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    {docTabs.length === 0 ? <span className="hidden sm:inline">新建笔记</span> : null}
                  </button>
                }
              />
            </div>

            {/* Right Zone: Quick Capture, Global Search (⌘K), & Account / Workspace Hub */}
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenQuickCapture}
                aria-label="记一笔 · 快速捕捉"
                title="记一笔 · 快速捕捉"
                className="flex h-8 items-center gap-1.5 rounded-[8px] bg-[color-mix(in_srgb,var(--color-highlight)_11%,transparent)] px-2.5 text-xs font-medium text-[var(--color-highlight-strong)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-highlight)_18%,transparent)] dark:text-[var(--color-highlight)]"
              >
                <AppIcon name="quickCapture" className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden xl:inline whitespace-nowrap">记一笔</span>
              </button>

              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="全局搜索与命令面板"
                title="全局搜索与命令面板 (⌘K)"
                className="flex h-8 items-center gap-2 rounded-[8px] border border-[color-mix(in_srgb,var(--color-border)_62%,transparent)] bg-[color-mix(in_srgb,var(--color-surface)_70%,transparent)] px-2.5 text-xs text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
              >
                <AppIcon name="search" className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden lg:inline text-[var(--color-text-faint)]">搜索</span>
                <kbd className="hidden font-mono text-[10px] text-[var(--color-text-faint)] sm:inline">
                  ⌘K
                </kbd>
              </button>

              <AccountHubMenu
                variant="bar"
                activeWorkspace={activeWorkspace}
                workspaces={workspaces}
                trashCount={trashCount}
                onSwitchWorkspace={onSwitchWorkspace}
                onOpenSettings={(sec) =>
                  onOpenSettings ? onOpenSettings(sec) : onSelectSpace('settings')
                }
                onOpenTrash={() => onSelectSpace('trash')}
                onOpenWelcome={onOpenWelcome}
              />
            </div>
          </header>
        ) : null}

        <div className="relative flex-1 min-h-0 overflow-hidden">
          <div className="relative z-10 h-full min-h-0">{children}</div>
        </div>
      </div>
    </div>
  );
};
