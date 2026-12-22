import React from 'react';
import { Check, FileText, Search, X } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { SPACE_TAB_META } from './tabStripMeta';
import type { TabStripState } from './useTabStrip';

interface TabStripSwitcherPanelProps {
  strip: TabStripState;
}

export const TabStripSwitcherPanel: React.FC<TabStripSwitcherPanelProps> = ({ strip }) => {
  const {
    filterQuery,
    setFilterQuery,
    totalClosableCount,
    filteredSpaceTabs,
    activeTab,
    onSelectSpace,
    setSwitcherOpen,
    onCloseSpaceTab,
    openSpaceMenu,
    filteredDocTabs,
    dirtyMap,
    onActivateDocTab,
    openDocMenu,
    onCloseDocTab,
    docTabs,
    activeIsDoc,
    onCloseOtherDocTabs,
    onCloseAllDocTabs,
  } = strip;

  return (
            <div className="absolute right-0 top-10 z-50 w-72 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-xl">
              <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-3 py-2">
                <span className="text-2xs font-medium text-[var(--color-text-faint)]">
                  已打开标签 · {totalClosableCount}
                </span>
                <span className="text-2xs text-[var(--color-text-faint)]">滚轮可横滑</span>
              </div>

              {totalClosableCount >= 6 ? (
                <div className="border-b border-[var(--color-border-subtle)] px-2.5 py-2">
                  <div className="flex items-center gap-1.5 rounded-lg bg-[var(--color-surface-muted)] px-2.5 py-1.5">
                    <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
                    <input
                      autoFocus
                      type="text"
                      value={filterQuery}
                      onChange={(e) => setFilterQuery(e.target.value)}
                      placeholder="筛选已打开的标签…"
                      className="min-w-0 flex-1 bg-transparent text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-faint)] focus:outline-none"
                    />
                  </div>
                </div>
              ) : null}

              <div className="max-h-72 overflow-y-auto p-1.5">
                {filteredSpaceTabs.length > 0 ? (
                  <div className="mb-1.5">
                    <div className="px-2 pb-1 pt-1 text-2xs font-medium text-[var(--color-text-faint)]">视图</div>
                    {filteredSpaceTabs.map((space) => {
                      const meta = SPACE_TAB_META[space];
                      const Icon = meta.icon;
                      const active = activeTab === space;
                      return (
                        <div
                          key={space}
                          onClick={() => {
                            onSelectSpace?.(space);
                            setSwitcherOpen(false);
                          }}
                          onContextMenu={(event) => openSpaceMenu(space, event)}
                          className={cn(
                            'group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors',
                            active
                              ? 'bg-[var(--color-bg-subtle)] font-medium text-[var(--color-text)]'
                              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] dark:hover:bg-[var(--color-surface-subtle)]'
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <Icon className={cn('h-3.5 w-3.5 shrink-0', meta.iconClass)} />
                            <span className="truncate">{meta.label}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1">
                            {active ? <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" /> : null}
                            {onCloseSpaceTab ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onCloseSpaceTab(space);
                                }}
                                className="rounded p-0.5 text-[var(--color-text-faint)] opacity-60 hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)] hover:opacity-100 dark:hover:bg-[var(--color-surface)]/10 dark:hover:text-[var(--color-text)]"
                                aria-label={`关闭 ${meta.label}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            ) : null}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {filteredDocTabs.length > 0 ? (
                  <div>
                    <div className="px-2 pb-1 pt-1 text-2xs font-medium text-[var(--color-text-faint)]">文档</div>
                    {filteredDocTabs.map((tab) => {
                      const active = activeTab === tab.key;
                      const isDirty = Boolean(dirtyMap[tab.key]);
                      return (
                        <div
                          key={tab.key}
                          onClick={() => {
                            onActivateDocTab(tab.key);
                            setSwitcherOpen(false);
                          }}
                          onContextMenu={(event) => openDocMenu(tab.key, tab.title, event)}
                          className={cn(
                            'group flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors',
                            active
                              ? 'bg-[var(--color-bg-subtle)] font-medium text-[var(--color-text)]'
                              : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-muted)] dark:hover:bg-[var(--color-surface-subtle)]'
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--color-accent)]" />
                            <span className="truncate">{tab.title}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5">
                            {isDirty ? (
                              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-highlight)]" title="未存档" />
                            ) : null}
                            {active ? <Check className="h-3.5 w-3.5 text-[var(--color-accent)]" /> : null}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onCloseDocTab(tab.key);
                              }}
                              className="rounded p-0.5 text-[var(--color-text-faint)] opacity-60 hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)] hover:opacity-100 dark:hover:bg-[var(--color-surface)]/10 dark:hover:text-[var(--color-text)]"
                              aria-label={`关闭 ${tab.title}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {filteredSpaceTabs.length === 0 && filteredDocTabs.length === 0 ? (
                  <div className="py-5 text-center text-xs text-[var(--color-text-faint)]">没有匹配的打开标签</div>
                ) : null}
              </div>

              {docTabs.length > 0 && (onCloseOtherDocTabs || onCloseAllDocTabs) ? (
                <div className="flex items-center justify-between border-t border-[var(--color-border-subtle)] bg-[var(--color-bg)]/70 bg-[var(--color-bg)] px-2.5 py-1.5 text-2xs">
                  {activeIsDoc && docTabs.length > 1 && onCloseOtherDocTabs ? (
                    <button
                      type="button"
                      onClick={() => {
                        onCloseOtherDocTabs(activeTab);
                        setSwitcherOpen(false);
                      }}
                      className="rounded px-2 py-1 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-border-subtle)] hover:text-[var(--color-text)] dark:hover:bg-[var(--color-surface-subtle)] dark:hover:text-[var(--color-text)]"
                    >
                      关闭其他文档
                    </button>
                  ) : (
                    <span />
                  )}
                  {onCloseAllDocTabs ? (
                    <button
                      type="button"
                      onClick={() => {
                        onCloseAllDocTabs();
                        setSwitcherOpen(false);
                      }}
                      className="rounded px-2 py-1 text-[color-mix(in_srgb,var(--color-danger)_85%,transparent)] dark:text-[color-mix(in_srgb,var(--color-danger)_85%,transparent)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-danger)_10%,transparent)] hover:text-[var(--color-danger)] dark:hover:text-[var(--color-danger)]"
                    >
                      关闭全部文档
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
  );
};
