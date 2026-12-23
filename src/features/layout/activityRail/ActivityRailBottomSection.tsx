import React from 'react';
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
  accountHub?: React.ReactNode;
}

export const ActivityRailBottomSection: React.FC<ActivityRailBottomSectionProps> = ({
  rail,
  activeTab,
  trashCount,
  onSelectSpace,
  accountHub,
}) => {
  const { showLabels, showHoverTip, iconSize } = rail;

  return (
    <div className="flex w-full flex-col items-center px-1.5">
      <div className="mb-1.5 h-px w-6 bg-[color-mix(in_srgb,var(--color-border)_65%,transparent)]" aria-hidden="true" />

      <div className="flex w-full flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => onSelectSpace('trash')}
          aria-label="回收站"
          title={trashCount > 0 ? `回收站 (${trashCount})` : '回收站'}
          className={cn(
            'group relative flex w-full flex-col items-center justify-center rounded-xl transition-all duration-150',
            showLabels ? 'gap-1 py-1.5' : 'h-9',
            activeTab === 'trash'
              ? 'bg-[color-mix(in_srgb,var(--color-surface)_92%,transparent)] text-[var(--color-text)] shadow-xs ring-1 ring-[color-mix(in_srgb,var(--color-border)_75%,transparent)]'
              : 'text-[var(--color-text-faint)] hover:bg-[color-mix(in_srgb,var(--color-surface)_62%,transparent)] hover:text-[var(--color-text)]'
          )}
        >
          <AppIcon
            name="trash"
            className={cn(
              iconSize,
              'transition-transform duration-150 group-hover:scale-105',
              activeTab === 'trash' ? 'text-[var(--color-danger)]' : ''
            )}
          />
          {showLabels ? <span className="text-2xs font-medium leading-none whitespace-nowrap">回收站</span> : null}
          {showLabels && trashCount > 0 ? (
            <span className="absolute right-1.5 top-1 font-mono text-2xs leading-none text-[var(--color-text-faint)] tabular-nums">
              {trashCount}
            </span>
          ) : null}
          <ActivityRailTooltip text={trashCount > 0 ? `回收站 (${trashCount})` : '回收站'} hidden={showHoverTip} />
        </button>

        {accountHub}
      </div>
    </div>
  );
};
