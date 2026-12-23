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
  accountHub,
}) => {
  const rail = useActivityRail({ activeTab, memoCount, labelCount });

  return (
    <aside
      aria-label="主工作区导航"
      className={cn(
        'ui-frosted-rail relative z-30 flex h-full shrink-0 flex-col items-center justify-between overflow-y-auto border-r border-[color-mix(in_srgb,var(--color-border)_58%,transparent)] py-2.5 select-none transition-[width] duration-150 [scrollbar-width:none]',
        rail.showLabels ? 'w-[66px]' : 'w-[54px]'
      )}
    >
      {/* Top Global Capture + Search + Writing Studio & Knowledge Spaces */}
      <ActivityRailTopSection
        rail={rail}
        activeTab={activeTab}
        sidebarCollapsed={sidebarCollapsed}
        openDocCount={openDocCount}
        onEnterNotesWorkspace={onEnterNotesWorkspace}
        onSelectSpace={onSelectSpace}
        onOpenQuickCapture={onOpenQuickCapture}
        onOpenCommandPalette={onOpenCommandPalette}
      />

      {/* Bottom Utilities: Trash + Avatar Account/System Hub */}
      <ActivityRailBottomSection
        rail={rail}
        activeTab={activeTab}
        trashCount={trashCount}
        onSelectSpace={onSelectSpace}
        accountHub={accountHub}
      />
    </aside>
  );
};
