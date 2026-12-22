import React from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { InsertCommand } from '../insertCommands';
import type { FloatingSlashMenuProps } from './floatingMenuTypes';
import { useFloatingSlashMenu } from './useFloatingSlashMenu';

export const FloatingSlashMenu: React.FC<FloatingSlashMenuProps> = (props) => {
  const menu = useFloatingSlashMenu(props);
  const {
    items,
    selectedIndex,
    popupRef,
    isKeyboardNavRef,
    onSelect,
    onHover,
    onBrowseAll,
    listRef,
    colorDef,
    isQuick,
    isCapture,
    isFlat,
    trimmedQuery,
    isSearching,
    coarsePointer,
    containerStyle,
    listMaxHeight,
    recentEntries,
    flatEntries,
    grouped,
    showDescription,
    denseRows,
    emptyHints,
  } = menu;

  const renderRow = (item: InsertCommand, idx: number) => {
    const Icon = item.icon;
    const active = idx === selectedIndex;
    return (
      <button
        key={item.id}
        type="button"
        role="option"
        aria-selected={active}
        id={`insert-option-${item.id}`}
        data-command-id={item.id}
        data-idx={idx}
        tabIndex={-1}
        onMouseMove={() => {
          if (!isKeyboardNavRef.current && idx !== selectedIndex) onHover(idx);
        }}
        onClick={() => onSelect(item)}
        className={cn(
          'group relative flex w-full items-center gap-2 rounded-md px-2 text-left transition-colors',
          denseRows ? (isCapture ? 'py-0.5' : 'py-1') : 'py-1.5',
          active
            ? 'bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] text-[var(--color-text)]'
            : cn('text-[var(--color-text-secondary)]', colorDef.popoverHover),
        )}
      >
        {active ? (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-[var(--color-accent)]"
          />
        ) : null}
        <Icon
          className={cn(
            'h-3.5 w-3.5 shrink-0',
            active ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-muted)]',
          )}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-medium">
            {item.label}
          </span>
          {showDescription ? (
            <span className="block truncate text-2xs text-[var(--color-text-muted)]">
              {item.desc}
            </span>
          ) : null}
        </span>
        {active && item.syntax && !isCapture ? (
          <kbd className="shrink-0 rounded border border-[var(--color-border)]/60 px-1 py-0.5 font-mono text-2xs text-[var(--color-text-faint)]">
            {item.syntax}
          </kbd>
        ) : null}
      </button>
    );
  };

  const node = (
    <div
      ref={popupRef}
      style={{ ...containerStyle, maxWidth: 'calc(100vw - 24px)' }}
      onMouseDown={(event) => {
        // Keep ProseMirror focused while interacting with items or dragging scrollbar
        event.preventDefault();
      }}
      onMouseMove={() => {
        isKeyboardNavRef.current = false;
      }}
      className={cn(
        'fixed z-[60] overflow-hidden rounded-xl border shadow-lg transition-colors',
        isCapture ? 'w-72' : 'w-80',
        colorDef.popoverSurface,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between gap-2 border-b px-3 py-2 text-2xs',
          colorDef.popoverDivider,
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {isQuick ? (
            <Plus className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
          ) : (
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-faint)]" />
          )}
          <span className="truncate font-medium text-[var(--color-text)]">
            {isQuick ? '快速插入' : '插入内容'}
          </span>
          {!isQuick ? (
            <span className="truncate text-2xs text-[var(--color-text-faint)]">
              {trimmedQuery ? `/${trimmedQuery}` : '输入以筛选'}
            </span>
          ) : null}
        </div>
        {isCapture && !coarsePointer ? (
          <span
            aria-hidden="true"
            className="shrink-0 font-mono text-2xs text-[var(--color-text-faint)]"
          >
            ↵ 插入 · Esc
          </span>
        ) : null}
      </div>

      <div
        ref={listRef}
        style={{ maxHeight: listMaxHeight }}
        className="relative overflow-y-auto p-1.5"
        role="listbox"
        aria-label="插入命令"
        aria-activedescendant={
          items[selectedIndex] ? `insert-option-${items[selectedIndex].id}` : undefined
        }
      >
        <div className="sr-only" aria-live="polite">
          {items.length === 0
            ? '没有匹配命令'
            : `共 ${items.length} 个命令，当前 ${items[selectedIndex]?.label ?? ''}`}
        </div>

        {items.length === 0 ? (
          <div className="px-2 py-6 text-center">
            <div className="text-xs text-[var(--color-text-muted)]">
              没有找到“{trimmedQuery}”
            </div>
            <div className="mt-1 text-2xs text-[var(--color-text-faint)]">
              {emptyHints}
            </div>
          </div>
        ) : isFlat || isSearching ? (
          flatEntries.map(({ item, idx }) => renderRow(item, idx))
        ) : (
          <>
            {recentEntries.length > 0 ? (
              <div className="pb-1">
                <div className="px-2 pb-1 pt-0.5 text-2xs font-medium text-[var(--color-text-faint)]">
                  最近使用
                </div>
                {recentEntries.map(({ item, idx }) => renderRow(item, idx))}
              </div>
            ) : null}
            {grouped.map((group, index) => {
              const separated = index > 0 || recentEntries.length > 0;
              return (
                <div
                  key={group.group}
                  className={cn(
                    separated && 'mt-1.5 border-t pt-1.5',
                    separated && colorDef.popoverDivider,
                  )}
                >
                  <div className="px-2 pb-1 pt-0.5 text-2xs font-medium text-[var(--color-text-faint)]">
                    {group.group}
                  </div>
                  {group.entries.map(({ item, idx }) => renderRow(item, idx))}
                </div>
              );
            })}
          </>
        )}
      </div>

      {isQuick && onBrowseAll ? (
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onBrowseAll}
          className="flex w-full items-center justify-between border-t border-[var(--color-border)]/60 px-3 py-2 text-left text-2xs font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)] hover:text-[var(--color-text)]"
        >
          <span>浏览全部命令</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      ) : null}

      {!isCapture ? (
        <div
          className={cn(
            'flex items-center justify-between gap-2 border-t px-3 py-1.5 text-2xs text-[var(--color-text-faint)]',
            colorDef.popoverDivider,
          )}
        >
          <span className="truncate">
            {coarsePointer ? '点按选择' : '↑↓ 选择'}
          </span>
          {!coarsePointer ? (
            <span aria-hidden="true" className="shrink-0 font-mono text-2xs">
              ↵ 插入 · Esc 关闭
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(node, document.body) : node;
};
