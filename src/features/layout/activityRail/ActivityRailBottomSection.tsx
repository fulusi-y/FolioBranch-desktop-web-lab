import React from 'react';
import { Crown, User } from 'lucide-react';
import type { MainNavView } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';
import { AppIcon } from '../../../registries/iconPacks';
import type { ActivityRailState } from './useActivityRail';
import { ActivityRailTooltip } from './ActivityRailTooltip';

interface ActivityRailBottomSectionProps {
  rail: ActivityRailState;
  activeTab: string;
  trashCount: number;
  onSelectSpace: (view: MainNavView) => void;
  onOpenSettings?: () => void;
  onOpenAccountSettings: () => void;
}

export const ActivityRailBottomSection: React.FC<ActivityRailBottomSectionProps> = ({
  rail,
  activeTab,
  trashCount,
  onSelectSpace,
  onOpenSettings,
  onOpenAccountSettings,
}) => {
  const {
    entitlements,
    showLabels,
    showHoverTip,
    iconSize,
    isDark,
    toggleQuick,
  } = rail;

  return (
    <div className="flex w-full flex-col items-center gap-1 px-1.5">
      <div className="mb-0.5 h-px w-7 bg-[var(--color-border-subtle)]" aria-hidden="true" />

      <button
        type="button"
        onClick={onOpenAccountSettings}
        aria-label="账户与 Pro 授权"
        title="账户与 Pro 授权"
        className={cn(
          'group relative flex w-full flex-col items-center justify-center rounded-xl transition-colors',
          showLabels ? 'gap-1 py-1.5' : 'h-9',
          entitlements.isPro
            ? 'text-[var(--color-highlight)] hover:bg-[color-mix(in_srgb,var(--color-highlight)_12%,transparent)]'
            : 'text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
        )}
      >
        {entitlements.isPro ? <Crown className={iconSize} /> : <User className={iconSize} />}
        {showLabels ? (
          <span className="text-2xs font-medium leading-none whitespace-nowrap">
            {entitlements.isPro ? 'Pro' : '账户'}
          </span>
        ) : null}
        <ActivityRailTooltip
          text={
            entitlements.isPro
              ? 'Pro 已激活 · 本机离线授权'
              : '授权与 Pro（当前 Free 版）'
          }
          hidden={showHoverTip}
        />
      </button>

      <button
        type="button"
        onClick={() => onSelectSpace('trash')}
        aria-label="回收站"
        title={trashCount > 0 ? `回收站 (${trashCount})` : '回收站'}
        className={cn(
          'group relative flex w-full flex-col items-center justify-center rounded-xl transition-colors',
          showLabels ? 'gap-1 py-1.5' : 'h-9',
          activeTab === 'trash'
            ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[var(--color-border-strong)]'
            : 'text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
        )}
      >
        <AppIcon
          name="trash"
          className={cn(iconSize, activeTab === 'trash' ? 'text-[var(--color-danger)]' : '')}
        />
        {showLabels ? <span className="text-2xs font-medium leading-none whitespace-nowrap">回收站</span> : null}
        {showLabels && trashCount > 0 ? (
          <span className="absolute right-1.5 top-1 font-mono text-2xs leading-none text-[var(--color-text-faint)] tabular-nums">
            {trashCount}
          </span>
        ) : null}
        <ActivityRailTooltip text={trashCount > 0 ? `回收站 (${trashCount})` : '回收站'} hidden={showHoverTip} />
      </button>

      <button
        type="button"
        onClick={() => (onOpenSettings ? onOpenSettings() : onSelectSpace('settings'))}
        aria-label="系统设置"
        title="系统设置 (⌘ ,)"
        className={cn(
          'group relative flex w-full flex-col items-center justify-center rounded-xl transition-colors',
          showLabels ? 'gap-1 py-1.5' : 'h-9',
          activeTab === 'settings'
            ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-2xs ring-1 ring-[var(--color-border-strong)]'
            : 'text-[var(--color-text-faint)] hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
        )}
      >
        <AppIcon
          name="settings"
          className={cn(iconSize, activeTab === 'settings' ? 'text-[var(--color-accent)]' : '')}
        />
        {showLabels ? <span className="text-2xs font-medium leading-none whitespace-nowrap">设置</span> : null}
        <ActivityRailTooltip text="偏好设置 (⌘ ,)" hidden={showHoverTip} />
      </button>

      <button
        type="button"
        onClick={toggleQuick}
        aria-label={isDark ? '切换为浅色纸感' : '切换为深炭书房'}
        title={isDark ? '切换为浅色纸感' : '切换为深炭书房'}
        className="group relative mt-0.5 flex h-9 w-full items-center justify-center rounded-xl text-[var(--color-text-faint)] transition-colors hover:bg-[var(--color-surface)]/70 dark:hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
      >
        <AppIcon name={isDark ? 'themeLight' : 'themeDark'} className={iconSize} />
        <ActivityRailTooltip text={isDark ? '切换为浅色纸感' : '切换为深炭书房'} hidden={showHoverTip} />
      </button>
    </div>
  );
};
