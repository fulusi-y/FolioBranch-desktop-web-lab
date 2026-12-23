import React from 'react';
import { Crown, Moon, Settings, Sun } from 'lucide-react';
import type { MainNavView } from '../../../hooks/usePrefs';
import { cn } from '../../../lib/utils';
import type { AppSidebarState } from './useAppSidebar';

interface AppSidebarFooterProps {
  sidebar: AppSidebarState;
  activeTab: string;
  onSelectView: (view: MainNavView) => void;
  onOpenSettings?: () => void;
  onCollapse: () => void;
}

export const AppSidebarFooter: React.FC<AppSidebarFooterProps> = ({
  sidebar,
  activeTab,
  onSelectView,
  onOpenSettings,
  onCollapse,
}) => {
  const { isDark, toggleQuick, entitlements, openUpgradeModal } = sidebar;

  return (
    <div className="flex h-11 shrink-0 items-center justify-between border-t border-[var(--color-border)] px-2.5">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => (onOpenSettings ? onOpenSettings() : onSelectView('settings'))}
          title="偏好设置 (⌘ ,)"
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs transition-colors',
            activeTab === 'settings'
              ? 'bg-[var(--color-accent-soft)] font-medium text-[var(--color-accent-strong)]'
              : 'text-[var(--color-text-muted)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <Settings className="h-3.5 w-3.5" />
          <span>设置</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onCollapse();
            openUpgradeModal();
          }}
          className={cn(
            'flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors',
            entitlements.isPro
              ? 'text-[var(--color-highlight-strong)] hover:bg-[color-mix(in_srgb,var(--color-highlight)_10%,transparent)]'
              : 'text-[var(--color-text-muted)] hover:bg-[var(--color-accent-faint)] dark:hover:bg-[var(--color-surface-raised)]'
          )}
        >
          <Crown className="h-3.5 w-3.5" />
          <span>{entitlements.isPro ? 'Pro' : 'Free'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={toggleQuick}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)] dark:hover:bg-[var(--color-surface-raised)]"
        title={isDark ? '切换为浅色纸感' : '切换为深炭书房'}
        aria-label="切换明暗主题"
      >
        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </div>
  );
};
