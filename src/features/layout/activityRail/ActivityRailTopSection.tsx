import React from 'react';
import type { MainNavView } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';
import { AppIcon } from '../../../registries/iconPacks';
import type { ActivityRailState } from './useActivityRail';
import { ActivityRailTooltip } from './ActivityRailTooltip';

interface ActivityRailTopSectionProps {
  rail: ActivityRailState;
  activeTab: string;
  sidebarCollapsed: boolean;
  openDocCount: number;
  onEnterNotesWorkspace: () => void;
  onSelectSpace: (view: MainNavView) => void;
  onOpenQuickCapture: () => void;
  onOpenCommandPalette: () => void;
}

export const ActivityRailTopSection: React.FC<ActivityRailTopSectionProps> = ({
  rail,
  activeTab,
  sidebarCollapsed,
  openDocCount,
  onEnterNotesWorkspace,
  onSelectSpace,
  onOpenQuickCapture,
  onOpenCommandPalette,
}) => {
  const { showLabels, showHoverTip, iconSize, isNotesMode, spaceItems } = rail;

  return (
    <div className="flex w-full flex-col items-center px-1.5">
      {/* Group 1: Global Quick Actions */}
      <div className="flex w-full flex-col items-center gap-1">
        <button
          type="button"
          onClick={onOpenQuickCapture}
          aria-label="记一笔 · 快速捕捉"
          title="记一笔 · 快速捕捉"
          className={cn(
            'group relative flex w-full flex-col items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--color-highlight)_12%,transparent)] text-[var(--color-highlight-strong)] dark:text-[var(--color-highlight)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-highlight)_20%,transparent)]',
            showLabels ? 'gap-1 py-1.5' : 'h-9'
          )}
        >
          <AppIcon name="quickCapture" className={iconSize} />
          {showLabels ? <span className="text-2xs font-medium leading-none whitespace-nowrap">记一笔</span> : null}
          <ActivityRailTooltip text="记一笔 · 随时记一条" hidden={showHoverTip} />
        </button>

        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="全局搜索 (⌘K)"
          title="全局搜索与命令 (⌘K)"
          className={cn(
            'group relative flex w-full flex-col items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]',
            showLabels ? 'gap-1 py-1.5' : 'h-9'
          )}
        >
          <AppIcon name="search" className={iconSize} />
          {showLabels ? <span className="text-2xs font-medium leading-none whitespace-nowrap">搜索</span> : null}
          <ActivityRailTooltip text="全局搜索与命令 (⌘K)" hidden={showHoverTip} />
        </button>
      </div>

      <div className="my-2 h-px w-6 bg-[color-mix(in_srgb,var(--color-border)_65%,transparent)]" aria-hidden="true" />

      {/* Group 2: Primary Content & Knowledge Views */}
      <nav aria-label="主视图切换" className="flex w-full flex-col items-center gap-1">
        <button
          type="button"
          onClick={onEnterNotesWorkspace}
          aria-label="笔记写作台"
          title="笔记写作台"
          className={cn(
            'group relative flex w-full flex-col items-center justify-center rounded-xl transition-all duration-150',
            showLabels ? 'gap-1 py-2' : 'h-10',
            isNotesMode
              ? 'bg-[color-mix(in_srgb,var(--color-surface)_92%,transparent)] text-[var(--color-text)] shadow-xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_75%,transparent)]'
              : 'text-[var(--color-text-faint)] hover:bg-[color-mix(in_srgb,var(--color-surface)_62%,transparent)] hover:text-[var(--color-text)]'
          )}
        >
          <AppIcon
            name="notes"
            className={cn(
              iconSize,
              'transition-transform duration-150 group-hover:scale-105',
              isNotesMode ? 'text-[var(--color-accent)]' : ''
            )}
          />
          {showLabels ? <span className="text-2xs font-medium leading-none whitespace-nowrap">笔记</span> : null}
          {openDocCount > 0 ? (
            <span
              className={cn(
                'absolute right-1 top-1 min-w-[14px] rounded-full px-1 text-center font-mono text-2xs leading-[14px] tabular-nums',
                isNotesMode
                  ? 'bg-[color-mix(in_srgb,var(--color-accent)_12%,transparent)] text-[var(--color-accent-strong)] dark:bg-[color-mix(in_srgb,var(--color-accent)_18%,transparent)] dark:text-[var(--color-accent)]'
                  : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
              )}
            >
              {openDocCount}
            </span>
          ) : null}
          <ActivityRailTooltip
            text={
              isNotesMode
                ? sidebarCollapsed
                  ? '笔记写作台 · 点击展开目录 (⌘\\)'
                  : '笔记写作台 · 再次点击收起目录'
                : '进入笔记写作台'
            }
            hidden={showHoverTip}
          />
        </button>

        {spaceItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSpace(item.id)}
              aria-label={item.label}
              title={item.tooltip}
              className={cn(
                'group relative flex w-full flex-col items-center justify-center rounded-xl transition-all duration-150',
                showLabels ? 'gap-1 py-2' : 'h-10',
                active
                  ? 'bg-[color-mix(in_srgb,var(--color-surface)_92%,transparent)] text-[var(--color-text)] shadow-xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_75%,transparent)]'
                  : 'text-[var(--color-text-faint)] hover:bg-[color-mix(in_srgb,var(--color-surface)_62%,transparent)] hover:text-[var(--color-text)]'
              )}
            >
              <AppIcon
                name={item.icon}
                className={cn(
                  iconSize,
                  'transition-transform duration-150 group-hover:scale-105',
                  active ? item.activeColor : ''
                )}
              />
              {showLabels ? (
                <span className="text-2xs font-medium leading-none whitespace-nowrap">{item.label}</span>
              ) : null}
              {showLabels && typeof item.count === 'number' && item.count > 0 ? (
                <span className="absolute right-1.5 top-1 text-2xs font-mono leading-none text-[var(--color-text-faint)] tabular-nums">
                  {item.count > 99 ? '99+' : item.count}
                </span>
              ) : null}
              <ActivityRailTooltip text={item.tooltip} hidden={showHoverTip} />
            </button>
          );
        })}
      </nav>
    </div>
  );
};
