import React from 'react';
import { cn } from '../../lib/utils';
import { ActivityRailBottomSection } from './activityRail/ActivityRailBottomSection';
import { ActivityRailTopSection } from './activityRail/ActivityRailTopSection';
import type { ActivityRailProps } from './activityRail/activityRailModel';
import { useActivityRail } from './activityRail/useActivityRail';

export type { ActivityRailProps };

export const ActivityRail: React.FC<ActivityRailProps> = ({
  activeTab,
  sidebarCollapsed,
  openDocCount,
  memoCount,
  labelCount,
  trashCount,
  onEnterNotesWorkspace,
  onSelectSpace,
  onOpenQuickCapture,
  onOpenCommandPalette,
  onOpenSettings,
  onOpenAccountSettings,
  workspaceSwitcher,
}) => {
  const rail = useActivityRail({ activeTab, memoCount, labelCount });

  return (
    <aside
      aria-label="主工作区导航"
      className={cn(
        'relative z-30 flex h-full shrink-0 flex-col items-center justify-between border-r border-[var(--color-border)] bg-[var(--color-bg)] py-2.5 select-none transition-[width] duration-150',
        rail.showLabels ? 'w-[66px]' : 'w-[54px]'
      )}
    >
      {/* Top Workspace Switcher + Global Capture + Search */}
      <ActivityRailTopSection
        rail={rail}
        activeTab={activeTab}
        sidebarCollapsed={sidebarCollapsed}
        openDocCount={openDocCount}
        workspaceSwitcher={workspaceSwitcher}
        onEnterNotesWorkspace={onEnterNotesWorkspace}
        onSelectSpace={onSelectSpace}
        onOpenQuickCapture={onOpenQuickCapture}
        onOpenCommandPalette={onOpenCommandPalette}
      />

      {/* Bottom Utilities: Account/Pro, Trash, Settings, Theme */}
      <ActivityRailBottomSection
        rail={rail}
        activeTab={activeTab}
        trashCount={trashCount}
        onSelectSpace={onSelectSpace}
        onOpenSettings={onOpenSettings}
        onOpenAccountSettings={onOpenAccountSettings}
      />
    </aside>
  );
};
