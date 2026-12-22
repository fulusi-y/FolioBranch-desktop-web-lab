import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { AppIcon } from '../../../registries/iconPacks';
import { DocTabItem } from './DocTabItem';
import { SPACE_TAB_META } from './tabStripMeta';
import type { TabStripState } from './useTabStrip';

interface TabStripTrackProps {
  strip: TabStripState;
}

export const TabStripTrack: React.FC<TabStripTrackProps> = ({ strip }) => {
  const {
    activeTab,
    showPinnedToday,
    onSelectSpace,
    scrollState,
    fadeBgClass,
    scrollRef,
    updateScrollState,
    handleWheel,
    scrollByDelta,
    openSpaceTabs,
    counts,
    onCloseSpaceTab,
    openSpaceMenu,
    docTabs,
    dirtyMap,
    onActivateDocTab,
    onCloseDocTab,
    onRenameDocTab,
    renamingKey,
    setRenamingKey,
    openDocMenu,
  } = strip;

  return (
    <>
      {/* Pinned Home Anchor (never scrolls out of view) */}
      {showPinnedToday && onSelectSpace ? (
        <button
          type="button"
          onClick={() => onSelectSpace('today')}
          title="今日（视图）"
          className={cn(
            'relative flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-2xs font-medium transition-colors whitespace-nowrap',
            activeTab === 'today'
              ? 'text-[var(--color-text)]'
              : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/60 hover:text-[var(--color-text)]'
          )}
        >
          <AppIcon name="today" className="h-3.5 w-3.5 text-[var(--color-info)]" />
          <span>今日</span>
          {activeTab === 'today' ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-2 bottom-0.5 h-[2px] rounded-full bg-[var(--color-accent)]"
            />
          ) : null}
        </button>
      ) : null}

      {/* Scrollable Tab Track with Edge Fade Masks & Smart Chevrons */}
      <div className="relative flex min-w-0 items-center">
        {scrollState.left ? (
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 flex items-center">
            <div className={cn('h-full w-10 bg-gradient-to-r to-transparent', fadeBgClass)} />
            <button
              type="button"
              onClick={() => scrollByDelta(-220)}
              className="pointer-events-auto absolute left-0 flex h-7 w-6 items-center justify-center rounded-md bg-[var(--color-surface-subtle)]/95 text-[var(--color-text-muted)] shadow-xs ring-1 ring-[var(--color-border)]/70 transition-colors hover:text-[var(--color-text)]"
              aria-label="向左滚动标签"
              title="向左滚动标签"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          onWheel={handleWheel}
          className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto scroll-px-7 py-1"
        >
          {openSpaceTabs.map((space) => {
            const meta = SPACE_TAB_META[space];
            const Icon = meta.icon;
            const active = activeTab === space;
            const count = counts[space] ?? null;
            return (
              <div
                key={space}
                data-tab-key={space}
                onClick={() => onSelectSpace?.(space)}
                onAuxClick={(e) => {
                  if (e.button === 1) {
                    e.preventDefault();
                    onCloseSpaceTab?.(space);
                  }
                }}
                onContextMenu={(e) => openSpaceMenu(space, e)}
                title={`${meta.label}（视图 · 中键关闭 · 右键更多）`}
                className={cn(
                  'group relative flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-2xs font-medium transition-colors whitespace-nowrap',
                  active
                    ? 'text-[var(--color-text)]'
                    : 'text-[var(--color-text-muted)] hover:bg-[var(--color-border-subtle)]/60 hover:text-[var(--color-text)]'
                )}
              >
                <Icon className={cn('h-3.5 w-3.5 shrink-0', meta.iconClass)} />
                <span>{meta.label}</span>
                {count !== null ? (
                  <span className="text-2xs font-normal leading-none text-[var(--color-text-faint)] tabular-nums">
                    {count}
                  </span>
                ) : null}
                {onCloseSpaceTab ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCloseSpaceTab(space);
                    }}
                    className="ml-0.5 rounded p-0.5 text-[var(--color-text-faint)] opacity-0 transition-opacity hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)] focus-visible:opacity-100 group-hover:opacity-100 dark:hover:bg-[var(--color-surface)]/10 dark:hover:text-[var(--color-text)]"
                    aria-label={`关闭 ${meta.label} 标签`}
                    title={`关闭 ${meta.label} 标签`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : null}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 bottom-0.5 h-[2px] rounded-full bg-[var(--color-accent)]"
                  />
                ) : null}
              </div>
            );
          })}
          {openSpaceTabs.length > 0 && docTabs.length > 0 ? (
            <span className="mx-1 h-4 w-px shrink-0 bg-[var(--color-border)]" aria-hidden="true" />
          ) : null}
          {docTabs.map((tab) => (
            <DocTabItem
              key={tab.key}
              tab={tab}
              active={activeTab === tab.key}
              isDirty={Boolean(dirtyMap[tab.key])}
              renaming={renamingKey === tab.key}
              onActivate={() => onActivateDocTab(tab.key)}
              onClose={() => onCloseDocTab(tab.key)}
              onRename={(next) => onRenameDocTab(tab.key, next)}
              onStartRename={() => setRenamingKey(tab.key)}
              onCancelRename={() => setRenamingKey((current) => (current === tab.key ? null : current))}
              onRequestContextMenu={(event) => openDocMenu(tab.key, tab.title, event)}
            />
          ))}
        </div>
        {scrollState.right ? (
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 flex items-center justify-end">
            <div className={cn('h-full w-10 bg-gradient-to-l to-transparent', fadeBgClass)} />
            <button
              type="button"
              onClick={() => scrollByDelta(220)}
              className="pointer-events-auto absolute right-0 flex h-7 w-6 items-center justify-center rounded-md bg-[var(--color-surface-subtle)]/95 text-[var(--color-text-muted)] shadow-xs ring-1 ring-[var(--color-border)]/70 transition-colors hover:text-[var(--color-text)]"
              aria-label="向右滚动标签"
              title="向右滚动标签"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
};
