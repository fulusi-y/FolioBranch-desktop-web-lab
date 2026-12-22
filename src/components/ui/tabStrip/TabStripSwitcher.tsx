import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { TabStripSwitcherPanel } from './TabStripSwitcherPanel';
import type { TabStripState } from './useTabStrip';

interface TabStripSwitcherProps {
  strip: TabStripState;
}

export const TabStripSwitcher: React.FC<TabStripSwitcherProps> = ({ strip }) => {
  const {
    showOverflowTrigger,
    switcherRef,
    switcherOpen,
    setSwitcherOpen,
    setFilterQuery,
    totalClosableCount,
  } = strip;

  if (!showOverflowTrigger) return null;

  return (
    <div ref={switcherRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => {
          setFilterQuery('');
          setSwitcherOpen((v) => !v);
        }}
        title={`全部已打开标签（${totalClosableCount}）`}
        aria-label="查看全部已打开标签"
        aria-expanded={switcherOpen}
        className={cn(
          'flex h-8 items-center gap-1 rounded-lg px-2 text-2xs transition-colors',
          switcherOpen
            ? 'bg-[var(--color-surface)] text-[var(--color-text)] shadow-xs ring-1 ring-[var(--color-border-strong)]'
            : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/80 dark:hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
        )}
      >
        <span className="font-mono text-2xs tabular-nums text-[var(--color-text-faint)]">
          {totalClosableCount}
        </span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>

      {switcherOpen ? <TabStripSwitcherPanel strip={strip} /> : null}
    </div>
  );
};
