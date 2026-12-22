import React from 'react';
import { Plus } from 'lucide-react';
import { AppIcon } from '../../../registries/iconPacks';

interface TodaySubHeaderProps {
  dateHeader: string;
  isLaunchpad: boolean;
  readOnly: boolean;
  onCreateDraftNote: () => void;
}

export const TodaySubHeader: React.FC<TodaySubHeaderProps> = ({
  dateHeader,
  isLaunchpad,
  readOnly,
  onCreateDraftNote,
}) => {
  return (
    <div className="border-b border-[var(--color-border-subtle)] bg-[color-mix(in_srgb,var(--color-bg)_78%,transparent)] px-6 py-2.5 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--color-info)_10%,transparent)] text-[var(--color-info)]">
            <AppIcon name="today" className="h-4 w-4" />
          </span>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="text-sm font-semibold text-[var(--color-text)]">今日</span>
            <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
              {dateHeader} · 捕捉、回顾、继续
            </span>
          </div>
        </div>

        {!isLaunchpad && !readOnly ? (
          <button
            type="button"
            onClick={onCreateDraftNote}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent)] px-3.5 py-2 text-xs font-medium text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-strong)] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新建笔记</span>
          </button>
        ) : null}
      </div>
    </div>
  );
};
